import { createClient } from './client';
import type { Game, PatcherRelease, Profile } from '@/lib/types';

export interface AchievementItem {
  id: string;
  game_id: string;
  code: string;
  title: string;
  description: string;
  gamerscore: number;
  icon_url: string | null;
  is_hidden: boolean;
  difficulty: string;
}

export interface LeaderboardEntry {
  id: string;
  username: string;
  avatar_url: string | null;
  gamerscore: number;
  verified_unlock_count: number;
}

export async function getCurrentProfile(): Promise<Profile | null> {
  const sb = createClient();
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) return null;

  const { data } = await sb
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  return (data as Profile | null) ?? null;
}

export async function getGamesCatalog(): Promise<Game[]> {
  const { data } = await createClient()
    .from('games')
    .select('*')
    .order('title', { ascending: true });

  return (data as Game[] | null) ?? [];
}

export async function getGameBySlug(slug: string): Promise<Game | null> {
  const { data } = await createClient()
    .from('games')
    .select('*')
    .eq('slug', slug)
    .single();

  return (data as Game | null) ?? null;
}

export async function getAchievementsForGame(
  gameId: string
): Promise<AchievementItem[]> {
  const { data } = await createClient()
    .from('achievements')
    .select('*')
    .eq('game_id', gameId)
    .order('gamerscore', { ascending: false });

  return (data as AchievementItem[] | null) ?? [];
}

export async function getPatcherReleases(): Promise<PatcherRelease[]> {
  const { data } = await createClient()
    .from('patcher_releases')
    .select('*')
    .order('published_at', { ascending: false });

  return (data as PatcherRelease[] | null) ?? [];
}

export async function getLeaderboard(limit = 50): Promise<LeaderboardEntry[]> {
  const { data } = await createClient()
    .from('leaderboard_gamerscore')
    .select('*')
    .limit(limit);

  return (data as LeaderboardEntry[] | null) ?? [];
}