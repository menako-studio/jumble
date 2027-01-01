// Dari jawaban anak ke umpan balik, dan tempat tiap kata di papan.
// Modul murni. Susunan yang tidak berubah selalu dikembalikan sebagai objek yang sama.
import type { Text, Unit, UnitQuestion } from '../content/schema.ts';
import { wrongWord } from './scene.ts';
import { correctText, isCorrect } from './session.ts';
import type { Session, SessionEvent } from './session.ts';

export type Verdict =
  | { kind: 'pas' }
  | { kind: 'urutan'; first: string }
  | { kind: 'kata'; word: string; note: Text };

/** Indeks keping di meja kata untuk tiap tempat di papan. */
export type Slots = (number | null)[];

export function verdictOf(unit: Unit, q: UnitQuestion, answer: string | string[]): Verdict {
  if (isCorrect(q, answer)) return { kind: 'pas' };
  const word = wrongWord(q, answer);
  // validateCourse menjamin tiap kata salah punya penjelasan.
  return word === null ? { kind: 'urutan', first: q.correctAnswer[0] } : { kind: 'kata', word, note: unit.wordNotes![word] };
}

/** Kalimat benar sampai kata yang sedang dipelajari: "I am", "The dog is". */
export function pairText(unit: Unit, q: UnitQuestion): string {
  const words = correctText(q).split(' ');
  return words.slice(0, words.findIndex((word) => unit.wordNotes && word in unit.wordNotes) + 1).join(' ');
}

/** Kalimat benar untuk papan: sebelum, kata yang digarisbawahi, dan sesudahnya. */
export function boardParts(unit: Unit, q: UnitQuestion): [string, string, string] {
  const pair = pairText(unit, q);
  const at = pair.lastIndexOf(' ') + 1;
  return [pair.slice(0, at), pair.slice(at), `${correctText(q).slice(pair.length).replace(/[.]$/, '')}.`];
}

/** Satu jawaban anak menjadi event sesi. Salah yang boleh dicoba lagi dilanjutkan dulu; yang sudah final diabaikan. */
export function tapEvents(s: Session, correct: boolean): SessionEvent[] {
  if (s.feedback?.final) return [];
  return [...(s.feedback ? [{ type: 'continue' } as const] : []), { type: 'answer', correct }];
}

/** Mengisi tempat kosong paling kiri. */
export function placeTile(slots: Slots, tile: number): Slots {
  const at = slots.indexOf(null);
  return at < 0 || slots.includes(tile) ? slots : slots.map((current, i) => (i === at ? tile : current));
}

export function clearSlot(slots: Slots, index: number): Slots {
  return slots[index] === null ? slots : slots.map((current, i) => (i === index ? null : current));
}

/** Hasil menyeret. `target` null berarti kembali ke meja; tempat yang sudah terisi bertukar dengan asalnya. */
export function moveTile(slots: Slots, tile: number, target: number | null): Slots {
  const from = slots.indexOf(tile);
  if (target === null) return from < 0 ? slots : clearSlot(slots, from);
  if (from === target) return slots;
  return slots.map((current, i) => (i === target ? tile : i === from ? slots[target] : current));
}
