'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { PatcherRelease } from '@/lib/types';
export default function DownloadsPage() {
  const [releases, setReleases] = useState<PatcherRelease[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    (async () => {
      const { data } = await createClient().from('patcher_releases').select('*').order('published_at', { ascending: false });
      setReleases(data ?? []);
      setLoading(false);
    })();
  }, []);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Steam360 Patcher Downloads</h1>
        <p className="text-sm text-[#9aa89a]">Windows 10 (64-bit) patcher releases with SHA-256 verification hashes.</p>
      </div>
      <div className="rounded-lg border border-[#273327] bg-[#141914] p-5 text-sm text-[#9aa89a]">
        <p className="font-semibold text-white">Windows 10 System Requirements</p>
        <ul className="mt-2 list-inside list-disc space-y-1">
          <li>OS: Windows 10 (64-bit)</li>
          <li>Storage: At least 200 MB free space</li>
        </ul>
      </div>
      {loading ? <p className="text-sm text-[#9aa89a]">Checking releases...</p> : releases.length === 0 ? (
        <div className="rounded-lg border border-[#273327] bg-[#141914] p-6 text-sm text-[#9aa89a]">No patcher releases published yet in <code className="text-white">patcher_releases</code>.</div>
      ) : (
        <div className="space-y-4">
          {releases.map((rel) => (
            <div key={rel.id} className="rounded-lg border border-[#273327] bg-[#141914] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-white">Steam360 Patcher v{rel.version}</h2>
                <a href={rel.download_url} className="rounded bg-[#107c10] px-4 py-2 text-sm font-bold text-white hover:bg-[#52b043] hover:text-black">Download</a>
              </div>
              <p className="mt-2 text-sm text-[#9aa89a]">{rel.release_notes}</p>
              <p className="mt-3 break-all font-mono text-xs text-[#9aa89a]">SHA-256: {rel.sha256}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
