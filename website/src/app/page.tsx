import Link from 'next/link';
import { FeaturedGames } from '@/components/FeaturedGames';

export default function HomePage() {
  return (
    <div className="space-y-10">
      <section className="panel panel-accent overflow-hidden p-6 sm:p-10">
        <div className="max-w-2xl space-y-4">
          <p className="text-sm font-semibold text-xgreen-bright">Phase 1 foundation</p>
          <h1 className="text-3xl font-light tracking-tight text-white sm:text-5xl">
            Earn ShaoScore on Steam with classic style
          </h1>
          <p className="text-base leading-relaxed text-muted">
            Steam360 pairs a dark, green-accented achievement hub with a Windows 10 patcher that adds
            achievement integrations to the games you already own.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/downloads" className="btn btn-green">
              Download Windows Patcher
            </Link>
            <Link href="/games" className="btn btn-silver">
              Browse Games Catalog
            </Link>
            <Link href="/register" className="btn btn-silver">
              Create Account
            </Link>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <h2 className="blade-title flex-1 text-2xl">Supported games</h2>
          <Link href="/games" className="pb-3 text-sm font-medium text-xgreen-bright hover:underline">
            View all games
          </Link>
        </div>
        <FeaturedGames limit={4} />
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="panel panel-accent p-5">
          <p className="text-sm font-semibold text-xgreen-bright">First supported title</p>
          <h2 className="mt-1 text-xl font-semibold text-white">Undertale</h2>
          <p className="mt-2 text-sm text-muted">
            Planned as the first Steam360 integration with original achievements and backups.
          </p>
        </div>
        <div className="panel panel-accent p-5">
          <p className="text-sm font-semibold text-xgreen-bright">Safe Windows patcher</p>
          <h2 className="mt-1 text-xl font-semibold text-white">Backup and restore first</h2>
          <p className="mt-2 text-sm text-muted">
            Built in C# and .NET for Windows 10 with external backups and uninstall.
          </p>
        </div>
        <div className="panel panel-accent p-5">
          <p className="text-sm font-semibold text-xgreen-bright">Verified scoring</p>
          <h2 className="mt-1 text-xl font-semibold text-white">Server-enforced ShaoScore</h2>
          <p className="mt-2 text-sm text-muted">
            Supabase PostgreSQL and RLS protect ShaoScore from client tampering.
          </p>
        </div>
      </section>
    </div>
  );
}