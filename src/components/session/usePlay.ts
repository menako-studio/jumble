import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import type { SceneMoment } from '../../learn/scene.ts';

const STEP_MS = 900;
/** Perkenalannya dibaca dulu, baru adegannya dimainkan. */
const MEET_MS = 1600;

/** Adegan dimainkan sekali: pemain dipanggil, lalu kalimatnya kejadian. */
export function usePlay(hold: boolean, meet: boolean): SceneMoment {
  const reduced = useReducedMotion();
  const [moment, setMoment] = useState<SceneMoment>('tunggu');
  useEffect(() => {
    const first = meet ? MEET_MS : STEP_MS;
    const timers = [
      ...(hold ? [] : [window.setTimeout(() => setMoment('terpanggil'), first)]),
      window.setTimeout(() => setMoment('benar'), hold ? first : first + STEP_MS),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [hold, meet]);
  return reduced ? 'benar' : moment;
}
