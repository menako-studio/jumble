// Konteks dan kaitnya terpisah dari penyedia, supaya penyedia bisa dimuat ulang cepat saat pengembangan.
import { createContext, useContext } from 'react';

export interface AppUser {
  id: string;
  email?: string;
  name: string;
  avatarUrl?: string;
  isGuest: boolean;
  provider?: string;
}

export interface AuthContextType {
  user: AppUser;
  signInWithGoogle: () => Promise<void>;
  /** Melempar `Error(kode)`, kode dari `AuthFailure`. `needsVerification` benar bila Supabase belum memberi sesi. */
  signUpWithEmail: (email: string, password: string) => Promise<{ needsVerification: boolean }>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  resendVerification: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
