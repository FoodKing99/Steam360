import GameDetailClient from './GameDetailClient';

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (supabaseUrl && supabaseAnonKey) {
    try {
      const res = await fetch(
        `${supabaseUrl.replace(/\/$/, '')}/rest/v1/games?select=slug`,
        {
          headers: {
            apikey: supabaseAnonKey,
            Authorization: `Bearer ${supabaseAnonKey}`,
          },
        }
      );
      if (res.ok) {
        const rows = (await res.json()) as { slug?: string | null }[];
        const slugs = rows
          .map((r) => r.slug?.trim())
          .filter((s): s is string => Boolean(s))
          .map((slug) => ({ slug }));
        if (slugs.length > 0) {
          return slugs;
        }
      }
    } catch {
      // Fallback below when env vars or network are unavailable at build time
    }
  }

  return [{ slug: 'undertale' }];
}

export default async function GameDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <GameDetailClient slug={decodeURIComponent(slug)} />;
}