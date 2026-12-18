'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/', label: 'Home' },
  { href: '/games', label: 'Games' },
  { href: '/profile', label: 'Profile' },
  { href: '/downloads', label: 'Downloads' },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-[#273327] bg-[#0b0e0b]/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#107c10] font-bold text-white ring-2 ring-[#52b043]/60">
            G
          </span>
          <span className="text-lg font-bold tracking-wide text-white">
            STEAM<span className="text-[#52b043]">360</span>
          </span>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2">
          {navItems.map((item) => {
            const active = pathname === item.href;
            const classes = active
              ? 'rounded px-3 py-1.5 text-sm font-medium transition bg-[#107c10] text-white'
              : 'rounded px-3 py-1.5 text-sm font-medium transition text-[#9aa89a] hover:bg-[#1c241c] hover:text-white';
            return (
              <Link key={item.href} href={item.href} className={classes}>
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className="rounded border border-[#273327] bg-[#141914] px-3 py-1.5 text-sm font-medium text-white hover:border-[#52b043]"
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className="rounded bg-[#107c10] px-3 py-1.5 text-sm font-semibold text-white hover:bg-[#52b043] hover:text-black"
          >
            Join Free
          </Link>
        </div>
      </div>
    </header>
  );
}