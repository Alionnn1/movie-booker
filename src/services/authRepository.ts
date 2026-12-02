import { User } from '../models/types';
import { supabase } from './supabase';

export interface RegisterData {
  name: string;
  email: string;
  phone: string;
  password: string;
}

export class AuthError extends Error {}

function friendlyMessage(raw: string): string {
  const text = raw.toLowerCase();
  if (text.includes('invalid login credentials')) return 'Wrong email or password.';
  if (text.includes('already registered') || text.includes('already been registered'))
    return 'An account with this email already exists.';
  if (text.includes('email not confirmed')) return 'Please confirm your email before signing in.';
  if (text.includes('password should be')) return 'Password must be at least 6 characters.';
  if (text.includes('rate limit')) return 'Too many attempts. Please wait a minute and try again.';
  if (text.includes('email address') && text.includes('invalid'))
    return 'This email address is not accepted. Try another one.';
  if (text.includes('signups not allowed')) return 'New accounts are turned off in Supabase.';
  if (text.includes('network') || text.includes('fetch'))
    return 'No internet connection. Check your connection and try again.';
  return `Something went wrong: ${raw}`;
}

async function run<T>(task: () => Promise<T>): Promise<T> {
  try {
    return await task();
  } catch (e) {
    if (e instanceof AuthError) throw e;
    throw new AuthError(friendlyMessage(e instanceof Error ? e.message : String(e)));
  }
}

async function loadProfile(id: string, email: string, meta: Record<string, unknown>): Promise<User> {
  const { data } = await supabase.from('profiles').select('name, phone').eq('id', id).maybeSingle();
  return {
    id,
    email,
    name: data?.name || String(meta.name ?? ''),
    phone: data?.phone || String(meta.phone ?? ''),
  };
}

export function signIn(email: string, password: string): Promise<User> {
  return run(async () => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (error) throw new AuthError(friendlyMessage(error.message));
    const u = data.user;
    return loadProfile(u.id, u.email ?? '', u.user_metadata ?? {});
  });
}

export function register(input: RegisterData): Promise<User> {
  return run(async () => {
    const { data, error } = await supabase.auth.signUp({
      email: input.email.trim().toLowerCase(),
      password: input.password,
      options: { data: { name: input.name.trim(), phone: input.phone.replace(/\s/g, '') } },
    });
    if (error) throw new AuthError(friendlyMessage(error.message));
    if (!data.session || !data.user) {
      throw new AuthError('Account created. Please confirm your email, then sign in.');
    }
    const u = data.user;
    return loadProfile(u.id, u.email ?? '', u.user_metadata ?? {});
  });
}

export function signOut(): Promise<void> {
  return run(async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw new AuthError(friendlyMessage(error.message));
  });
}

export async function currentUser(): Promise<User | null> {
  try {
    const { data } = await supabase.auth.getSession();
    const u = data.session?.user;
    if (!u) return null;
    return await loadProfile(u.id, u.email ?? '', u.user_metadata ?? {});
  } catch {
    return null;
  }
}

export function onSignedOut(callback: () => void): () => void {
  const { data } = supabase.auth.onAuthStateChange((event) => {
    if (event === 'SIGNED_OUT') callback();
  });
  return () => data.subscription.unsubscribe();
}

export function updateProfile(id: string, name: string, phone: string): Promise<void> {
  return run(async () => {
    const { error } = await supabase.from('profiles').update({ name, phone }).eq('id', id);
    if (error) throw new AuthError(friendlyMessage(error.message));
    await supabase.auth.updateUser({ data: { name, phone } });
  });
}
