'use client';
import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { error: err } = await createClient().auth.signInWithPassword({ email, password });
    setLoading(false);
    if (err) { setError(err.message); return; }
    router.push('/profile');
    router.refresh();
  }
  return (
    <div className="mx-auto max-w-md rounded-xl border border-[#273327] bg-[#141914] p-6">
      <h1 className="text-2xl font-bold text-white">Sign In to Steam360</h1>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="block text-sm font-medium">Email</label>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full rounded border border-[#273327] bg-[#0b0e0b] px-3 py-2 text-white" />
        </div>
        <div>
          <label className="block text-sm font-medium">Password</label>
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 w-full rounded border border-[#273327] bg-[#0b0e0b] px-3 py-2 text-white" />
        </div>
        {error && <p className="text-sm text-red-400">{error}</p>}
        <button type="submit" disabled={loading} className="w-full rounded bg-[#107c10] py-2.5 text-sm font-bold text-white hover:bg-[#52b043] hover:text-black">{loading ? 'Signing in...' : 'Sign In'}</button>
      </form>
      <p className="mt-4 text-sm text-[#9aa89a]">Need an account? <Link href="/register" className="text-[#52b043] hover:underline">Create one</Link></p>
    </div>
  );
}
