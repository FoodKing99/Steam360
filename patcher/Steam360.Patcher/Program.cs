sing System.Text.Json;
using Steam360.Patcher;

SteamDetector detector = new();
BackupAndPatchService patchService = new();
DeltaPatchApplier deltaApplier = new();
using HttpClient httpClient = new();
MilestoneUploader milestoneUploader = new(httpClient);

if (args.Length == 0)
{
    Console.WriteLine("Steam360 Phase 3 Patcher CLI");
    Console.WriteLine("Commands:");
    Console.WriteLine("  detect");
    Console.WriteLine("  hash <filePath>");
    Console.WriteLine("  backup <appId> <manifestJsonPath> [folderHint]");
    Console.WriteLine("  patch <appId> <manifestJsonPath> [folderHint]");
    Console.WriteLine("  delta-patch <appId> <manifestJsonPath> <deltaToolExePath> <deltaFilePath> [folderHint]");
    Console.WriteLine("  uninstall <appId>");
    Console.WriteLine("  upload-milestone <achievementId> [userAccessToken] [userId]");
    return;
}

string command = args[0].ToLowerInvariant();

try
{
    switch (command)
    {
        case "detect":
        {
            string? steamPath = detector.GetSteamInstallPath();
            Console.WriteLine($"Steam Installed: {(steamPath is not null ? "Yes" : "No")}");
            Console.WriteLine($"Steam Running:   {(detector.IsSteamRunning() ? "Yes" : "No")}");
            if (steamPath is not null)
            {
                Console.WriteLine($"Steam Path:      {steamPath}");
                foreach (string lib in detector.GetLibraryPaths(steamPath))
                {
                    Console.WriteLine($"Library:         {lib}");
                }
            }
            break;
        }

        case "hash" when args.Length >= 2:
        {
            string hash = HashVerifier.ComputeSha256(args[1]);
            Console.WriteLine($"{hash}  {args[1]}");
            break;
        }

        case "backup" when args.Length >= 3:
        {
            string appId = args[1];
            PatchManifest manifest = LoadManifest(args[2]);
            string? folderHint = args.Length >= 4 ? args[3] : null;
            string gameDir = ResolveGameDir(detector, appId, folderHint);
            BackupManifest backup = patchService.CreateExternalBackup(gameDir, manifest);
            Console.WriteLine($"Backup created at: {backup.BackupRootDirectory}");
            break;
        }

        case "patch" when args.Length >= 3:
        {
            string appId = args[1];
            PatchManifest manifest = LoadManifest(args[2]);
            string? folderHint = args.Length >= 4 ? args[3] : null;
            string gameDir = ResolveGameDir(detector, appId, folderHint);
            patchService.ApplyPatch(gameDir, manifest, requireSteamClosed: true);
            Console.WriteLine($"Patched {manifest.GameTitle} ({appId}) to v{manifest.PatchVersion}.");
            break;
        }

        case "delta-patch" when args.Length >= 5:
        {
            string appId = args[1];
            PatchManifest manifest = LoadManifest(args[2]);
            string deltaToolPath = args[3];
            string deltaFilePath = args[4];
            string? folderHint = args.Length >= 6 ? args[5] : null;

            if (detector.IsSteamRunning())
            {
                throw new InvalidOperationException("Steam is currently running. Close Steam before delta-patching.");
            }

            string gameDir = ResolveGameDir(detector, appId, folderHint);
            BackupManifest backup = patchService.CreateExternalBackup(gameDir, manifest);

            try
            {
                foreach (PatchTargetSpec target in manifest.Targets)
                {
                    BackedUpFileEntry backedUp = backup.Files.First(
                        f => string.Equals(f.RelativePath, target.RelativePath, StringComparison.OrdinalIgnoreCase));
                    string destFile = Path.GetFullPath(Path.Combine(gameDir, target.RelativePath));

                    deltaApplier.ApplyDeltaToFile(
                        deltaToolPath,
                        backedUp.BackupFullPath,
                        deltaFilePath,
                        destFile,
                        target.ExpectedPatchedSha256
                    );
                }

                string markerPath = Path.Combine(gameDir, ".steam360-patch.json");
                File.WriteAllText(markerPath, JsonSerializer.Serialize(new
                {
                    manifest.AppId,
                    manifest.GameTitle,
                    manifest.PatchVersion,
                    PatchMode = "delta",
                    backup.BackupRootDirectory,
                    PatchedAtUtc = DateTimeOffset.UtcNow
                }, new JsonSerializerOptions { WriteIndented = true }));

                Console.WriteLine($"Delta-patched {manifest.GameTitle} ({appId}) to v{manifest.PatchVersion}.");
            }
            catch
            {
                patchService.RestoreFromBackup(backup);
                throw;
            }
            break;
        }

        case "uninstall" when args.Length >= 2:
        {
            string appId = args[1];
            BackupManifest? backup = patchService.GetLatestBackupManifest(appId);
            if (backup is null)
            {
                throw new InvalidOperationException($"No external backup found for AppID {appId}.");
            }
            patchService.RestoreFromBackup(backup);
            Console.WriteLine($"Restored original files for AppID {appId} from {backup.BackupRootDirectory}.");
            break;
        }

        case "upload-milestone" when args.Length >= 2:
        {
            string achievementId = args[1];
            string supabaseUrl = Environment.GetEnvironmentVariable("STEAM360_SUPABASE_URL") ?? string.Empty;
            string anonKey = Environment.GetEnvironmentVariable("STEAM360_SUPABASE_ANON_KEY") ?? string.Empty;
            string accessToken = args.Length >= 3
                ? args[2]
                : (Environment.GetEnvironmentVariable("STEAM360_USER_ACCESS_TOKEN") ?? string.Empty);
            string userId = args.Length >= 4
                ? args[3]
                : (Environment.GetEnvironmentVariable("STEAM360_USER_ID") ?? string.Empty);

            await milestoneUploader.UploadMilestoneAsync(
                supabaseUrl,
                anonKey,
                accessToken,
                userId,
                achievementId
            );

            Console.WriteLine($"Uploaded milestone for achievement {achievementId}.");
            break;
        }

        default:
            Console.Error.WriteLine("Invalid arguments. Run without arguments for usage.");
            Environment.ExitCode = 1;
            break;
    }
}
catch (Exception ex)
{
    Console.Error.WriteLine($"Error: {ex.Message}");
    Environment.ExitCode = 1;
}

static PatchManifest LoadManifest(string jsonPath)
{
    if (!File.Exists(jsonPath))
    {
        throw new FileNotFoundException($"Manifest not found: {jsonPath}");
    }

    string json = File.ReadAllText(jsonPath);
    return JsonSerializer.Deserialize<PatchManifest>(json)
        ?? throw new InvalidOperationException("Invalid patch manifest JSON.");
}

static string ResolveGameDir(SteamDetector detector, string appId, string? folderHint)
{
    string? steamPath = detector.GetSteamInstallPath()
        ?? throw new DirectoryNotFoundException("Steam installation was not found in registry or default path.");

    return detector.FindGameDirectory(steamPath, appId, folderHint)
        ?? throw new DirectoryNotFoundException($"Game directory for AppID {appId} not found across Steam libraries.");
}