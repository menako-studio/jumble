// Dari jawaban anak ke umpan balik, dan tempat tiap kata di papan.
// Modul murni. Susunan yang tidak berubah selalu dikembalikan sebagai objek yang sama.
import type { Text, Unit, UnitQuestion } from '../content/schema.ts';
import { ended, wordsOf, wrongWord } from './scene.ts';
import { correctText, isCorrect } from './session.ts';
import type { Session, SessionEvent } from './session.ts';

export type Verdict =
  | { kind: 'pas' }
  | { kind: 'urutan'; first: string }
  | { kind: 'gambar'; sentence: string }
  | { kind: 'kata'; word: string; note: Text };

/** Indeks keping di meja kata untuk tiap tempat di papan. */
export type Slots = (number | null)[];

/** Soal ulangan membawa penjelasan unit asalnya: kata yang sama bisa punya alasan lain di unit ini. */
const notesFor = (unit: Unit, q: UnitQuestion) => q.wordNotes ?? unit.wordNotes;

export function verdictOf(unit: Unit, q: UnitQuestion, answer: string | string[]): Verdict {
  if (isCorrect(q, answer)) return { kind: 'pas' };
  if (q.type === 'pick_scene') return { kind: 'gambar', sentence: String(answer) };
  const word = wrongWord(q, answer);
  // validateCourse menjamin tiap kata salah punya penjelasan.
  return word === null ? { kind: 'urutan', first: q.correctAnswer[0] } : { kind: 'kata', word, note: notesFor(unit, q)![word] };
}

/** Umpan balik yang ditampilkan. `reason` memakai alasan dari soal, jadi hanya untuk kata yang salah. */
export function feedbackKind(q: UnitQuestion, verdict: Verdict, final: boolean) {
  if (verdict.kind === 'pas') return 'right';
  if (verdict.kind === 'gambar') return final ? 'pictureShown' : 'pictureSays';
  if (verdict.kind === 'urutan') return final ? 'orderShown' : 'order';
  if (final) return 'reason';
  if (q.type === 'jumble') return 'swap';
  // Dengan dua pilihan, sisanya sudah pasti benar: alasannya lebih berguna daripada pemakaian kata yang salah.
  return q.options?.length === 2 ? 'reason' : 'note';
}

/** Kalimat benar sampai kata yang sedang dipelajari: "I am", "The dog is". */
export function pairText(unit: Unit, q: UnitQuestion): string {
  // Di soal isian, yang dipelajari adalah kata yang diisi.
  if (q.type === 'fill_in_blank') return q.prompt.slice(0, q.prompt.indexOf('_____')) + q.correctAnswer;
  const words = wordsOf(correctText(q));
  const notes = notesFor(unit, q);
  return words.slice(0, words.findIndex((word) => notes && word in notes) + 1).join(' ');
}

/** Kalimat benar untuk papan: sebelum, kata yang digarisbawahi, dan sesudahnya. */
export function boardParts(unit: Unit, q: UnitQuestion): [string, string, string] {
  const pair = pairText(unit, q);
  const at = pair.lastIndexOf(' ') + 1;
  return [pair.slice(0, at), pair.slice(at), ended(correctText(q)).slice(pair.length)];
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

/** Hasil menyeret. `target` null berarti kembali ke meja. Kata yang tergeser juga kembali ke meja, supaya papan tidak diperiksa di tengah perbaikan. */
export function moveTile(slots: Slots, tile: number, target: number | null): Slots {
  const from = slots.indexOf(tile);
  if (target === null) return from < 0 ? slots : clearSlot(slots, from);
  if (from === target) return slots;
  return slots.map((current, i) => (i === target ? tile : i === from ? null : current));
}
