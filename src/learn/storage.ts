// Penyimpanan kemajuan di localStorage dan hook untuk membacanya.
// Semua aturan ada di progress.ts; berkas ini hanya membaca, menulis, dan memberi tahu React.
import { useSyncExternalStore } from 'react';
import { getLocalProgress } from '../hooks/useSupabase';
import { dayKey, emptyState, parseState } from './progress.ts';
import type { LearnState } from './progress.ts';

export const LEARN_KEY = 'jumble_learn_v1';
const LEARN_EVENT = 'jumble_learn_updated';
const STARS_EVENT = 'jumble_progress_updated';

export function today(): string {
  return dayKey(new Date());
}

function readRaw(): string | null {
  try {
    return localStorage.getItem(LEARN_KEY);
  } catch {
    return null;
  }
}

// useSyncExternalStore meminta snapshot yang sama selama datanya sama,
// jadi hasil urai disimpan bersama string mentahnya.
let cachedRaw: string | null | undefined;
let cachedState: LearnState = emptyState();

export function readLearnState(): LearnState {
  const raw = readRaw();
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
  try {
    localStorage.setItem(LEARN_KEY, JSON.stringify(next));
  } catch {
    // Mode privat atau kuota habis: sesi tetap jalan, hanya tidak tersimpan.
  }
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
  const stars: Record<string, number> = {};
  for (const [id, record] of Object.entries(getLocalProgress())) {
    if (typeof record?.stars_earned === 'number') stars[id] = record.stars_earned;
  }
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
