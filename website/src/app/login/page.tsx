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
    router.push('/dashboard');
    router.refresh();
  }
  return (
    <div className="panel panel-accent mx-auto max-w-md p-6">
      <h1 className="text-2xl font-light text-white">Sign In to Steam360</h1>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-silver">Email</label>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="field mt-1" />
        </div>
        <div>
          <label className="block text-sm font-medium text-silver">Password</label>
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="field mt-1" />
        </div>
        {error && <p className="text-sm text-red-400">{error}</p>}
        <button type="submit" disabled={loading} className="btn btn-green w-full">{loading ? 'Signing in...' : 'Sign In'}</button>
      </form>
      <p className="mt-4 text-sm text-muted">Need an account? <Link href="/register" className="text-xgreen-bright hover:underline">Create one</Link></p>
    </div>
  );
}