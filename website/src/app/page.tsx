import Link from 'next/link';
export default function HomePage() {
  return (
    <div className="space-y-10">
      <section className="rounded-xl border border-[#273327] bg-gradient-to-br from-[#142414] via-[#141914] to-[#0b0e0b] p-6 sm:p-10">
        <div className="max-w-2xl space-y-4">
          <span className="inline-block rounded bg-[#107c10]/25 px-3 py-1 text-xs font-semibold tracking-wider text-[#52b043] uppercase">Phase 1 Foundation</span>
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">Earn <span className="text-[#52b043]">Gamerscore</span> on Steam with Classic Style</h1>
          <p className="text-base leading-relaxed text-[#9aa89a]">Steam360 pairs a dark, green-accented achievement hub with a Windows 10 patcher for game achievement integrations.</p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/downloads" className="rounded bg-[#107c10] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#52b043] hover:text-black">Download Windows Patcher</Link>
            <Link href="/games" className="rounded border border-[#273327] bg-[#1c241c] px-5 py-2.5 text-sm font-semibold text-white hover:border-[#52b043]">Browse Games Catalog</Link>
            <Link href="/register" className="rounded border border-[#273327] px-5 py-2.5 text-sm font-semibold text-[#9aa89a] hover:text-white">Create Account</Link>
          </div>
        </div>
      </section>
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-[#273327] bg-[#141914] p-5">
          <p className="text-xs font-semibold text-[#52b043] uppercase">First Supported Title</p>
          <h2 className="mt-1 text-xl font-bold text-white">Undertale</h2>
          <p className="mt-2 text-sm text-[#9aa89a]">Planned as the first Steam360 integration with original achievements and backups.</p>
        </div>
        <div className="rounded-lg border border-[#273327] bg-[#141914] p-5">
          <p className="text-xs font-semibold text-[#52b043] uppercase">Safe Windows Patcher</p>
          <h2 className="mt-1 text-xl font-bold text-white">Backup & Restore First</h2>
          <p className="mt-2 text-sm text-[#9aa89a]">Built in C# and .NET for Windows 10 with external backups and uninstall.</p>
        </div>
        <div className="rounded-lg border border-[#273327] bg-[#141914] p-5">
          <p className="text-xs font-semibold text-[#52b043] uppercase">Verified Scoring</p>
          <h2 className="mt-1 text-xl font-bold text-white">Server-Enforced G</h2>
          <p className="mt-2 text-sm text-[#9aa89a]">Supabase PostgreSQL and RLS protect Gamerscore from client tampering.</p>
        </div>
      </section>
    </div>
  );
}
