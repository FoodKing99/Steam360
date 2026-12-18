sing System.Diagnostics;

namespace Steam360.Patcher;

public sealed class DeltaPatchApplier
{
    /// <summary>
    /// Applies a binary delta file (e.g., xdelta3 .vcdiff/.delta) using a source file,
    /// writes to a staging output path, verifies post-patch SHA-256, and moves into place.
    /// </summary>
    public void ApplyDeltaToFile(
        string deltaToolExePath,
        string sourceFilePath,
        string deltaFilePath,
        string destinationFilePath,
        string expectedPatchedSha256)
    {
        if (!File.Exists(deltaToolExePath))
        {
            throw new FileNotFoundException($"Delta patcher tool not found: {deltaToolExePath}");
        }

        if (!File.Exists(sourceFilePath))
        {
            throw new FileNotFoundException($"Source binary not found: {sourceFilePath}");
        }

        if (!File.Exists(deltaFilePath))
        {
            throw new FileNotFoundException($"Delta patch file not found: {deltaFilePath}");
        }

        string tempOut = destinationFilePath + ".steam360.tmp";
        if (File.Exists(tempOut))
        {
            File.Delete(tempOut);
        }

        // Standard xdelta3 decode arguments: xdelta3 -d -f -s <source> <delta> <output>
        string arguments = $"-d -f -s \"{sourceFilePath}\" \"{deltaFilePath}\" \"{tempOut}\"";
        ProcessStartInfo psi = new()
        {
            FileName = deltaToolExePath,
            Arguments = arguments,
            UseShellExecute = false,
            CreateNoWindow = true,
            RedirectStandardOutput = true,
            RedirectStandardError = true
        };

        using Process process = Process.Start(psi)
            ?? throw new InvalidOperationException("Failed to start delta patcher process.");

        string stdErr = process.StandardError.ReadToEnd();
        process.WaitForExit();

        if (process.ExitCode != 0 || !File.Exists(tempOut))
        {
            if (File.Exists(tempOut)) File.Delete(tempOut);
            throw new InvalidOperationException(
                $"Delta patch failed (exit {process.ExitCode}): {stdErr}");
        }

        if (!HashVerifier.VerifyFileHash(tempOut, expectedPatchedSha256, out string actualHash))
        {
            File.Delete(tempOut);
            throw new InvalidOperationException(
                $"Patched SHA-256 mismatch. Expected {expectedPatchedSha256}, got {actualHash}.");
        }

        Directory.CreateDirectory(Path.GetDirectoryName(destinationFilePath)!);
        File.Move(tempOut, destinationFilePath, overwrite: true);
    }
}