-- Steam360: per-game cover art + per-game patch metadata. Safe to re-run.
-- Existing columns (gamerscore, max_gamerscore) and the leaderboard_gamerscore view are untouched.

alter table public.games add column if not exists steam_app_id       integer;
alter table public.games add column if not exists cover_url          text;
alter table public.games add column if not exists patch_url          text;
alter table public.games add column if not exists patch_version      text;
alter table public.games add column if not exists patch_sha256       text;
alter table public.games add column if not exists patch_size_bytes   bigint;
alter table public.games add column if not exists patch_manifest_url text;
alter table public.games add column if not exists target_exe_path    text;   -- relative to the game folder, e.g. UNDERTALE.exe
alter table public.games add column if not exists patched_exe_sha256 text;   -- SHA-256 of the EXE after patching
alter table public.games add column if not exists patch_updated_at   timestamptz;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'games_patch_sha256_format') then
    alter table public.games
      add constraint games_patch_sha256_format
      check (patch_sha256 is null or patch_sha256 ~ '^[0-9a-f]{64}$');
  end if;
  if not exists (select 1 from pg_constraint where conname = 'games_patched_exe_sha256_format') then
    alter table public.games
      add constraint games_patched_exe_sha256_format
      check (patched_exe_sha256 is null or patched_exe_sha256 ~ '^[0-9a-f]{64}$');
  end if;
end $$;

comment on column public.games.cover_url is
  'Absolute https URL, or a path under website/public (e.g. /covers/undertale.jpg). basePath is added by the site.';
comment on column public.games.patch_url is
  'Download URL of the per-game EXE patch shown on /games/[slug].';
comment on column public.games.patch_manifest_url is
  'Optional URL of the patch-manifest.json used by the patcher delta-patch command.';