'use client';

import { useEffect, useState } from 'react';
import { getPatcherReleases } from '@/lib/supabase/queries';
import type { PatcherRelease } from '@/lib/types';

const ENV_DELTA_PATCHER_URL = process.env.NEXT_PUBLIC_DELTA_PATCHER_URL?.trim() || '';

export default function DownloadsPage() {
  const [releases, setReleases] = useState<PatcherRelease[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPatcherReleases()
      .then(setReleases)
      .catch(() => setReleases([]))
      .finally(() => setLoading(false));
  }, []);

  const latestRelease = releases.find((r) => r.is_latest) ?? releases[0] ?? null;
  const primaryDeltaPatcherUrl = ENV_DELTA_PATCHER_URL || latestRelease?.download_url || '';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="blade-title">Steam360 Delta Patcher</h1>
          <p className="mt-3 text-sm text-muted">
            Applies delta patch files to <code className="text-white">data.win</code> or a game{' '}
            <code className="text-white">.exe</code> on Windows 10 (64-bit) with SHA-256 verification.
          </p>
        </div>
        {primaryDeltaPatcherUrl ? (
          <a href={primaryDeltaPatcherUrl} className="btn btn-green">
            Download Delta Patcher
          </a>
        ) : null}
      </div>

      <div className="panel panel-accent p-5 text-sm text-muted">
        <p className="font-semibold text-white">Delta Patcher &amp; Target Rules</p>
        <ul className="mt-2 list-inside list-disc space-y-1">
          <li>Targets <code className="text-white">data.win</code> when present, or the game&apos;s target <code className="text-white">.exe</code>.</li>
          <li>Creates a <code className="text-white">.bak</code> backup before writing the delta-patched file.</li>
          <li>OS: Windows 10 (64-bit) with at least 200 MB free space.</li>
        </ul>
      </div>

      {loading ? (
        <p className="text-sm text-muted">Checking delta patcher releases...</p>
      ) : releases.length === 0 ? (
        <div className="panel p-6 text-sm text-muted">
          No delta patcher releases published yet in <code className="text-white">patcher_releases</code>.
          {primaryDeltaPatcherUrl ? (
            <div className="mt-3">
              <a href={primaryDeltaPatcherUrl} className="btn btn-green">
                Go to Delta Patcher Download
              </a>
            </div>
          ) : null}
        </div>
      ) : (
        <div className="space-y-4">
          {releases.map((rel) => (
            <div key={rel.id} className="panel p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-white">
                  Steam360 Delta Patcher v{rel.version}
                  {rel.is_latest && <span className="pill pill-green ml-2 align-middle">Latest</span>}
                </h2>
                <a href={rel.download_url} className="btn btn-green">
                  Download Delta Patcher
                </a>
              </div>
              <p className="mt-2 text-sm text-muted">{rel.release_notes}</p>
              <p className="mt-3 break-all font-mono text-xs text-muted">SHA-256: {rel.sha256}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}