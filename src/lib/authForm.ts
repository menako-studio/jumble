// Aturan formulir akun: validasi kolom dan pemetaan galat Supabase ke kode yang punya teks.
// Modul murni: tanpa React dan tanpa Supabase, supaya bisa diuji dengan `node --test`.

export type FieldError = 'required' | 'invalid' | 'short';
export const MIN_PASSWORD = 8;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateCredentials(email: string, password: string): { email?: FieldError; password?: FieldError } {
  const errors: { email?: FieldError; password?: FieldError } = {};
  const e = email.trim();
  if (!e) errors.email = 'required';
  else if (!EMAIL.test(e)) errors.email = 'invalid';
  if (!password) errors.password = 'required';
  else if (password.length < MIN_PASSWORD) errors.password = 'short';
  return errors;
}

export type AuthFailure = 'exists' | 'wrong' | 'unconfirmed' | 'rate' | 'weak' | 'network' | 'unknown';

const byCode: Record<string, AuthFailure> = {
  user_already_exists: 'exists',
  invalid_credentials: 'wrong',
  email_not_confirmed: 'unconfirmed',
  over_request_rate_limit: 'rate',
  over_email_send_rate_limit: 'rate',
  weak_password: 'weak',
};

const known = new Set<string>(['exists', 'wrong', 'unconfirmed', 'rate', 'weak', 'network']);

/** Galat apa pun dari Supabase atau jaringan menjadi satu kode. Galat yang sudah berupa kode (`new Error('exists')`) lewat apa adanya. */
export function authFailure(err: unknown): AuthFailure {
  if (typeof err !== 'object' || err === null) return 'unknown';
  const { code, status, message } = err as { code?: unknown; status?: unknown; message?: unknown };
  if (typeof code === 'string' && code in byCode) return byCode[code];
  if (status === 429) return 'rate';
  if (typeof message === 'string' && known.has(message)) return message as AuthFailure;
  if (err instanceof TypeError || (typeof message === 'string' && /failed to fetch|network/i.test(message))) return 'network';
  return 'unknown';
}

/** `signOut` Supabase tidak melempar. Kalau galatnya diabaikan, layar berkata sudah keluar padahal sesinya masih tersimpan. */
export function assertSignedOut({ error }: { error: unknown }): void {
  if (error) throw new Error(authFailure(error), { cause: error });
}
