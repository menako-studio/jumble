// Bintang per pelajaran di perangkat, dan pengirimannya ke Supabase.
// Dipisah dari useSupabase.ts supaya data pelajaran lama tidak ikut terunduh.
import { readItem, writeItem } from './safeStorage.ts';
import { supabase } from './supabase.ts';

export const IS_DEMO = !import.meta.env?.VITE_SUPABASE_URL || !import.meta.env?.VITE_SUPABASE_ANON_KEY;

const LOCAL_PROGRESS_KEY = 'jumble_completed_lessons';

export interface LocalLessonRecord {
  lesson_id: string;
  stars_earned: number;
  synced: boolean;
  completed_at: string;
}

/**
 * Helper to fetch local progress stored in LocalStorage
 */
export function getLocalProgress(): Record<string, LocalLessonRecord> {
  try {
    const data: unknown = JSON.parse(readItem(LOCAL_PROGRESS_KEY) ?? '{}');
    if (typeof data !== 'object' || data === null || Array.isArray(data)) return {};
    return Object.fromEntries(Object.entries(data).filter(([, record]) => record !== null));
  } catch {
    return {};
  }
}

/**
 * Save progress locally in LocalStorage
 */
export function saveLocalProgress(lessonId: string, starsEarned: number, synced = false): Record<string, LocalLessonRecord> {
  const current = getLocalProgress();
  const existingStars = current[lessonId]?.stars_earned || 0;
  const bestStars = Math.max(existingStars, starsEarned);

  current[lessonId] = {
    lesson_id: lessonId,
    stars_earned: bestStars,
    synced,
    completed_at: new Date().toISOString(),
  };

  writeItem(LOCAL_PROGRESS_KEY, JSON.stringify(current));
  window.dispatchEvent(new CustomEvent('jumble_progress_updated'));
  return current;
}

/**
 * Flush pending offline progress to Supabase when online
 */
export async function syncPendingProgress(userId: string): Promise<void> {
  if (IS_DEMO || !userId) return;

  const current = getLocalProgress();
  const unsyncedList = Object.values(current).filter((item) => !item.synced);

  if (unsyncedList.length === 0) return;

  for (const item of unsyncedList) {
    try {
      const { error } = await supabase.from('user_progress').upsert(
        {
          user_id: userId,
          lesson_id: item.lesson_id,
          stars_earned: item.stars_earned,
        },
        { onConflict: 'user_id,lesson_id' }
      );

      // Bintang bisa naik selama pengiriman. Yang baru itu belum terkirim, jadi jangan ditandai.
      if (!error && getLocalProgress()[item.lesson_id]?.stars_earned === item.stars_earned) {
        saveLocalProgress(item.lesson_id, item.stars_earned, true);
      }
    } catch {
      // Ignore network failures gracefully; will retry on next sync pass
    }
  }
}
