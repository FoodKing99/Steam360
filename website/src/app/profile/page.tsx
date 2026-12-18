'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import type { Profile } from '@/lib/types';
export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [signedOut, setSignedOut] = useState(false);
  useEffect(() => {
    (async () => {
      const sb = createClient();
      const { data: { user } } = await sb.auth.getUser();
      if (!user) { setSignedOut(true); setLoading(false); return; }
      const { data } = await sb.from('profiles').select('*').eq('id', user.id).single();
      setProfile(data);
      setLoading(false);
    })();
  }, []);
  async function handleSignOut() {
    await createClient().auth.signOut();
    setProfile(null);
    setSignedOut(true);
  }
  if (loading) return <p className="text-sm text-[#9aa89a]">Loading profile...</p>;
  if (signedOut || !profile) {
    return (
      <div className="rounded-xl border border-[#273327] bg-[#141914] p-6">
        <h1 className="text-xl font-bold text-white">You are not signed in</h1>
        <div className="mt-4 flex gap-3">
          <Link href="/login" className="rounded bg-[#107c10] px-4 py-2 text-sm font-bold text-white">Sign In</Link>
          <Link href="/register" className="rounded border border-[#273327] px-4 py-2 text-sm text-white">Register</Link>
        </div>
      </div>
    );
  }
  return (
    <div className="space-y-6 rounded-xl border border-[#273327] bg-[#141914] p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#52b043] uppercase">Player Profile</p>
          <h1 className="text-3xl font-extrabold text-white">{profile.username}</h1>
          <p className="text-xs text-[#9aa89a]">Joined {new Date(profile.created_at).toLocaleDateString()} | {profile.is_public ? 'Public' : 'Private'}</p>
        </div>
        <div className="rounded-lg border border-[#52b043]/50 bg-[#0b0e0b] px-5 py-3 text-right">
          <div className="text-2xl font-black text-[#52b043]">{profile.gamerscore}G</div>
          <div className="text-xs text-[#9aa89a]">Verified Gamerscore</div>
        </div>
      </div>
      <button onClick={handleSignOut} className="rounded border border-[#273327] bg-[#1c241c] px-4 py-2 text-sm text-white hover:border-red-400">Sign Out</button>
    </div>
  );
}
