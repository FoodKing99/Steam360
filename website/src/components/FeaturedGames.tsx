'use client';

import { useEffect, useState } from 'react';
import { GameTile } from '@/components/GameTile';
import { getGamesCatalog } from '@/lib/supabase/queries';
import type { Game } from '@/lib/types';

export function FeaturedGames({ limit = 4 }: { limit?: number }) {
  const [games, setGames] = useState<Game[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    getGamesCatalog()
      .then((rows) => {
        if (!cancelled) setGames(rows.slice(0, limit));
      })
      .catch(() => {
        if (!cancelled) setGames([]);
      });
    return () => {
      cancelled = true;
    };
  }, [limit]);

  if (games === null) return <p className="text-sm text-muted">Loading games...</p>;
  if (games.length === 0) {
    return (
      <div className="panel p-5 text-sm text-muted">
        No games are published yet. Add rows to the <code className="text-white">games</code> table.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {games.map((game) => (
        <GameTile key={game.id} game={game} />
      ))}
    </div>
  );
}