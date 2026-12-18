'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { Game } from '@/lib/types';

export default function GamesPage() {
  const [games, setGames] = useState<Game[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await createClient().from('games').select('*').order('title');
      setGames(data ?? []);
      setLoading(false);
    })();
  }, []);

  const filtered = games.filter((g) => g.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Games Catalog</h1>
          <p className="text-sm text-[#9aa89a]">Supported titles and Steam360 achievement integrations.</p>
        </div>
        <input
          type="text"
          placeholder="Search games..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded border border-[#273327] bg-[#141914] px-3 py-2 text-sm text-white sm:w-64"
        />
      </div>

      {loading ? (
        <p className="text-sm text-[#9aa89a]">Loading catalog...</p>
      ) : filtered.length === 0 ? (
        <div className="rounded-lg border border-[#273327] bg-[#141914] p-6 text-sm text-[#9aa89a]">
          No games in Supabase yet. Add rows to the <code className="text-white">games</code> table.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((game) => (
            <Link
              key={game.id}
              href={`/games/${encodeURIComponent(game.slug)}`}
              className="block rounded-lg border border-[#273327] bg-[#141914] p-5 transition hover:border-[#52b043]/60 hover:bg-[#192119]"
            >
              <div className="flex items-center justify-between">
                <span className="rounded bg-[#107c10]/20 px-2 py-0.5 text-xs font-semibold text-[#52b043]">
                  v{game.integration_version}
                </span>
                <span className="text-sm font-bold text-[#52b043]">{game.max_gamerscore}SS</span>
              </div>
              <h2 className="mt-3 text-lg font-bold text-white">{game.title}</h2>
              <p className="mt-1 text-sm text-[#9aa89a]">{game.description}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}