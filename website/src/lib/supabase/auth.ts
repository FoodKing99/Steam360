import { createClient } from './client';

export type AuthResult = { ok: true; message?: string } | { ok: false; error: string };

// Turns raw Supabase auth errors into messages a player can act on.
export function friendlyAuthError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes('rate limit') || m.includes('security purposes') || m.includes('too many'))
    return 'Too many attempts. Wait a minute and try again.';
  if (m.includes('expired') || m.includes('invalid') && m.includes('token'))
    return 'That code is invalid or has expired. Check the latest email or request a new code.';
  if (m.includes('invalid login credentials')) return 'Email or password is incorrect.';
  if (m.includes('email not confirmed')) return 'Confirm your email first, or sign in with an email code instead.';
  if (m.includes('already registered')) return 'That email already has an account. Sign in instead.';
  if (m.includes('signups not allowed')) return 'New sign-ups are disabled for this project.';
  if (m.includes('invalid') && m.includes('email')) return 'Enter a valid email address.';
  return message;
}

/** Step 1: email a verification code (creates the account on first use). */
export async function sendEmailCode(email: string, username?: string): Promise<AuthResult> {
  const { error } = await createClient().auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser: true,
      ...(username ? { data: { username } } : {}),
    },
  });
  if (error) return { ok: false, error: friendlyAuthError(error.message) };
  return { ok: true, message: `We sent a verification code to ${email}.` };
}

/** Step 2: exchange the code for a session. */
export async function verifyEmailCode(email: string, token: string): Promise<AuthResult> {
  const { error } = await createClient().auth.verifyOtp({ email, token: token.trim(), type: 'email' });
  if (error) return { ok: false, error: friendlyAuthError(error.message) };
  return { ok: true };
}

export async function signInWithPassword(email: string, password: string): Promise<AuthResult> {
  const { error } = await createClient().auth.signInWithPassword({ email, password });
  if (error) return { ok: false, error: friendlyAuthError(error.message) };
  return { ok: true };
}

export async function signUpWithPassword(email: string, password: string, username: string): Promise<AuthResult> {
  const { data, error } = await createClient().auth.signUp({ email, password, options: { data: { username } } });
  if (error) return { ok: false, error: friendlyAuthError(error.message) };
  return {
    ok: true,
    message: data.session
      ? 'Account created and signed in.'
      : 'Account created. Check your email to confirm it, then sign in.',
  };
}