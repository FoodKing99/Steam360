import type { Metadata } from 'next';
import './globals.css';
import './blades-theme.css';
import { BladesNav } from '@/components/BladesNav';

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '/Steam360';

export const metadata: Metadata = {
  title: 'Steam360 - Classic ShaoScore & Achievements for Steam',
  description: 'Independent achievement platform inspired by the classic Xbox 360 dashboard.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="relative min-h-screen font-sans text-[#f2f5f2] antialiased">
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 overflow-hidden opacity-35"
        >
          <img
            src={`${BASE_PATH}/blades/dark/wing_big.svg`}
            alt=""
            className="absolute -left-24 top-16 h-[75vh] w-auto select-none object-contain mix-blend-screen"
          />
          <img
            src={`${BASE_PATH}/blades/dark/wing_big_rt.svg`}
            alt=""
            className="absolute -right-24 top-20 h-[75vh] w-auto select-none object-contain mix-blend-screen"
          />
        </div>
        <BladesNav />
        <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
        <footer className="mx-auto max-w-6xl px-4 pb-10 text-xs text-muted">
          Steam360 is an independent fan project and is not affiliated with Valve or Microsoft.
        </footer>
      </body>
    </html>
  );
}
