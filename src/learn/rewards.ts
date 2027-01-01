// Kampung: satu benda pilihan untuk tiap unit yang selesai.
// Modul murni. Benda tidak pernah hilang dan tidak bergantung pada nilai kuis.
import type { Unit } from '../content/schema.ts';
import { STAGES, unitStatus } from './progress.ts';
import type { LearnState } from './progress.ts';

function canChoose(s: LearnState, unitId: string): boolean {
  return s.stages[unitId] === STAGES.length && s.kampung?.[unitId] === undefined;
}

/** Unit pertama yang sudah selesai tetapi bendanya belum dipilih. */
export function owedReward(s: LearnState, units: Record<string, Unit>, order: string[]): string | null {
  return order.find((id) => canChoose(s, id) && units[id]?.rewards?.length) ?? null;
}

/** Pilihan pertama tetap. Pilihan yang tidak berlaku mengembalikan keadaan yang sama. */
export function chooseReward(s: LearnState, unit: Unit, item: string): LearnState {
  if (!canChoose(s, unit.id) || !unit.rewards?.some((reward) => reward.item === item)) return s;
  return { ...s, kampung: { ...s.kampung, [unit.id]: item } };
}

/** `pilih`: selesai, tetapi bendanya belum dipilih. */
export type LandState = 'terkunci' | 'terbuka' | 'selesai' | 'pilih';

export function landState(s: LearnState, order: string[], unit: Unit): LandState {
  const status = unitStatus(s, order, unit.id);
  if (status === 'locked') return 'terkunci';
  if (status === 'active') return 'terbuka';
  return canChoose(s, unit.id) && unit.rewards?.length ? 'pilih' : 'selesai';
}
