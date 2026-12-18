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
  max_gamerscore: number;
  integration_version: string;
  compatibility_status: string;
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
