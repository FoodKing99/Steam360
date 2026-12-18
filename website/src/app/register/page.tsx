'use client';
import { useState, FormEvent } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
export default function RegisterPage() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    const { error: err } = await createClient().auth.signUp({ email, password, options: { data: { username } } });
    setLoading(false);
    if (err) { setError(err.message); return; }
    setMessage('Account created. Check your email if confirmation is enabled, or sign in.');
  }
  return (
    <div className="mx-auto max-w-md rounded-xl border border-[#273327] bg-[#141914] p-6">
      <h1 className="text-2xl font-bold text-white">Create Steam360 Account</h1>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="block text-sm font-medium">Username (3-24 chars)</label>
          <input type="text" required minLength={3} maxLength={24} value={username} onChange={(e) => setUsername(e.target.value)} className="mt-1 w-full rounded border border-[#273327] bg-[#0b0e0b] px-3 py-2 text-white" />
        </div>
        <div>
          <label className="block text-sm font-medium">Email</label>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full rounded border border-[#273327] bg-[#0b0e0b] px-3 py-2 text-white" />
        </div>
        <div>
          <label className="block text-sm font-medium">Password (min 6 chars)</label>
          <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 w-full rounded border border-[#273327] bg-[#0b0e0b] px-3 py-2 text-white" />
        </div>
        {error && <p className="text-sm text-red-400">{error}</p>}
        {message && <p className="text-sm text-[#52b043]">{message}</p>}
        <button type="submit" disabled={loading} className="w-full rounded bg-[#107c10] py-2.5 text-sm font-bold text-white hover:bg-[#52b043] hover:text-black">{loading ? 'Creating...' : 'Register'}</button>
      </form>
      <p className="mt-4 text-sm text-[#9aa89a]">Already registered? <Link href="/login" className="text-[#52b043] hover:underline">Sign in</Link></p>
    </div>
  );
}
