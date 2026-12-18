import Link from 'next/link';
import GameDetailClient from './GameDetailClient';

// Static export needs every slug at build time. Pull slugs from Supabase when the
// build has credentials, and always keep 'undertale' so the build never has zero params.
export async function generateStaticParams() {
  const slugs = new Set<string>(['undertale']);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (url && key) {
    try {
      const res = await fetch(`${url}/rest/v1/games?select=slug`, {
        headers: { apikey: key, Authorization: `Bearer ${key}` },
      });
      if (res.ok) {
        const rows = (await res.json()) as { slug?: string }[];
        for (const row of rows) if (row.slug) slugs.add(row.slug);
      }
    } catch {
      // Offline or misconfigured build: fall back to the default slug.
    }
  }

  return Array.from(slugs).map((slug) => ({ slug }));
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
        <Link href="/games" className="text-sm font-medium text-xgreen-bright hover:underline">
          &larr; Back to Games Catalog
        </Link>
      </div>
      <GameDetailClient slug={slug} />
    </div>
  );
}