import { useEffect, useRef, useState } from 'react';
import { AUTO_ADVANCE_MS } from '../../learn/config.ts';

/**
 * Lanjut sendiri sesudah adegan selesai bergerak (`moveMs`) ditambah waktu untuk melihatnya.
 * `hold` menahan layar ini sampai anak menekan "Lanjut". Aplikasi yang ditinggal dianggap menahan juga.
 */
export function useAutoNext(active: boolean, key: string, moveMs: number, next: () => void) {
  const [heldKey, setHeldKey] = useState<string | null>(null);
  const held = heldKey === key;
  const latest = useRef(next);
  useEffect(() => {
    latest.current = next;
  });

  useEffect(() => {
    if (!active || held) return;
    const onVisibility = () => {
      if (document.hidden) setHeldKey(key);
    };
    const timer = window.setTimeout(() => latest.current(), moveMs + AUTO_ADVANCE_MS);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [active, held, key, moveMs]);

  return { held, hold: () => setHeldKey(key) };
}
