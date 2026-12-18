export interface Profile {
  id: string;
  username: string;
  avatar_url: string | null;
  gamerscore: number;
  is_public: boolean;
  created_at: string;
}

export interface Game {
  id: string;
  slug: string;
  steam_app_id: number | null;
  title: string;
  description: string;
  cover_url: string | null;
  /** Optional alias; use getCoverUrl() from '@/lib/assets' to read either field. */
  cover_image_url?: string | null;
  max_gamerscore: number;
  integration_version: string;
  compatibility_status: string;
  /** Per-game patch metadata (see supabase/sql/2026-12-17_game_covers_and_patches.sql). */
  patch_url?: string | null;
  patch_version?: string | null;
  patch_sha256?: string | null;
  patch_size_bytes?: number | null;
  patch_manifest_url?: string | null;
  target_exe_path?: string | null;
  patched_exe_sha256?: string | null;
}

export interface PatcherRelease {
  id: string;
  version: string;
  download_url: string;
  sha256: string;
  release_notes: string;
  min_windows_version: string;
  is_latest: boolean;
  published_at: string;
}