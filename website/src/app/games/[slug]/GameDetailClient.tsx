'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import {
  getAchievementsForGame,
  getGameBySlug,
  type AchievementItem,
} from '@/lib/supabase/queries';
import type { Game } from '@/lib/types';

type GameWithPatch = Game & {
  steam_app_id?: string | number | null;
  patch_version?: string | null;
  patch_url?: string | null;
  target_exe_path?: string | null;
};

export default function GameDetailClient({ slug }: { slug: string }) {
  const [game, setGame] = useState<GameWithPatch | null>(null);
  const [achievements, setAchievements] = useState<AchievementItem[]>([]);
  const [unlockedIds, setUnlockedIds] = useState<Set<string>>(new Set());
  const [userId, setUserId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const foundGame = (await getGameBySlug(slug)) as GameWithPatch | null;
      setGame(foundGame);

      if (foundGame) {
        const achList = await getAchievementsForGame(foundGame.id);
        setAchievements(achList);

        const sb = createClient();
        const {
          data: { user },
        } = await sb.auth.getUser();

        setUserId(user?.id ?? null);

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

  async function handleUnlock(achievementId: string) {
    setStatusMessage(null);

    if (!userId) {
      setStatusMessage('Sign in on /dashboard first to unlock achievements.');
      return;
    }

    if (unlockedIds.has(achievementId) || busyId) {
      return;
    }

    setBusyId(achievementId);
    const sb = createClient();
    const { error } = await sb.from('achievement_unlocks').insert({
      user_id: userId,
      achievement_id: achievementId,
    });

    if (error) {
      setStatusMessage(error.message);
    } else {
      setUnlockedIds((prev) => {
        const next = new Set(prev);
        next.add(achievementId);
        return next;
      });
    }

    setBusyId(null);
  }

  if (loading) {
    return <p className="text-sm text-[#9aa89a]">Loading game achievements...</p>;
  }

  if (!game) {
    return (
      <div className="space-y-3 rounded-xl border border-[#273327] bg-[#141914] p-6 text-sm text-[#9aa89a]">
        <p>
          Game not found in catalog (<span className="font-mono text-white">{slug}</span>).
        </p>
        <Link href="/games" className="inline-block text-sm font-semibold text-[#52b043] hover:underline">
          Back to Games Catalog
        </Link>
      </div>
    );
  }

  const totalAchievementScore = achievements.reduce(
    (sum, a) => sum + (a.gamerscore || 0),
    0
  );

  const patchHref = game.patch_url?.trim() || null;

  return (
    <div className="space-y-6">
      <div>
        <Link href="/games" className="text-sm text-[#9aa89a] hover:text-white">
          Back to Games Catalog
        </Link>
      </div>

      <div className="rounded-xl border border-[#273327] bg-[#141914] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-white">{game.title}</h1>
            <p className="text-sm text-[#9aa89a]">{game.description}</p>
            <p className="text-xs text-[#9aa89a]">
              Status: {game.compatibility_status}  Integration: {game.integration_version}
              {game.steam_app_id ? `  AppID: ${game.steam_app_id}` : ''}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              {patchHref ? (
                <a
                  href={patchHref}
                  download
                  className="inline-flex items-center rounded-lg bg-[#107c10] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#52b043] hover:text-[#0f130f]"
                >
                  Download EXE Patch{game.patch_version ? ` (v${game.patch_version})` : ''}
                </a>
              ) : (
                <span className="inline-flex items-center rounded-lg border border-[#273327] bg-[#0f130f] px-3 py-2 text-xs text-[#9aa89a]">
                  EXE Delta Patch: Pending Release
                </span>
              )}
              {game.target_exe_path && (
                <span className="text-xs text-[#9aa89a]">
                  Target: <span className="font-mono text-white">{game.target_exe_path}</span>
                </span>
              )}
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs font-semibold text-[#52b043] uppercase">Max ShaoScore</p>
            <p className="text-3xl font-black text-[#52b043]">
              {game.max_gamerscore || totalAchievementScore}SS
            </p>
          </div>
        </div>
      </div>

      {statusMessage && (
        <div className="rounded-lg border border-[#273327] bg-[#141914] px-4 py-3 text-sm text-[#9aa89a]">
          {statusMessage}
        </div>
      )}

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
              const isBusy = busyId === ach.id;

              return (
                <button
                  key={ach.id}
                  type="button"
                  onClick={() => handleUnlock(ach.id)}
                  disabled={isUnlocked || isBusy}
                  className={`flex w-full flex-wrap items-center justify-between gap-4 rounded-lg border px-4 py-3 text-left transition ${
                    isUnlocked
                      ? 'cursor-default border-[#52b043]/60 bg-[#141914]'
                      : 'cursor-pointer border-[#273327] bg-[#0f130f] hover:border-[#52b043]/50 hover:bg-[#141914]'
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
                      {!isUnlocked && (
                        <span className="text-xs text-[#9aa89a]">
                          {isBusy ? 'Unlocking...' : 'Click to unlock'}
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
                    {ach.gamerscore}SS
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}