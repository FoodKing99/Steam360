'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AuroraCoverFlow } from '@/components/AuroraCoverFlow';
import { GameCover } from '@/components/GameCover';
import { createClient } from '@/lib/supabase/client';
import type { Game } from '@/lib/types';

export default function GamesPage() {
  const [games, setGames] = useState<Game[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await createClient().from('games').select('*').order('title');
      setGames((data as Game[] | null) ?? []);
      setLoading(false);
    })();
  }, []);

  const filtered = games.filter((g) => g.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex-1">
          <h1 className="blade-title">Games Catalog</h1>
          <p className="mt-2 text-sm text-[var(--color-muted)]">
            Supported titles, per-game EXE delta patches, and ShaoScore (SS) integrations.
          </p>
        </div>
        <input
          type="text"
          placeholder="Search games..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="field w-full text-sm sm:w-64"
        />
      </div>

      {loading ? (
        <p className="text-sm text-[var(--color-muted)]">Loading catalog...</p>
      ) : games.length === 0 ? (
        <div className="panel p-6 text-sm text-[var(--color-muted)]">
          No games in Supabase yet. Add rows to the <code className="text-white">games</code> table.
        </div>
      ) : (
        <>
          <AuroraCoverFlow games={games} />

          {filtered.length === 0 ? (
            <div className="panel p-6 text-sm text-[var(--color-muted)]">
              No games match &ldquo;{search}&rdquo;.
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((game) => (
                <Link
                  key={game.id}
                  href={`/games/${encodeURIComponent(game.slug)}`}
                  className="panel tile block overflow-hidden"
                >
                  <div className="p-4 pb-0">
                    <GameCover game={game} className="aspect-[2/3] w-full" />
                  </div>
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="pill pill-green">v{game.integration_version}</span>
                      <span className="text-sm font-black text-[var(--color-xgreen-bright)]">
                        {game.max_gamerscore}SS
                      </span>
                    </div>
                    <h2 className="mt-3 text-lg font-bold text-white">{game.title}</h2>
                    <p className="mt-1 line-clamp-2 text-sm text-[var(--color-muted)]">
                      {game.description}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}