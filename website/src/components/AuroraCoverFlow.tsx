'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { GameCover } from '@/components/GameCover';
import type { Game } from '@/lib/types';

export function AuroraCoverFlow({
  games,
  heading = 'Aurora CoverFlow',
  subtitle = 'Select or hover a case to inspect ShaoScore (SS) and open the title.',
}: {
  games: Game[];
  heading?: string;
  subtitle?: string;
}) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (games.length === 0) {
      setActiveIndex(0);
    } else if (activeIndex >= games.length) {
      setActiveIndex(0);
    }
  }, [games.length, activeIndex]);

  if (games.length === 0) {
    return null;
  }

  const focusedGame = games[activeIndex] ?? games[0];

  function scrollByStep(direction: -1 | 1) {
    const nextIdx = Math.min(Math.max(activeIndex + direction, 0), games.length - 1);
    setActiveIndex(nextIdx);
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(200, Math.round(el.clientWidth * 0.65));
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  }

  return (
    <section className="aurora-shelf p-4 sm:p-5" aria-label={heading}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-3">
        <div>
          <span className="pill pill-green text-[10px] tracking-wider uppercase">
            CoverFlow
          </span>
          <h2 className="mt-1 text-lg font-bold text-white">{heading}</h2>
          <p className="text-xs text-[var(--color-muted)]">{subtitle}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollByStep(-1)}
            disabled={activeIndex === 0}
            className="btn btn-silver px-3 py-1.5 text-xs"
            aria-label="Previous cover"
          >
            Prev
          </button>
          <button
            type="button"
            onClick={() => scrollByStep(1)}
            disabled={activeIndex >= games.length - 1}
            className="btn btn-green px-3 py-1.5 text-xs"
            aria-label="Next cover"
          >
            Next
          </button>
        </div>
      </div>

      {/* Active title readout bar */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded bg-black/40 px-3.5 py-2.5">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-white">{focusedGame.title}</p>
          <p className="truncate text-xs text-[var(--color-muted)]">
            {focusedGame.description || 'Steam360 title integration'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-base font-black text-[var(--color-xgreen-bright)]">
            {focusedGame.max_gamerscore}SS
          </span>
          <Link
            href={`/games/${encodeURIComponent(focusedGame.slug)}`}
            className="btn btn-green px-3 py-1.5 text-xs"
          >
            Open Game
          </Link>
        </div>
      </div>

      {/* Horizontal case shelf */}
      <div
        ref={trackRef}
        className="aurora-shelf-track mt-2"
        role="list"
      >
        {games.map((game, idx) => {
          const isFocused = idx === activeIndex;
          return (
            <div key={game.id} role="listitem" className="aurora-shelf-item group">
              <button
                type="button"
                onClick={() => setActiveIndex(idx)}
                onMouseEnter={() => setActiveIndex(idx)}
                onFocus={() => setActiveIndex(idx)}
                className={`block w-full text-left transition ${
                  isFocused ? 'scale-[1.02]' : 'opacity-85 hover:opacity-100'
                }`}
              >
                <GameCover
                  game={game}
                  className={`aspect-[2/3] w-full ${
                    isFocused ? 'ring-2 ring-[var(--color-xgreen-bright)]' : ''
                  }`}
                />
                <div className="mt-2 flex items-center justify-between gap-1.5 px-0.5">
                  <span className="truncate text-xs font-semibold text-white">
                    {game.title}
                  </span>
                  <span className="shrink-0 text-[11px] font-bold text-[var(--color-xgreen-bright)]">
                    {game.max_gamerscore}SS
                  </span>
                </div>
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}