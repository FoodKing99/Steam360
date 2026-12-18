'use client';

import { useState } from 'react';
import { getCoverUrl, resolveAssetUrl } from '@/lib/assets';
import type { Game } from '@/lib/types';

function CoverPlaceholder({ title }: { title: string }) {
  return (
    <div
      className="cover-fallback flex h-full w-full flex-col items-center justify-center gap-3 p-4 text-center"
      role="img"
      aria-label={`${title}: cover art not available yet`}
    >
      <span className="cover-disc" aria-hidden="true" />
      <span className="line-clamp-3 text-sm font-semibold text-silver">{title}</span>
      <span className="text-xs text-muted">Cover coming soon</span>
    </div>
  );
}

/**
 * Plain <img> on purpose: the site is a static export with images.unoptimized,
 * so next/image adds nothing and a plain tag can never break the build.
 * Falls back to a placeholder when there is no URL or the image fails to load.
 */
export function GameCover({
  game,
  className = 'aspect-[3/4] w-full',
}: {
  game: Pick<Game, 'title' | 'cover_url' | 'cover_image_url'>;
  className?: string;
}) {
  const src = resolveAssetUrl(getCoverUrl(game));
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = !!src && failedSrc !== src;

  return (
    <div className={`cover-frame relative overflow-hidden ${className}`}>
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={`${game.title} cover art`}
          loading="lazy"
          decoding="async"
          onError={() => setFailedSrc(src)}
          className="h-full w-full object-cover"
        />
      ) : (
        <CoverPlaceholder title={game.title} />
      )}
      <span className="cover-gloss" aria-hidden="true" />
    </div>
  );
}