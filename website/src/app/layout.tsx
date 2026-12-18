import type { Metadata } from 'next';
import './globals.css';
import { Navbar } from '@/components/Navbar';
export const metadata: Metadata = {
  title: 'Steam360 - Classic Gamerscore & Achievements for Steam',
  description: 'Independent achievement platform inspired by the classic Xbox 360 dashboard.',
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#0b0e0b] text-[#f2f5f2] antialiased">
        <Navbar />
        <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
