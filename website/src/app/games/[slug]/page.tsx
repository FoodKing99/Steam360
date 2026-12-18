import Link from 'next/link';
import GameDetailClient from './GameDetailClient';

export function generateStaticParams() {
  return [{ slug: 'undertale' }];
}

export default async function GameDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/games"
          className="text-sm font-medium text-[#52b043] hover:underline"
        >
          &lt;- Back to Games Catalog
        </Link>
      </div>
      <GameDetailClient slug={slug} />
    </div>
  );
}