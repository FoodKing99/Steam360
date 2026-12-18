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
    <nav className="relative flex items-stretch gap-2 overflow-x-auto px-4 pt-3 pb-1">
      {BLADES.map((blade, idx) => {
        const active = pathname === blade.href || pathname?.startsWith(`${blade.href}/`);

        const activeStyle = active
          ? {
              backgroundImage: `linear-gradient(180deg, rgba(16, 26, 18, 0.25), rgba(10, 18, 12, 0.45)), url("${bladeBgUrl}")`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }
          : {
              backgroundImage: `linear-gradient(180deg, rgba(44, 54, 46, 0.86), rgba(24, 31, 26, 0.92)), url("${bladeBgUrl}")`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            };

        return (
          <div key={blade.href} className="relative flex items-stretch shrink-0">
            <Link
              href={blade.href}
              style={activeStyle}
              className={[
                "relative flex items-center px-6 py-2.5 rounded-t-xl rounded-b-sm font-semibold tracking-wide transition-all duration-200 border whitespace-nowrap overflow-hidden",
                active
                  ? "text-white border-[#c8ff66]/70 shadow-[0_0_24px_rgba(118,185,0,0.6)] -translate-y-0.5"
                  : "text-[#d5e2d6] border-white/15 opacity-85 hover:opacity-100 hover:border-[#9ce62b]/45",
              ].join(" ")}
            >
              <span className="pointer-events-none absolute inset-x-1 top-0.5 h-1/2 rounded-t-lg bg-gradient-to-b from-white/30 to-transparent" />
              <span className="relative z-10 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                {blade.label}
              </span>
            </Link>

            <img
              src={bladeEdgeUrl}
              alt=""
              aria-hidden="true"
              className={[
                "pointer-events-none w-auto -ml-2 self-end select-none transition-opacity duration-200",
                active
                  ? "h-12 opacity-100 drop-shadow-[0_2px_10px_rgba(118,185,0,0.55)]"
                  : idx === BLADES.length - 1
                    ? "h-10 opacity-20"
                    : "h-10 opacity-35",
              ].join(" ")}
            />
          </div>
        );
      })}
    </nav>
  );
}
