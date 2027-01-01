// Penyimpanan kemajuan di localStorage dan hook untuk membacanya.
// Semua aturan ada di progress.ts; berkas ini hanya membaca, menulis, dan memberi tahu React.
import { useSyncExternalStore } from 'react';
import { getLocalProgress, saveLocalProgress } from '../lib/localProgress.ts';
import { readItem, writeItem } from '../lib/safeStorage.ts';
import { dayKey, emptyState, parseStars, parseState } from './progress.ts';
import type { LearnState } from './progress.ts';

export const LEARN_KEY = 'jumble_learn_v1';
const LEARN_EVENT = 'jumble_learn_updated';
const STARS_EVENT = 'jumble_progress_updated';

export function today(): string {
  return dayKey(new Date());
}

/** Peta bisa terbuka semalaman, jadi harinya diperiksa saat layar dilihat lagi dan tiap menit. */
function subscribeDay(onChange: () => void) {
  const timer = setInterval(onChange, 60_000);
  document.addEventListener('visibilitychange', onChange);
  window.addEventListener('focus', onChange);
  return () => {
    clearInterval(timer);
    document.removeEventListener('visibilitychange', onChange);
    window.removeEventListener('focus', onChange);
  };
}

export function useToday(): string {
  return useSyncExternalStore(subscribeDay, today);
}

// useSyncExternalStore meminta snapshot yang sama selama datanya sama,
// jadi hasil urai disimpan bersama string mentahnya.
let cachedRaw: string | null | undefined;
let cachedState: LearnState = emptyState();

export function readLearnState(): LearnState {
  const raw = readItem(LEARN_KEY);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedState = parseState(raw);
  }
  return cachedState;
}

/** Baca, ubah, tulis. Bila penyimpanan penuh atau diblokir, keadaan baru tetap dikembalikan. */
export function updateLearnState(fn: (s: LearnState) => LearnState): LearnState {
  const current = readLearnState();
  const next = fn(current);
  if (next === current) return current;
  writeItem(LEARN_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent(LEARN_EVENT));
  return next;
}

function subscribe(event: string) {
  return (onChange: () => void) => {
    window.addEventListener(event, onChange);
    window.addEventListener('storage', onChange);
    return () => {
      window.removeEventListener(event, onChange);
      window.removeEventListener('storage', onChange);
    };
  };
}

const subscribeLearn = subscribe(LEARN_EVENT);
const subscribeStars = subscribe(STARS_EVENT);

export function useLearnState(): LearnState {
  return useSyncExternalStore(subscribeLearn, readLearnState);
}

let starsSignature = '';
let starsCache: Record<string, number> = {};

function readUnitStars(): Record<string, number> {
  const stars = parseStars(getLocalProgress());
  const signature = JSON.stringify(stars);
  if (signature !== starsSignature) {
    starsSignature = signature;
    starsCache = stars;
  }
  return starsCache;
}

/** Bintang terbaik per unit, dari catatan yang sudah dipakai aplikasi lama. */
export function useUnitStars(): Record<string, number> {
  return useSyncExternalStore(subscribeStars, readUnitStars);
}

/** Simpan bintang unit. Kalau penyimpanan penuh, bintang baru tidak tersimpan dan yang lama tetap ada. */
export function saveUnitStars(unitId: string, stars: number): void {
  saveLocalProgress(unitId, stars);
}
