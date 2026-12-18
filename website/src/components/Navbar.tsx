'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/', label: 'Home' },
  { href: '/games', label: 'Games' },
  { href: '/leaderboard', label: 'Leaderboard' },
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/downloads', label: 'Downloads' },
];

// trailingSlash: true makes usePathname() return "/games/", so normalise before comparing.
function isActive(pathname: string, href: string) {
  const p = pathname.replace(/\/+$/, '') || '/';
  return href === '/' ? p === '/' : p === href || p.startsWith(href + '/');
}

export function Navbar() {
  const pathname = usePathname() ?? '/';

  return (
    <header className="blade-header sticky top-0 z-40">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link href="/" className="flex items-center gap-2.5" aria-label="Steam360 home">
          <span className="orb" aria-hidden="true">
            SS
          </span>
          <span className="text-xl font-semibold tracking-wide text-white">
            Steam<span className="font-light text-silver">360</span>
          </span>
        </Link>

        <nav aria-label="Main" className="flex flex-1 flex-wrap items-center gap-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="blade-tab"
              aria-current={isActive(pathname, item.href) ? 'page' : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/dashboard" className="btn btn-silver">
            Sign In
          </Link>
          <Link href="/register" className="btn btn-green">
            Join Free
          </Link>
        </div>
      </div>
    </header>
  );
}