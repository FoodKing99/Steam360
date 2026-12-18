const BASE_PATH = '/Steam360';

export function withBasePath(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed;
  }
  if (trimmed.startsWith(`${BASE_PATH}/`)) {
    return trimmed;
  }
  if (trimmed.startsWith('/')) {
    return `${BASE_PATH}${trimmed}`;
  }
  return `${BASE_PATH}/${trimmed}`;
}

export function resolveAssetUrl(url?: string | null): string {
  if (!url) return '';
  return withBasePath(url);
}

export function getCoverUrl(game: {
  cover_url?: string | null;
  cover_image_url?: string | null;
}): string | null {
  const raw = game.cover_url?.trim() || game.cover_image_url?.trim() || '';
  if (!raw) return null;
  return withBasePath(raw);
}