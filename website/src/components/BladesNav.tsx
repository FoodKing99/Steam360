"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useRef } from "react";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "/Steam360";

const BLADES = [
  { href: "/dashboard", label: "Dashboard", blade: 1 },
  { href: "/games", label: "Games", blade: 2 },
  { href: "/downloads", label: "Downloads", blade: 3 },
  { href: "/leaderboard", label: "Leaderboard", blade: 4 },
  { href: "/profile", label: "Profile", blade: 5 },
];

export function BladesNav() {
  const pathname = usePathname() ?? "";
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const playSfx = useCallback((file: string) => {
    try {
      if (!audioRef.current) {
        audioRef.current = new Audio();
      }
      audioRef.current.src = `${BASE_PATH}/sounds/${file}`;
      audioRef.current.volume = 0.25;
      void audioRef.current.play().catch(() => {});
    } catch {
      // Ignore audio errors on restricted devices
    }
  }, []);

  return (
    <header className="blade-header sticky top-0 z-40 w-full">
      <nav
        aria-label="Primary blades"
        className="mx-auto flex max-w-6xl items-end gap-1.5 overflow-x-auto px-4 pt-3 [&::-webkit-scrollbar]:hidden [scrollbar-width:none]"
      >
        <Link
          href="/dashboard"
          aria-label="Steam360 Home"
          onClick={() => playSfx("x360_select.wav")}
          className="orb mb-1.5 mr-1 shrink-0"
        >
          360
        </Link>

        {BLADES.map((blade) => {
          const isActive =
            pathname === blade.href ||
            pathname === `${blade.href}/` ||
            pathname.startsWith(`${blade.href}/`);

          const bladeBgUrl = `${BASE_PATH}/blades/dark/blade_${blade.blade}_bgcolor.svg`;
          const bladeEdgeUrl = `${BASE_PATH}/blades/dark/blade_${blade.blade}_open.svg`;

          return (
            <Link
              key={blade.href}
              href={blade.href}
              aria-current={isActive ? "page" : undefined}
              onMouseEnter={() => playSfx("x360_focus.wav")}
              onClick={() => playSfx("x360_select.wav")}
              style={
                isActive
                  ? {
                      backgroundImage: `linear-gradient(180deg, rgba(16, 28, 18, 0.25), rgba(8, 14, 10, 0.65)), url("${bladeBgUrl}")`,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                    }
                  : undefined
              }
              className={[
                "group relative flex shrink-0 items-center gap-2 rounded-t-xl border px-4 py-2.5 text-sm font-semibold tracking-wide whitespace-nowrap transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c8ff66]",
                isActive
                  ? "-mb-px border-[#c8ff66]/85 pb-3 text-white shadow-[0_-4px_24px_rgba(118,185,0,0.38)]"
                  : "border-white/12 bg-gradient-to-b from-[#28312a] to-[#171d18] text-[#c7d3c9] hover:-translate-y-0.5 hover:border-white/30 hover:text-white",
              ].join(" ")}
            >
              <span className="relative z-10 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                {blade.label}
              </span>
              {isActive && (
                <img
                  src={bladeEdgeUrl}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none h-6 w-auto shrink-0 select-none opacity-95"
                />
              )}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
