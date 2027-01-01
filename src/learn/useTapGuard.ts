import { useEffect, useState } from 'react';
import { TAP_GUARD_MS } from './config.ts';

/**
 * `false` selama `ms` setelah `key` berubah.
 * Dipakai supaya ketukan ganda pada satu tombol tidak ikut menekan tombol layar berikutnya.
 */
export function useTapGuard(key: string | number, ms: number = TAP_GUARD_MS): boolean {
  const [readyKey, setReadyKey] = useState<string | number | null>(null);

  useEffect(() => {
    const id = window.setTimeout(() => setReadyKey(key), ms);
    return () => window.clearTimeout(id);
  }, [key, ms]);

  return readyKey === key;
}
