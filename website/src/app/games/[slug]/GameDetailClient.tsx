'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getCoverUrl, withBasePath } from '@/lib/assets';
import { createClient } from '@/lib/supabase/client';
import {
  getAchievementsForGame,
  getGameBySlug,
  type AchievementItem,
} from '@/lib/supabase/queries';
import type { Game } from '@/lib/types';

export default function GameDetailClient({ slug }: { slug: string }) {
  const [game, setGame] = useState<Game | null>(null);
  const [coverFailed, setCoverFailed] = useState(false);
  const [achievements, setAchievements] = useState<AchievementItem[]>([]);
  const [unlockedIds, setUnlockedIds] = useState<Set<string>>(new Set());
  const [userId, setUserId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setCoverFailed(false);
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
    return <p className="text-sm text-[var(--color-muted)]">Loading game achievements...</p>;
  }

  if (!game) {
    return (
      <div className="panel space-y-3 p-6 text-sm text-[var(--color-muted)]">
        <p>
          Game not found in catalog (<span className="font-mono text-white">{slug}</span>).
        </p>
        <Link href="/games" className="btn btn-green">
          Back to Games Catalog
        </Link>
      </div>
    );
  }

  const totalAchievementScore = achievements.reduce(
    (sum, a) => sum + (a.gamerscore || 0),
    0
  );

  const rawPatchUrl = game.patch_url?.trim() || game.patch_manifest_url?.trim() || '';
  const patchHref = rawPatchUrl ? withBasePath(rawPatchUrl) : null;
  const coverSrc = !coverFailed ? getCoverUrl(game) : null;

  return (
    <div className="space-y-6">
      <div>
        <Link href="/games" className="text-sm text-[var(--color-muted)] hover:text-white">
          Back to Games Catalog
        </Link>
      </div>

      <div className="panel panel-accent overflow-hidden">
        <div className="grid gap-6 p-6 md:grid-cols-[220px_1fr]">
          <div className="cover-frame relative aspect-[3/4] w-full overflow-hidden rounded">
            {coverSrc ? (
              <img
                src={coverSrc}
                alt={`${game.title} cover art`}
                onError={() => setCoverFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="cover-fallback flex h-full w-full flex-col items-center justify-center gap-3 p-4 text-center">
                <span className="cover-disc" aria-hidden="true" />
                <span className="text-xs font-bold tracking-wider text-white/90 uppercase">
                  {game.title}
                </span>
              </div>
            )}
            <div className="cover-gloss" />
          </div>

          <div className="flex flex-col justify-between gap-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-2">
                <h1 className="blade-title">{game.title}</h1>
                <p className="text-sm text-[var(--color-muted)]">{game.description}</p>
                <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-[var(--color-muted)]">
                  <span className="pill">{game.compatibility_status}</span>
                  <span className="pill">v{game.integration_version}</span>
                  {game.steam_app_id && <span className="pill">AppID {game.steam_app_id}</span>}
                </div>
              </div>

              <div className="text-right">
                <p className="text-xs font-semibold tracking-wider text-[var(--color-xgreen-bright)] uppercase">
                  Max ShaoScore
                </p>
                <p className="text-3xl font-black text-[var(--color-xgreen-bright)]">
                  {game.max_gamerscore || totalAchievementScore}SS
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {patchHref ? (
                <a href={patchHref} download className="btn btn-green">
                  Download EXE Patch{game.patch_version ? ` (v${game.patch_version})` : ''}
                </a>
              ) : (
                <span className="pill">EXE Delta Patch: Pending Release</span>
              )}
              {game.target_exe_path && (
                <span className="text-xs text-[var(--color-muted)]">
                  Target EXE: <span className="font-mono text-white">{game.target_exe_path}</span>
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {statusMessage && (
        <div className="panel px-4 py-3 text-sm text-[var(--color-silver)]">
          {statusMessage}
        </div>
      )}

      <div className="space-y-3">
        <h2 className="text-xl font-bold text-white">
          Achievements ({achievements.length})
        </h2>

        {achievements.length === 0 ? (
          <div className="panel p-5 text-sm text-[var(--color-muted)]">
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
                  className={`panel tile flex w-full flex-wrap items-center justify-between gap-4 px-4 py-3 text-left ${
                    isUnlocked ? 'panel-accent cursor-default' : 'cursor-pointer'
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-white">
                        {ach.is_hidden && !isUnlocked ? 'Secret Achievement' : ach.title}
                      </span>
                      <span className="pill">{ach.difficulty}</span>
                      {isUnlocked && (
                        <span className="pill pill-green">Unlocked</span>
                      )}
                      {!isUnlocked && (
                        <span className="text-xs text-[var(--color-muted)]">
                          {isBusy ? 'Unlocking...' : 'Click to unlock'}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-[var(--color-muted)]">
                      {ach.is_hidden && !isUnlocked
                        ? 'Unlock this achievement to reveal details.'
                        : ach.description}
                    </p>
                  </div>
                  <span className="text-lg font-black text-[var(--color-xgreen-bright)]">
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