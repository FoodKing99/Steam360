import type { Metadata } from 'next';
import './globals.css'
import './blades-theme.css';
import { BladesNav } from '@/components/BladesNav';

export const metadata: Metadata = {
  title: 'Steam360 - Classic ShaoScore & Achievements for Steam',
  description: 'Independent achievement platform inspired by the classic Xbox 360 dashboard.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans text-[#f2f5f2] antialiased">
        <BladesNav />
        <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
        <footer className="mx-auto max-w-6xl px-4 pb-10 text-xs text-muted">
          Steam360 is an independent fan project and is not affiliated with Valve or Microsoft.
        </footer>
      </body>
    </html>
  );
}

