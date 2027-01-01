/** Akun hanya ditawarkan kalau layanannya tersambung. Saat pengembangan selalu tampil supaya layarnya bisa dikerjakan. */
export function accountsAvailable({ configured, dev }: { configured: boolean; dev: boolean }): boolean {
  return configured || dev;
}

// `?.` karena `import.meta.env` tidak ada di luar Vite, misalnya di `node --test`.
export const ACCOUNTS_ON = accountsAvailable({
  configured: !!import.meta.env?.VITE_SUPABASE_URL && !!import.meta.env?.VITE_SUPABASE_ANON_KEY,
  dev: !!import.meta.env?.DEV,
});
