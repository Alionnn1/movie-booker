import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { User } from '../models/types';
import * as authRepository from '../services/authRepository';
import { isEmail, isPhone, minLength } from '../utils/validation';

type AuthResult = { ok: true } | { ok: false; error: string };

export interface RegisterInput {
  name: string;
  email: string;
  phone: string;
  password: string;
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  register: (input: RegisterInput) => Promise<AuthResult>;
  signOut: () => Promise<void>;
  updateProfile: (name: string, phone: string) => Promise<AuthResult>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function toResult(e: unknown): AuthResult {
  return { ok: false, error: e instanceof Error ? e.message : 'Something went wrong. Please try again.' };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    authRepository.currentUser().then((u) => {
      if (active) {
        setUser(u);
        setLoading(false);
      }
    });
    const unsubscribe = authRepository.onSignedOut(() => setUser(null));
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    if (!isEmail(email)) return { ok: false, error: 'Enter a valid email address.' };
    if (!minLength(password, 6)) return { ok: false, error: 'Password must be at least 6 characters.' };
    try {
      setUser(await authRepository.signIn(email, password));
      return { ok: true };
    } catch (e) {
      return toResult(e);
    }
  }, []);

  const register = useCallback(async (input: RegisterInput): Promise<AuthResult> => {
    if (input.name.trim().length < 2) return { ok: false, error: 'Enter your full name.' };
    if (!isEmail(input.email)) return { ok: false, error: 'Enter a valid email address.' };
    if (!isPhone(input.phone)) return { ok: false, error: 'Enter a valid phone number.' };
    if (!minLength(input.password, 6)) return { ok: false, error: 'Password must be at least 6 characters.' };
    try {
      setUser(await authRepository.register(input));
      return { ok: true };
    } catch (e) {
      return toResult(e);
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      await authRepository.signOut();
    } finally {
      setUser(null);
    }
  }, []);

  const updateProfile = useCallback(
    async (name: string, phone: string): Promise<AuthResult> => {
      if (!user) return { ok: false, error: 'Please sign in again.' };
      if (name.trim().length < 2) return { ok: false, error: 'Enter your full name.' };
      if (!isPhone(phone)) return { ok: false, error: 'Enter a valid phone number.' };
      const cleanName = name.trim();
      const cleanPhone = phone.replace(/\s/g, '');
      try {
        await authRepository.updateProfile(user.id, cleanName, cleanPhone);
        setUser({ ...user, name: cleanName, phone: cleanPhone });
        return { ok: true };
      } catch (e) {
        return toResult(e);
      }
    },
    [user],
  );

  const value = useMemo(
    () => ({ user, loading, signIn, register, signOut, updateProfile }),
    [user, loading, signIn, register, signOut, updateProfile],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
