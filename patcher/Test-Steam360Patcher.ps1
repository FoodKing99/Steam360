<#
 End-to-end test for Steam360.Patcher using a throwaway fixture game folder (never touches real Steam files).
 Requires: .NET 8 SDK and xdelta3 (on PATH or via -Xdelta3).
 IMPORTANT: the CLI flags below are ASSUMPTIONS, because patcher/ is not on GitHub yet.
 Edit the "CLI MAP" section to match Program.cs, then re-run.
#>
[CmdletBinding()]
param(
  [string]$PatcherProject = 'C:\Projects\Steam360\patcher\Steam360.Patcher',
  [string]$WorkDir        = (Join-Path $env:TEMP 'steam360-e2e'),
  [string]$Xdelta3        = '',
  [string]$Slug           = 'undertale',
  [switch]$SkipUpload
)
$ErrorActionPreference = 'Stop'
$utf8 = New-Object System.Text.UTF8Encoding($false)

# ---------- helpers ----------
$script:pass = 0; $script:fail = 0
function Check([string]$Name, [bool]$Ok, [string]$Detail = '') {
  if ($Ok) { $script:pass++; Write-Host "  PASS  $Name" -ForegroundColor Green }
  else     { $script:fail++; Write-Host "  FAIL  $Name $Detail" -ForegroundColor Red }
}
function Sha([string]$p) { (Get-FileHash -LiteralPath $p -Algorithm SHA256).Hash.ToLowerInvariant() }
function Step([string]$t) { Write-Host "`n== $t" -ForegroundColor Cyan }

# ---------- locate tools ----------
if (-not $Xdelta3) { $cmd = Get-Command xdelta3 -ErrorAction SilentlyContinue; if ($cmd) { $Xdelta3 = $cmd.Source } }
if (-not $Xdelta3 -or -not (Test-Path -LiteralPath $Xdelta3)) { throw 'xdelta3 not found. Put xdelta3.exe on PATH or pass -Xdelta3 <path>.' }

Step 'Build patcher (Release)'
& dotnet build $PatcherProject -c Release --nologo -v q
if ($LASTEXITCODE -ne 0) { throw 'dotnet build failed' }
$exe = Get-ChildItem -Path (Join-Path $PatcherProject 'bin\Release') -Recurse -Filter 'Steam360.Patcher.exe' |
       Sort-Object LastWriteTime -Descending | Select-Object -First 1
if (-not $exe) { throw 'Steam360.Patcher.exe not found under bin\Release' }
Write-Host "Using $($exe.FullName)"

# ---------- fixture: fake game folder + real xdelta3 deltas ----------
Step 'Create fixture'
if (Test-Path -LiteralPath $WorkDir) { Remove-Item -LiteralPath $WorkDir -Recurse -Force }
$game = Join-Path $WorkDir 'Game'; $new = Join-Path $WorkDir 'Patched'; $pkg = Join-Path $WorkDir 'Package'
New-Item -ItemType Directory -Force -Path $game, $new, (Join-Path $pkg 'deltas') | Out-Null

$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$files = @('data.win', 'UNDERTALE.exe')
$entries = @()
foreach ($f in $files) {
  $bytes = New-Object byte[] 65536; $rng.GetBytes($bytes)
  [IO.File]::WriteAllBytes((Join-Path $game $f), $bytes)
  $patched = $bytes.Clone(); for ($i = 100; $i -lt 400; $i++) { $patched[$i] = [byte](($patched[$i] + 1) % 256) }
  [IO.File]::WriteAllBytes((Join-Path $new $f), $patched)
  $delta = Join-Path $pkg "deltas\$f.xdelta"
  & $Xdelta3 -e -f -s (Join-Path $game $f) (Join-Path $new $f) $delta
  if ($LASTEXITCODE -ne 0) { throw "xdelta3 encode failed for $f" }
  $entries += [ordered]@{
    path = $f; originalSha256 = Sha (Join-Path $game $f); patchedSha256 = Sha (Join-Path $new $f)
    delta = "deltas/$f.xdelta"; deltaSha256 = Sha $delta
  }
}
$origHash = @{}; foreach ($e in $entries) { $origHash[$e.path] = $e.originalSha256 }
$manifest = [ordered]@{
  schemaVersion = 1; gameSlug = $Slug; steamAppId = 391540; patchVersion = '1.0.0'
  targets = $entries
}
$manifestPath = Join-Path $pkg 'patch-manifest.json'
[IO.File]::WriteAllText($manifestPath, ($manifest | ConvertTo-Json -Depth 6), $utf8)
$head = [IO.File]::ReadAllBytes($manifestPath)[0..2] -join ','
Check 'manifest written (UTF-8 no BOM)' ($head -ne '239,187,191')

# ---------- CLI MAP (EDIT TO MATCH Program.cs) ----------
$backupRoot = Join-Path $env:LOCALAPPDATA 'Steam360\Backups'
$cli = [ordered]@{
  detect    = @('detect')
  backup    = @('backup', '--game-dir', $game, '--slug', $Slug)
  patch     = @('delta-patch', '--game-dir', $game, '--manifest', $manifestPath, '--slug', $Slug)
  uninstall = @('uninstall', '--game-dir', $game, '--slug', $Slug)
  upload    = @('upload-milestone', '--slug', $Slug, '--achievement', 'FIRST_STEPS')
}
function Run([string]$Name) {
  Write-Host "  > $($exe.Name) $($cli[$Name] -join ' ')" -ForegroundColor DarkGray
  & $exe.FullName @($cli[$Name]); return $LASTEXITCODE
}

# ---------- tests ----------
Step '1. detect';   Check 'detect exits 0' ((Run 'detect') -eq 0)

Step '2. backup'
Check 'backup exits 0' ((Run 'backup') -eq 0)
Check 'backup folder exists in %LocalAppData%\Steam360\Backups' (Test-Path -LiteralPath $backupRoot)
Check 'originals untouched by backup' (($files | Where-Object { (Sha (Join-Path $game $_)) -ne $origHash[$_] }).Count -eq 0)

Step '3. delta-patch'
Check 'delta-patch exits 0' ((Run 'patch') -eq 0)
foreach ($e in $entries) { Check "patched hash matches: $($e.path)" ((Sha (Join-Path $game $e.path)) -eq $e.patchedSha256) }
Check 'state file .steam360-patch.json present' (Test-Path -LiteralPath (Join-Path $game '.steam360-patch.json'))

Step '4. uninstall / restore'
Check 'uninstall exits 0' ((Run 'uninstall') -eq 0)
foreach ($e in $entries) { Check "restored original: $($e.path)" ((Sha (Join-Path $game $e.path)) -eq $e.originalSha256) }
Check '.steam360-patch.json removed by uninstall' (-not (Test-Path -LiteralPath (Join-Path $game '.steam360-patch.json')))

Step '5. tampered delta must fail and leave the game untouched'
$bad = Join-Path $pkg 'deltas\data.win.xdelta'
$orig = [IO.File]::ReadAllBytes($bad)
[IO.File]::WriteAllBytes($bad, ($orig + [byte[]](1, 2, 3)))
Check 'delta-patch with bad delta exits non-zero' ((Run 'patch') -ne 0)
foreach ($e in $entries) { Check "no partial patch left: $($e.path)" ((Sha (Join-Path $game $e.path)) -eq $e.originalSha256) }
Check 'no .steam360-patch.json after failed patch' (-not (Test-Path -LiteralPath (Join-Path $game '.steam360-patch.json')))
[IO.File]::WriteAllBytes($bad, $orig)

Step '6. upload-milestone'
if ($SkipUpload -or -not $env:STEAM360_SUPABASE_URL -or -not $env:STEAM360_SUPABASE_ANON_KEY -or -not $env:STEAM360_ACCESS_TOKEN) {
  Write-Host '  skipped (set STEAM360_SUPABASE_URL, STEAM360_SUPABASE_ANON_KEY, STEAM360_ACCESS_TOKEN to enable)' -ForegroundColor Yellow
} else {
  Check 'upload-milestone exits 0' ((Run 'upload') -eq 0)
}

Write-Host "`nResult: $script:pass passed, $script:fail failed" -ForegroundColor $(if ($script:fail) { 'Red' } else { 'Green' })
exit $script:fail