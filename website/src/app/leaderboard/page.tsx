'use client';

import { useEffect, useState } from 'react';
import { getLeaderboard, type LeaderboardEntry } from '@/lib/supabase/queries';

export default function LeaderboardPage() {
  const [rows, setRows] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getLeaderboard(50)
      .then(setRows)
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="blade-title">Leaderboard</h1>
        <p className="mt-3 text-sm text-muted">Top players ranked by verified ShaoScore.</p>
      </div>

      {loading ? (
        <p className="text-sm text-muted">Loading leaderboard...</p>
      ) : rows.length === 0 ? (
        <div className="panel p-6 text-sm text-muted">No ranked players yet. Unlock an achievement to appear here.</div>
      ) : (
        <ol className="space-y-2">
          {rows.map((row, i) => (
            <li
              key={row.id}
              className={`panel flex items-center justify-between gap-4 px-4 py-3 ${i < 3 ? 'panel-accent' : ''}`}
            >
              <div className="flex min-w-0 items-center gap-4">
                <span className="w-8 text-right text-lg font-semibold text-silver">{i + 1}</span>
                <div className="min-w-0">
                  <p className="truncate font-semibold text-white">{row.username}</p>
                  <p className="text-xs text-muted">{row.verified_unlock_count} verified unlocks</p>
                </div>
              </div>
              <span className="text-lg font-bold text-xgreen-bright">{row.gamerscore}SS</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}