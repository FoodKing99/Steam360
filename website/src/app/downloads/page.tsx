'use client';

import { useEffect, useState } from 'react';
import { getPatcherReleases } from '@/lib/supabase/queries';
import type { PatcherRelease } from '@/lib/types';

export default function DownloadsPage() {
  const [releases, setReleases] = useState<PatcherRelease[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPatcherReleases()
      .then(setReleases)
      .catch(() => setReleases([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="blade-title">Steam360 Patcher Downloads</h1>
        <p className="mt-3 text-sm text-muted">
          Windows 10 (64-bit) patcher releases with SHA-256 verification hashes.
        </p>
      </div>

      <div className="panel panel-accent p-5 text-sm text-muted">
        <p className="font-semibold text-white">Windows 10 system requirements</p>
        <ul className="mt-2 list-inside list-disc space-y-1">
          <li>OS: Windows 10 (64-bit)</li>
          <li>Storage: At least 200 MB free space</li>
        </ul>
      </div>

      {loading ? (
        <p className="text-sm text-muted">Checking releases...</p>
      ) : releases.length === 0 ? (
        <div className="panel p-6 text-sm text-muted">
          No patcher releases published yet in <code className="text-white">patcher_releases</code>.
        </div>
      ) : (
        <div className="space-y-4">
          {releases.map((rel) => (
            <div key={rel.id} className="panel p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-white">
                  Steam360 Patcher v{rel.version}
                  {rel.is_latest && <span className="pill pill-green ml-2 align-middle">Latest</span>}
                </h2>
                <a href={rel.download_url} className="btn btn-green">
                  Download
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