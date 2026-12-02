import { useEffect, useState } from 'react';
import { TAP_GUARD_MS } from './config.ts';

/**
 * `false` selama TAP_GUARD_MS setelah `key` berubah.
 * Dipakai supaya ketukan ganda pada satu tombol tidak ikut menekan tombol layar berikutnya.
 */
export function useTapGuard(key: string | number): boolean {
  const [readyKey, setReadyKey] = useState<string | number | null>(null);

  useEffect(() => {
    const id = window.setTimeout(() => setReadyKey(key), TAP_GUARD_MS);
    return () => window.clearTimeout(id);
  }, [key]);

  return readyKey === key;
}
