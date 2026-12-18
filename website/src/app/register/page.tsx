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
    <div className="panel panel-accent mx-auto max-w-md p-6">
      <h1 className="text-2xl font-light text-white">Create Steam360 Account</h1>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-silver">Username (3-24 chars)</label>
          <input type="text" required minLength={3} maxLength={24} value={username} onChange={(e) => setUsername(e.target.value)} className="field mt-1" />
        </div>
        <div>
          <label className="block text-sm font-medium text-silver">Email</label>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="field mt-1" />
        </div>
        <div>
          <label className="block text-sm font-medium text-silver">Password (min 6 chars)</label>
          <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="field mt-1" />
        </div>
        {error && <p className="text-sm text-red-400">{error}</p>}
        {message && <p className="text-sm text-xgreen-bright">{message}</p>}
        <button type="submit" disabled={loading} className="btn btn-green w-full">{loading ? 'Creating...' : 'Register'}</button>
      </form>
      <p className="mt-4 text-sm text-muted">Already registered? <Link href="/login" className="text-xgreen-bright hover:underline">Sign in</Link></p>
    </div>
  );
}