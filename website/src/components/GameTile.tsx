import Link from 'next/link';
import { GameCover } from '@/components/GameCover';
import type { Game } from '@/lib/types';

export function GameTile({ game }: { game: Game }) {
  return (
    <Link
      href={`/games/${game.slug}`}
      className="panel tile block overflow-hidden"
      aria-label={`${game.title}, up to ${game.max_gamerscore}SS`}
    >
      <GameCover game={game} />
      <div className="space-y-2 p-3">
        <h2 className="line-clamp-2 text-base font-semibold text-white">{game.title}</h2>
        <div className="flex items-center justify-between gap-2">
          <span className="pill">v{game.integration_version}</span>
          <span className="font-bold text-xgreen-bright">{game.max_gamerscore}SS</span>
        </div>
      </div>
    </Link>
  );
}