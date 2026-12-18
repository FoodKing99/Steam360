"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "/Steam360";

const BLADES = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/games", label: "Games" },
  { href: "/downloads", label: "Downloads" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/profile", label: "Profile" },
];

export function BladesNav() {
  const pathname = usePathname();
  const bladeBgUrl = `${BASE_PATH}/blades/blade_2_bgcolor.svg`;
  const bladeEdgeUrl = `${BASE_PATH}/blades/blade_2_open.svg`;

  return (
    <header className="w-full border-b border-white/10 bg-[#121813]/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-end gap-2 px-4 pt-3">
        {BLADES.map((blade) => {
          const active = pathname === blade.href || pathname?.startsWith(`${blade.href}/`);

          return (
            <div key={blade.href} className="relative flex flex-1 min-w-0 items-stretch">
              <Link
                href={blade.href}
                style={
                  active
                    ? {
                        backgroundImage: `linear-gradient(180deg, rgba(16, 26, 18, 0.2), rgba(10, 18, 12, 0.45)), url("${bladeBgUrl}")`,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                      }
                    : undefined
                }
                className={[
                  "relative flex w-full items-center justify-center rounded-t-xl border px-3 py-2.5 text-sm font-semibold tracking-wide transition-all whitespace-nowrap overflow-hidden",
                  active
                    ? "text-white border-[#c8ff66]/80 shadow-[0_0_20px_rgba(118,185,0,0.45)]"
                    : "bg-gradient-to-b from-[#2f3831] to-[#1b211c] text-[#cfd9d0] border-white/15 hover:text-white hover:border-white/30",
                ].join(" ")}
              >
                <span className="relative z-10 drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
                  {blade.label}
                </span>
              </Link>

              {active && (
                <img
                  src={bladeEdgeUrl}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none hidden sm:block h-11 w-auto -ml-2 self-end select-none"
                />
              )}
            </div>
          );
        })}
      </nav>
    </header>
  );
}
