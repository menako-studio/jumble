/**
 * AuthContext.tsx — Authentication & User Profile Context
 *
 * Supports Google OAuth via Supabase with automatic fallback to persistent Guest mode.
 * Kemajuan lokal yang belum tersimpan dikirim ke Supabase sesudah masuk.
 */

import React, { useState, useEffect, type ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { assertSignedOut, authFailure } from '../lib/authForm';
import { IS_DEMO, syncPendingProgress } from '../lib/localProgress.ts';
import { readItem, writeItem } from '../lib/safeStorage.ts';
import { AuthContext, type AppUser } from './useAuth.ts';

const GUEST_ID_KEY = 'jumble_guest_uid';

function getOrCreateGuestUser(): AppUser {
  let guestId = readItem(GUEST_ID_KEY);
  if (!guestId) {
    guestId = 'guest_' + Math.random().toString(36).substring(2, 11);
    writeItem(GUEST_ID_KEY, guestId);
  }
  // Tamu tidak punya nama. Layar menuliskannya dalam bahasa yang dipakai.
  return { id: guestId, name: '', isGuest: true };
}

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AppUser>(getOrCreateGuestUser);
  // Auto-migrate local progress to Supabase after successful login
  const migrateGuestProgress = async (authenticatedUserId: string) => {
    if (IS_DEMO || !authenticatedUserId) return;
    // Catatan yang ditolak server tetap `synced: false` dan dicoba lagi lain kali.
    try {
      await syncPendingProgress(authenticatedUserId);
    } catch (err) {
      console.warn('Could not migrate progress to cloud:', err);
    }
  };

  useEffect(() => {
    if (IS_DEMO) return;

    // Check existing Supabase auth session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        const u = session.user;
        const meta = u.user_metadata || {};
        const appUser: AppUser = {
          id: u.id,
          email: u.email,
          name: meta.full_name || meta.name || u.email?.split('@')[0] || 'Learner',
          avatarUrl: meta.avatar_url || meta.picture,
          isGuest: false,
          provider: u.app_metadata?.provider || 'google',
        };
        setUser(appUser);
        migrateGuestProgress(u.id);
      } else {
        setUser(getOrCreateGuestUser());
      }
    });

    // Listen to auth state transitions
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        const u = session.user;
        const meta = u.user_metadata || {};
        const appUser: AppUser = {
          id: u.id,
          email: u.email,
          name: meta.full_name || meta.name || u.email?.split('@')[0] || 'Learner',
          avatarUrl: meta.avatar_url || meta.picture,
          isGuest: false,
          provider: u.app_metadata?.provider || 'google',
        };
        setUser(appUser);
        migrateGuestProgress(u.id);
      } else {
        setUser(getOrCreateGuestUser());
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const signInWithGoogle = async () => {
    if (IS_DEMO) {
      // Demo simulated Google login for testing without Supabase credentials
      const demoUser: AppUser = {
        id: 'google_demo_' + Math.random().toString(36).substring(2, 8),
        name: 'Demo Google Learner',
        email: 'learner@gmail.com',
        avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=jumble-learner',
        isGuest: false,
        provider: 'google',
      };
      setUser(demoUser);
      return;
    }

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/lessons`,
        },
      });
      if (error) throw error;
    } catch (err) {
      console.error('Google Sign-In Error:', err);
      alert(`Could not complete Google Sign-In: ${err instanceof Error ? err.message : String(err)}`);
    }
  };

  const demoEmailUser = (email: string): AppUser => ({
    id: 'email_demo_' + Math.random().toString(36).substring(2, 8),
    name: email.split('@')[0],
    email,
    isGuest: false,
    provider: 'email',
  });

  const signUpWithEmail = async (rawEmail: string, password: string) => {
    const email = rawEmail.trim();
    if (IS_DEMO) {
      // Email berakhiran ".verify" menirukan proyek dengan "Confirm email" menyala.
      if (email.endsWith('.verify')) return { needsVerification: true };
      setUser(demoEmailUser(email));
      return { needsVerification: false };
    }
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${window.location.origin}/lessons` },
      });
      if (error) throw error;
      // Dengan "Confirm email" menyala, email yang sudah terdaftar tidak memberi galat: penggunanya palsu dan tanpa identitas.
      if (data.user?.identities?.length === 0) throw new Error('exists');
      return { needsVerification: !data.session };
    } catch (err) {
      throw new Error(authFailure(err), { cause: err });
    }
  };

  const signInWithEmail = async (rawEmail: string, password: string) => {
    const email = rawEmail.trim();
    if (IS_DEMO) {
      setUser(demoEmailUser(email));
      return;
    }
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
    } catch (err) {
      throw new Error(authFailure(err), { cause: err });
    }
  };

  const resendVerification = async (rawEmail: string) => {
    if (IS_DEMO) return;
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: rawEmail.trim(),
        options: { emailRedirectTo: `${window.location.origin}/lessons` },
      });
      if (error) throw error;
    } catch (err) {
      throw new Error(authFailure(err), { cause: err });
    }
  };

  const signOut = async () => {
    // Gagal melempar, dan penggunanya tetap masuk.
    if (!IS_DEMO) assertSignedOut(await supabase.auth.signOut());
    const guest = getOrCreateGuestUser();
    setUser(guest);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        signInWithGoogle,
        signUpWithEmail,
        signInWithEmail,
        resendVerification,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
