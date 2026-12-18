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
      const {
        data: { user },
      } = await sb.auth.getUser();
      if (!user) {
        setSignedOut(true);
        setLoading(false);
        return;
      }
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

  if (loading) return <p className="text-sm text-muted">Loading profile...</p>;

  if (signedOut || !profile) {
    return (
      <div className="panel panel-accent max-w-xl p-6">
        <h1 className="text-xl font-semibold text-white">You are not signed in</h1>
        <p className="mt-1 text-sm text-muted">Sign in to see your ShaoScore and unlocked achievements.</p>
        <div className="mt-4 flex gap-3">
          <Link href="/dashboard" className="btn btn-green">
            Sign In
          </Link>
          <Link href="/register" className="btn btn-silver">
            Register
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="blade-title">Player Profile</h1>
      <div className="panel panel-accent space-y-6 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="orb !h-14 !w-14 !text-base" aria-hidden="true">
              {profile.username.slice(0, 2).toUpperCase()}
            </span>
            <div>
              <h2 className="text-3xl font-light text-white">{profile.username}</h2>
              <p className="text-xs text-muted">
                Joined {new Date(profile.created_at).toLocaleDateString()} |{' '}
                {profile.is_public ? 'Public' : 'Private'}
              </p>
            </div>
          </div>
          <div className="panel px-5 py-3 text-right">
            <div className="text-2xl font-bold text-xgreen-bright">{profile.gamerscore}SS</div>
            <div className="text-xs text-muted">Verified ShaoScore</div>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/leaderboard" className="btn btn-silver">
            View Leaderboard
          </Link>
          <button type="button" onClick={handleSignOut} className="btn btn-silver">
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}