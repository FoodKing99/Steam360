'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import {
  getAchievementsForGame,
  getGameBySlug,
  type AchievementItem,
} from '@/lib/supabase/queries';
import type { Game } from '@/lib/types';

export default function GameDetailClient({ slug }: { slug: string }) {
  const [game, setGame] = useState<Game | null>(null);
  const [achievements, setAchievements] = useState<AchievementItem[]>([]);
  const [unlockedIds, setUnlockedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const foundGame = await getGameBySlug(slug);
      setGame(foundGame);

      if (foundGame) {
        const achList = await getAchievementsForGame(foundGame.id);
        setAchievements(achList);

        const sb = createClient();
        const {
          data: { user },
        } = await sb.auth.getUser();

        if (user && achList.length > 0) {
          const { data: unlocks } = await sb
            .from('achievement_unlocks')
            .select('achievement_id')
            .eq('user_id', user.id)
            .in(
              'achievement_id',
              achList.map((a) => a.id)
            );

          setUnlockedIds(
            new Set((unlocks ?? []).map((u: { achievement_id: string }) => u.achievement_id))
          );
        }
      }

      setLoading(false);
    })();
  }, [slug]);

  if (loading) {
    return <p className="text-sm text-[#9aa89a]">Loading game achievements...</p>;
  }

  if (!game) {
    return (
      <div className="rounded-xl border border-[#273327] bg-[#141914] p-6 text-sm text-[#9aa89a]">
        Game not found in catalog (<span className="font-mono text-white">{slug}</span>).
      </div>
    );
  }

  const totalAchievementScore = achievements.reduce(
    (sum, a) => sum + (a.gamerscore || 0),
    0
  );

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#273327] bg-[#141914] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white">{game.title}</h1>
            <p className="mt-1 text-sm text-[#9aa89a]">{game.description}</p>
            <p className="mt-2 text-xs text-[#9aa89a]">
              Status: {game.compatibility_status} • Integration: {game.integration_version}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs font-semibold text-[#52b043] uppercase">Max Gamerscore</p>
            <p className="text-3xl font-black text-[#52b043]">
              {game.max_gamerscore || totalAchievementScore}G
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="text-xl font-bold text-white">
          Achievements ({achievements.length})
        </h2>

        {achievements.length === 0 ? (
          <div className="rounded-lg border border-[#273327] bg-[#141914] p-5 text-sm text-[#9aa89a]">
            No achievements seeded for this game yet.
          </div>
        ) : (
          <div className="space-y-2">
            {achievements.map((ach) => {
              const isUnlocked = unlockedIds.has(ach.id);
              return (
                <div
                  key={ach.id}
                  className={`flex flex-wrap items-center justify-between gap-4 rounded-lg border px-4 py-3 ${
                    isUnlocked
                      ? 'border-[#52b043]/60 bg-[#141914]'
                      : 'border-[#273327] bg-[#0f130f]'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-white">
                        {ach.is_hidden && !isUnlocked ? 'Secret Achievement' : ach.title}
                      </span>
                      <span className="rounded bg-[#1c241c] px-2 py-0.5 text-xs text-[#9aa89a]">
                        {ach.difficulty}
                      </span>
                      {isUnlocked && (
                        <span className="rounded bg-[#107c10] px-2 py-0.5 text-xs font-semibold text-white">
                          Unlocked
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-[#9aa89a]">
                      {ach.is_hidden && !isUnlocked
                        ? 'Unlock this achievement to reveal details.'
                        : ach.description}
                    </p>
                  </div>
                  <span className="text-lg font-black text-[#52b043]">
                    {ach.gamerscore}G
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}