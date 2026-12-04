// Aturan kemajuan belajar: tahap yang terbuka, streak, target harian.
// Modul murni: semua fungsi menerima keadaan dan mengembalikan keadaan baru.

export type Stage = 'learn' | 'practice' | 'quiz';
export const STAGES: readonly Stage[] = ['learn', 'practice', 'quiz'];

export type NodeStatus = 'done' | 'active' | 'locked';

export interface LearnState {
  v: 1;
  /** unitId → jumlah tahap selesai, 0..3 */
  stages: Record<string, number>;
  xp: number;
  /** `lastDay` adalah hari lokal 'YYYY-MM-DD' */
  streak: { current: number; best: number; lastDay: string | null };
  daily: { day: string | null; count: number };
  /** Target harian pilihan pengguna, dalam unit. Kosong berarti 1. */
  goalUnits?: GoalUnits;
}

export type GoalUnits = 1 | 2 | 3;
export const GOAL_CHOICES: readonly GoalUnits[] = [1, 2, 3];

function isGoal(v: unknown): v is GoalUnits {
  return GOAL_CHOICES.includes(v as GoalUnits);
}

const DAY = /^\d{4}-\d{2}-\d{2}$/;

export function emptyState(): LearnState {
  return {
    v: 1,
    stages: {},
    xp: 0,
    streak: { current: 0, best: 0, lastDay: null },
    daily: { day: null, count: 0 },
  };
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function isCount(v: unknown): v is number {
  return typeof v === 'number' && Number.isInteger(v) && v >= 0;
}

function isDayOrNull(v: unknown): v is string | null {
  return v === null || (typeof v === 'string' && DAY.test(v));
}

/** Membaca keadaan tersimpan. Apa pun yang tidak sah menghasilkan keadaan kosong. */
export function parseState(raw: string | null): LearnState {
  if (!raw) return emptyState();
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return emptyState();
  }
  if (!isRecord(data) || data.v !== 1) return emptyState();
  const { stages, xp, streak, daily, goalUnits } = data;
  if (!isRecord(stages) || !isRecord(streak) || !isRecord(daily)) return emptyState();
  if (!Object.values(stages).every((n) => isCount(n) && n <= STAGES.length)) return emptyState();
  if (!isCount(xp)) return emptyState();
  if (!isCount(streak.current) || !isCount(streak.best) || !isDayOrNull(streak.lastDay)) {
    return emptyState();
  }
  if (!isCount(daily.count) || !isDayOrNull(daily.day)) return emptyState();
  return {
    v: 1,
    stages: stages as Record<string, number>,
    xp,
    streak: { current: streak.current, best: streak.best, lastDay: streak.lastDay },
    daily: { day: daily.day, count: daily.count },
    ...(isGoal(goalUnits) ? { goalUnits } : {}),
  };
}

/** Menyimpan target harian. Nilai di luar pilihan diabaikan. */
export function setGoalUnits(s: LearnState, n: number): LearnState {
  if (!isGoal(n) || s.goalUnits === n) return s;
  return { ...s, goalUnits: n };
}

/** Target harian dalam tahap: satu unit berarti tiga tahap. */
export function dailyGoal(s: LearnState): number {
  return (s.goalUnits ?? 1) * STAGES.length;
}

export function dayKey(d: Date): string {
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

function dayBefore(day: string): string {
  const [y, m, d] = day.split('-').map(Number);
  return dayKey(new Date(y, m - 1, d - 1));
}

function stagesDone(s: LearnState, unitId: string): number {
  return Math.min(s.stages[unitId] ?? 0, STAGES.length);
}

function isUnlocked(s: LearnState, order: string[], unitId: string): boolean {
  const i = order.indexOf(unitId);
  if (i < 0) return false;
  return i === 0 || stagesDone(s, order[i - 1]) === STAGES.length;
}

/** Titik yang harus dikerjakan berikutnya, atau `null` bila semua unit tuntas. */
export function activeNode(s: LearnState, order: string[]): { unitId: string; stage: Stage } | null {
  for (const unitId of order) {
    const done = stagesDone(s, unitId);
    if (done < STAGES.length) {
      return isUnlocked(s, order, unitId) ? { unitId, stage: STAGES[done] } : null;
    }
  }
  return null;
}

export function unitStatus(s: LearnState, order: string[], unitId: string): NodeStatus {
  if (!isUnlocked(s, order, unitId)) return 'locked';
  return stagesDone(s, unitId) === STAGES.length ? 'done' : 'active';
}

export function nodeStatus(s: LearnState, order: string[], unitId: string, stage: Stage): NodeStatus {
  if (!isUnlocked(s, order, unitId)) return 'locked';
  const i = STAGES.indexOf(stage);
  const done = stagesDone(s, unitId);
  if (i < done) return 'done';
  return i === done ? 'active' : 'locked';
}

/**
 * Tahap yang boleh dibuka untuk sebuah unit. `null` berarti tidak boleh masuk:
 * unit tidak dikenal, masih terkunci, atau tahap yang diminta belum terbuka.
 */
export function resolveEntry(
  s: LearnState,
  order: string[],
  unitId: string,
  requested: Stage | null,
): Stage | null {
  if (!isUnlocked(s, order, unitId)) return null;
  const done = stagesDone(s, unitId);
  if (requested === null) return done === STAGES.length ? 'learn' : STAGES[done];
  const i = STAGES.indexOf(requested);
  if (i < 0 || i > done) return null;
  return requested;
}

function nextStreak(streak: LearnState['streak'], today: string): LearnState['streak'] {
  const { current, best, lastDay } = streak;
  // Hari yang sama, atau jam perangkat mundur: jangan ubah apa pun.
  if (lastDay !== null && today <= lastDay) return streak;
  const next = lastDay === dayBefore(today) ? current + 1 : 1;
  return { current: next, best: Math.max(best, next), lastDay: today };
}

/** Mencatat satu tahap selesai. Tidak mengubah apa pun bila tahap itu belum boleh dibuka. */
export function completeStage(
  s: LearnState,
  order: string[],
  unitId: string,
  stage: Stage,
  today: string,
): LearnState {
  if (resolveEntry(s, order, unitId, stage) === null) return s;
  const done = Math.max(stagesDone(s, unitId), STAGES.indexOf(stage) + 1);
  return {
    ...s,
    stages: { ...s.stages, [unitId]: done },
    streak: nextStreak(s.streak, today),
    daily: { day: today, count: s.daily.day === today ? s.daily.count + 1 : 1 },
  };
}

export function addXp(s: LearnState, amount: number): LearnState {
  if (!Number.isFinite(amount) || amount <= 0) return s;
  return { ...s, xp: s.xp + Math.round(amount) };
}

/** Streak yang masih hidup hari ini. Putus bila kemarin dan hari ini sama-sama kosong. */
export function currentStreak(s: LearnState, today: string): number {
  const { current, lastDay } = s.streak;
  if (lastDay === null) return 0;
  return lastDay >= dayBefore(today) ? current : 0;
}

export function dailyCount(s: LearnState, today: string): number {
  return s.daily.day === today ? s.daily.count : 0;
}

/** Benar bila belum ada tahap yang selesai pada hari `today`. Dipakai untuk toast sekali sehari. */
export function isFirstStageToday(before: LearnState, today: string): boolean {
  return dailyCount(before, today) === 0;
}

/** `playable` membatasi hitungan ke unit yang punya isi, supaya catatan lama unit yang sudah dicabut tidak ikut. */
export function tenseProgress(
  s: LearnState,
  unitIds: string[],
  playable: readonly string[] = unitIds,
): { done: number; total: number } {
  const done = unitIds.filter((id) => playable.includes(id) && stagesDone(s, id) === STAGES.length).length;
  return { done, total: unitIds.length };
}

export function hasStarted(s: LearnState): boolean {
  return Object.values(s.stages).some((n) => n > 0);
}

/** Bintang per unit dari catatan aplikasi lama. Nilai yang bentuknya salah dilewati, tidak membuat peta macet. */
export function parseStars(value: unknown): Record<string, number> {
  const stars: Record<string, number> = {};
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return stars;
  for (const [id, record] of Object.entries(value)) {
    const earned = (record as { stars_earned?: unknown } | null)?.stars_earned;
    if (typeof earned === 'number' && Number.isInteger(earned) && earned >= 1 && earned <= 3) stars[id] = earned;
  }
  return stars;
}
