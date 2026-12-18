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
    <header className="w-full border-b border-white/10 bg-[#121813]/95 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-end gap-2 overflow-x-auto px-4 pt-3">
        {BLADES.map((blade) => {
          const active = pathname === blade.href || pathname?.startsWith(`${blade.href}/`);

          return (
            <Link
              key={blade.href}
              href={blade.href}
              style={
                active
                  ? {
                      backgroundImage: `linear-gradient(90deg, rgba(12, 18, 13, 0.55), rgba(12, 18, 13, 0.25)), url("${bladeBgUrl}")`,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                    }
                  : undefined
              }
              className={[
                "relative flex shrink-0 items-center gap-2 rounded-t-xl border px-4 py-2.5 text-sm font-semibold tracking-wide whitespace-nowrap transition-all",
                active
                  ? "text-white border-[#c8ff66]/80 shadow-[0_0_20px_rgba(118,185,0,0.45)] pr-2"
                  : "bg-gradient-to-b from-[#2f3831] to-[#1b211c] text-[#cfd9d0] border-white/15 hover:text-white hover:border-white/30",
              ].join(" ")}
            >
              <span className="relative z-10 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                {blade.label}
              </span>
              {active && (
                <img
                  src={bladeEdgeUrl}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none h-7 w-auto shrink-0 select-none rounded-sm"
                />
              )}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
