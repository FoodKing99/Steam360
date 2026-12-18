-- Sample data for testing covers, the placeholder fallback and the patch button. Safe to re-run.
-- Run 2026-12-17_game_covers_and_patches.sql first.

-- 1) Game WITH a cover path and patch metadata (cover file does not need to exist: the site falls back).
insert into public.games (slug, steam_app_id, title, description, max_gamerscore, integration_version, compatibility_status)
select 'undertale', 391540, 'Undertale', 'The RPG where you do not have to destroy anyone.', 600, '1.0.0', 'planned'
where not exists (select 1 from public.games where slug = 'undertale');

update public.games
set cover_url        = coalesce(cover_url, '/covers/undertale.jpg'),
    patch_url        = coalesce(patch_url, 'https://github.com/ShaoKhanPichi/Steam360/releases/download/undertale-v1.0.0/Undertale-Steam360-Patch.exe'),
    patch_version    = coalesce(patch_version, '1.0.0'),
    patch_sha256     = coalesce(patch_sha256, repeat('0', 64)),   -- replace with the real SHA-256 of the patch file
    patch_size_bytes = coalesce(patch_size_bytes, 1048576),
    target_exe_path  = coalesce(target_exe_path, 'UNDERTALE.exe'),
    patched_exe_sha256 = coalesce(patched_exe_sha256, repeat('1', 64)),  -- replace with the real SHA-256
    patch_updated_at = coalesce(patch_updated_at, now())
where slug = 'undertale';

-- 2) Game WITHOUT a cover or patch, to see the placeholder cover and "Patch coming soon".
insert into public.games (slug, steam_app_id, title, description, max_gamerscore, integration_version, compatibility_status)
select 'sample-no-cover', null, 'Sample Game Without Cover', 'Used to test the placeholder cover.', 300, '0.1.0', 'planned'
where not exists (select 1 from public.games where slug = 'sample-no-cover');

-- 3) A few achievements (needs the achievements table from your schema).
insert into public.achievements (game_id, code, title, description, gamerscore, is_hidden, difficulty)
select g.id, v.code, v.title, v.description, v.score, v.hidden, v.difficulty
from public.games g
cross join (values
  ('FIRST_STEPS', 'First Steps',  'Start the game.',          100, false, 'easy'),
  ('HALFWAY',     'Halfway There','Reach the midpoint.',      200, false, 'medium'),
  ('SECRET_ONE',  'Secret One',   'Find the hidden thing.',   300, true,  'hard')
) as v(code, title, description, score, hidden, difficulty)
where g.slug = 'undertale'
  and not exists (select 1 from public.achievements a where a.game_id = g.id and a.code = v.code);