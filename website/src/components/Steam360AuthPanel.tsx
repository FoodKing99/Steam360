'use client';

import { useEffect, useState, type FormEvent } from 'react';
import type { User } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/client';

type AuthMode = 'signin' | 'signup';

type ProfileRow = {
  id: string;
  username?: string | null;
  gamerscore?: number | null;
};

export default function Steam360AuthPanel() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [loading, setLoading] = useState(true);

  // Sign-in / Sign-up state
  const [mode, setMode] = useState<AuthMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pendingSignupEmail, setPendingSignupEmail] = useState<string | null>(null);
  const [signupCode, setSignupCode] = useState('');

  // Email-change state (only for signed-in users)
  const [newEmail, setNewEmail] = useState('');
  const [pendingChangeEmail, setPendingChangeEmail] = useState<string | null>(null);
  const [changeCode, setChangeCode] = useState('');

  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function loadUserAndProfile() {
    const sb = createClient();
    const {
      data: { user: currentUser },
    } = await sb.auth.getUser();
    setUser(currentUser ?? null);

    if (currentUser) {
      const { data } = await sb
        .from('profiles')
        .select('id, username, gamerscore')
        .eq('id', currentUser.id)
        .maybeSingle();
      setProfile((data as ProfileRow | null) ?? null);
    } else {
      setProfile(null);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadUserAndProfile();

    const sb = createClient();
    const {
      data: { subscription },
    } = sb.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        void loadUserAndProfile();
      } else {
        setProfile(null);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  function clearNotices() {
    setMessage(null);
    setErrorMsg(null);
  }

  // 1. Returning login: email + password (no verification code needed)
  async function handleSignIn(e: FormEvent) {
    e.preventDefault();
    clearNotices();
    setBusy(true);

    const sb = createClient();
    const { error } = await sb.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    setBusy(false);
    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setPassword('');
    setMessage('Signed in to Steam360.');
    await loadUserAndProfile();
  }

  // 2a. First-time account creation: triggers {{ .Token }} verification email
  async function handleSignUp(e: FormEvent) {
    e.preventDefault();
    clearNotices();
    setBusy(true);

    const targetEmail = email.trim();
    const sb = createClient();
    const { data, error } = await sb.auth.signUp({
      email: targetEmail,
      password,
    });

    setBusy(false);
    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setPassword('');

    // If email confirmation is active, Supabase returns a user without an active session
    if (!data.session) {
      setPendingSignupEmail(targetEmail);
      setSignupCode('');
      setMessage(`Account created. Enter the verification code sent to ${targetEmail}.`);
    } else {
      setMessage('Account created and signed in.');
      await loadUserAndProfile();
    }
  }

  // 2b. Verify sign-up code with type: 'email'
  async function handleVerifySignupCode(e: FormEvent) {
    e.preventDefault();
    if (!pendingSignupEmail) return;
    clearNotices();
    setBusy(true);

    const sb = createClient();
    const { error } = await sb.auth.verifyOtp({
      email: pendingSignupEmail,
      token: signupCode.trim(),
      type: 'email',
    });

    setBusy(false);
    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setPendingSignupEmail(null);
    setSignupCode('');
    setMessage('Email verified! Welcome to Steam360.');
    await loadUserAndProfile();
  }

  // 3a. Change email: sends verification code to the new email address
  async function handleRequestEmailChange(e: FormEvent) {
    e.preventDefault();
    clearNotices();
    setBusy(true);

    const cleanedEmail = newEmail.trim();
    const sb = createClient();
    const { error } = await sb.auth.updateUser({
      email: cleanedEmail,
    });

    setBusy(false);
    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setPendingChangeEmail(cleanedEmail);
    setChangeCode('');
    setMessage(
      `Verification code sent to ${cleanedEmail}. Enter it below to finish changing your email.`
    );
  }

  // 3b. Verify email-change code with type: 'email_change'
  async function handleVerifyEmailChange(e: FormEvent) {
    e.preventDefault();
    if (!pendingChangeEmail) return;
    clearNotices();
    setBusy(true);

    const sb = createClient();
    const { error } = await sb.auth.verifyOtp({
      email: pendingChangeEmail,
      token: changeCode.trim(),
      type: 'email_change',
    });

    setBusy(false);
    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setPendingChangeEmail(null);
    setChangeCode('');
    setNewEmail('');
    setMessage('Email address updated and verified.');
    await loadUserAndProfile();
  }

  async function handleSignOut() {
    clearNotices();
    const sb = createClient();
    await sb.auth.signOut();
    setPendingChangeEmail(null);
    setMessage('Signed out.');
  }

  if (loading) {
    return <p className="text-sm text-[#9aa89a]">Checking Steam360 session...</p>;
  }

  return (
    <div className="space-y-4 rounded-xl border border-[#273327] bg-[#141914] p-6">
      {message && (
        <div className="rounded-lg border border-[#52b043]/50 bg-[#107c10]/20 px-4 py-2.5 text-sm text-white">
          {message}
        </div>
      )}
      {errorMsg && (
        <div className="rounded-lg border border-red-500/50 bg-red-950/40 px-4 py-2.5 text-sm text-red-200">
          {errorMsg}
        </div>
      )}

      {user ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#273327] pb-4">
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#52b043] uppercase">
                Signed In
              </p>
              <h2 className="text-xl font-bold text-white">
                {profile?.username || user.email}
              </h2>
              <p className="text-xs text-[#9aa89a]">Email: {user.email}</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-xs text-[#9aa89a]">ShaoScore</p>
                <p className="text-2xl font-black text-[#52b043]">
                  {profile?.gamerscore ?? 0}SS
                </p>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="rounded-lg border border-[#273327] bg-[#0f130f] px-3 py-2 text-xs font-semibold text-white transition hover:border-[#52b043]"
              >
                Sign Out
              </button>
            </div>
          </div>

          {/* Email Change + Verification Code Flow */}
          {!pendingChangeEmail ? (
            <form onSubmit={handleRequestEmailChange} className="space-y-3">
              <h3 className="text-sm font-bold text-white">Change Email (Requires Code)</h3>
              <div className="flex flex-wrap gap-2">
                <input
                  type="email"
                  required
                  placeholder="new-email@example.com"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="min-w-[220px] flex-1 rounded-lg border border-[#273327] bg-[#0f130f] px-3 py-2 text-sm text-white"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="rounded-lg bg-[#107c10] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#52b043] hover:text-[#0f130f] disabled:opacity-50"
                >
                  {busy ? 'Sending...' : 'Send Code'}
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleVerifyEmailChange} className="space-y-3">
              <h3 className="text-sm font-bold text-white">
                Verify New Email ({pendingChangeEmail})
              </h3>
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  required
                  placeholder="Enter verification code"
                  value={changeCode}
                  onChange={(e) => setChangeCode(e.target.value)}
                  className="min-w-[180px] flex-1 rounded-lg border border-[#273327] bg-[#0f130f] px-3 py-2 font-mono text-sm text-white"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="rounded-lg bg-[#107c10] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#52b043] hover:text-[#0f130f] disabled:opacity-50"
                >
                  {busy ? 'Verifying...' : 'Confirm Email'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPendingChangeEmail(null);
                    setChangeCode('');
                  }}
                  className="rounded-lg border border-[#273327] bg-[#0f130f] px-3 py-2 text-xs text-[#9aa89a] hover:text-white"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      ) : pendingSignupEmail ? (
        // Sign-up verification code step (only on new account creation)
        <form onSubmit={handleVerifySignupCode} className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-white">Verify Your New Account</h2>
            <p className="text-sm text-[#9aa89a]">
              Enter the verification code sent to{' '}
              <span className="font-mono text-white">{pendingSignupEmail}</span>.
            </p>
          </div>
          <input
            type="text"
            required
            placeholder="Enter verification code"
            value={signupCode}
            onChange={(e) => setSignupCode(e.target.value)}
            className="w-full rounded-lg border border-[#273327] bg-[#0f130f] px-3 py-2 font-mono text-sm text-white"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={busy}
              className="rounded-lg bg-[#107c10] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#52b043] hover:text-[#0f130f] disabled:opacity-50"
            >
              {busy ? 'Verifying...' : 'Verify & Finish Sign Up'}
            </button>
            <button
              type="button"
              onClick={() => {
                setPendingSignupEmail(null);
                setSignupCode('');
              }}
              className="rounded-lg border border-[#273327] bg-[#0f130f] px-3 py-2 text-xs text-[#9aa89a] hover:text-white"
            >
              Back
            </button>
          </div>
        </form>
      ) : (
        // Returning Sign-In (password only, no code) or New Account Sign-Up (sends code)
        <div className="space-y-4">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                clearNotices();
                setMode('signin');
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                mode === 'signin'
                  ? 'bg-[#107c10] text-white'
                  : 'border border-[#273327] bg-[#0f130f] text-[#9aa89a] hover:text-white'
              }`}
            >
              Sign In (Password)
            </button>
            <button
              type="button"
              onClick={() => {
                clearNotices();
                setMode('signup');
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                mode === 'signup'
                  ? 'bg-[#107c10] text-white'
                  : 'border border-[#273327] bg-[#0f130f] text-[#9aa89a] hover:text-white'
              }`}
            >
              Create Account (Email Code)
            </button>
          </div>

          <form
            onSubmit={mode === 'signin' ? handleSignIn : handleSignUp}
            className="space-y-3"
          >
            <div>
              <label className="mb-1 block text-xs text-[#9aa89a]">Email</label>
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-[#273327] bg-[#0f130f] px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#9aa89a]">Password</label>
              <input
                type="password"
                required
                minLength={6}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-[#273327] bg-[#0f130f] px-3 py-2 text-sm text-white"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="rounded-lg bg-[#107c10] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#52b043] hover:text-[#0f130f] disabled:opacity-50"
            >
              {busy
                ? mode === 'signin'
                  ? 'Signing In...'
                  : 'Creating Account...'
                : mode === 'signin'
                ? 'Sign In'
                : 'Sign Up & Send Code'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}