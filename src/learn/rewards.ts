// Kampung: satu benda pilihan untuk tiap unit yang selesai, dan satu kalimat sehari untuk dinding warung.
// Modul murni. Benda dan gambar tidak pernah hilang dan tidak bergantung pada nilai kuis.
import type { LearnScreenData, Scene, Unit, UnitQuestion } from '../content/schema.ts';
import { STAGES, touchDay, unitStatus } from './progress.ts';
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

export interface DailyItem {
  id: string;
  unitId: string;
  question: UnitQuestion;
  scene: Scene;
}

/** Contoh Materi sebagai soal susun kata. Kepingnya urut abjad, jadi letaknya tidak membocorkan jawaban. */
function exampleQuestion(id: string, { concept, example, meaning, scene, check }: LearnScreenData): UnitQuestion {
  // Lima tempat selebar "yesterday" tidak muat di layar kecil. Kemarin-nya sudah ada di gambar dan artinya.
  const words = example.words.filter((word, i) => word !== 'yesterday' || i < example.words.length - 1);
  const tiles = [...words].sort((a, b) => a.localeCompare(b, 'en'));
  if (tiles.join(' ') === words.join(' ')) tiles.reverse();
  return {
    id,
    type: 'jumble',
    concepts: [concept],
    prompt: 'Put the words in order.',
    prompt_id: meaning?.id,
    correctAnswer: words,
    jumbledOptions: tiles,
    explanation: check.explanation,
    scene,
  };
}

/** Semua kalimat bergambar yang bisa disusun dari unit yang sudah selesai. */
export function dailyPool(s: LearnState, units: Record<string, Unit>, order: string[]): DailyItem[] {
  return order
    .filter((id) => units[id] && unitStatus(s, order, id) === 'done')
    .flatMap((unitId) => {
      const { learn, practice, quiz } = units[unitId];
      const questions = [
        ...learn.map((screen, i) => exampleQuestion(`${unitId}-m${i + 1}`, screen)),
        ...[...practice, ...quiz].filter((q) => q.type === 'jumble'),
      ];
      return questions.flatMap((question) =>
        question.scene ? [{ id: question.id, unitId, question, scene: question.scene }] : [],
      );
    });
}

const unseen = (s: LearnState, pool: DailyItem[]) => pool.find((item) => !s.warung?.done.includes(item.id));

/** Kalimat yang menunggu hari ini: yang belum pernah disusun, lalu yang paling lama. `null`: hari ini sudah, atau belum mulai. */
export function dailyItem(s: LearnState, units: Record<string, Unit>, order: string[], today: string): DailyItem | null {
  if (s.warung && today <= s.warung.day) return null;
  const pool = dailyPool(s, units, order);
  return unseen(s, pool) ?? pasted(s, pool)[0] ?? null;
}

/** Kalimat yang gambarnya ada di dinding warung, dari yang paling lama. Yang sudah tidak ada di konten dilewati. */
export function pasted(s: LearnState, pool: DailyItem[]): DailyItem[] {
  return (s.warung?.done ?? []).flatMap((id) => pool.find((item) => item.id === id) ?? []);
}

/** Menempelkan gambar kalimatnya dan menghitung hari ini sebagai hari belajar. Paling banyak sekali sehari. */
export function completeDaily(s: LearnState, id: string, today: string): LearnState {
  if (s.warung && today <= s.warung.day) return s;
  const done = (s.warung?.done ?? []).filter((other) => other !== id);
  return touchDay({ ...s, warung: { day: today, done: [...done, id] } }, today);
}

/** Apakah besok ada kalimat yang belum pernah disusun. */
export function newTomorrow(s: LearnState, units: Record<string, Unit>, order: string[]): boolean {
  return unseen(s, dailyPool(s, units, order)) !== undefined;
}
