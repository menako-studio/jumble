// Bentuk konten kursus dan aturan yang menjaganya.
// Modul murni: tanpa React, tanpa import.meta, tanpa localStorage, supaya bisa diuji dengan `node --test`.
import type { Question } from '../types/index.ts';

export type Lang = 'id' | 'en';

/** Teks dua bahasa. `id` wajib; `en` boleh kosong dan jatuh ke `id`. */
export type Text = { id: string; en?: string };

export interface CourseUnitRef {
  id: string;
  title: Text;
  topic: string;
}

export interface CourseTense {
  id: string;
  label: Text;
  gloss: Text;
  units: CourseUnitRef[];
}

export interface Course {
  tenses: CourseTense[];
}

export interface LearnScreenData {
  concept: string;
  /** Judul layar, paling banyak 8 kata. */
  rule: Text;
  example: { words: string[]; highlight: number[] };
  /** Arti contoh, paling banyak 12 kata. */
  meaning?: Text;
  image?: string;
  /** Satu soal "Coba" tepat setelah layar ini: tanpa nilai, hanya menguji konsep layar ini. */
  check: UnitQuestion;
}

export type UnitQuestion = Question & { concepts: string[]; hint?: Text };

export interface Unit {
  id: string;
  tense: string;
  /** Satu kalimat di kartu pembuka unit: apa yang dipelajari hari ini. */
  intro: Text;
  learn: LearnScreenData[];
  practice: UnitQuestion[];
  quiz: UnitQuestion[];
  /** Benda yang bisa dipilih sesudah unit selesai, masing-masing dengan kalimat asalnya. */
  rewards?: { item: string; sentence: string }[];
}

const RULE_MAX_WORDS = 8;
const MEANING_MAX_WORDS = 12;
const BLANK = '_____';

/** Semua id unit menurut urutan kursus: tense demi tense, unit demi unit. */
export function unitOrder(course: Course): string[] {
  return course.tenses.flatMap((tense) => tense.units.map((u) => u.id));
}

export function pick(text: Text | undefined, lang: Lang): string {
  if (!text) return '';
  return (lang === 'en' ? text.en : text.id) || text.id;
}

/** Aturan unit menurut urutan materi, untuk rangkuman sebelum kuis. Tanpa baris kosong atau kembar. */
export function unitRules(unit: Unit, lang: Lang): string[] {
  const rules = unit.learn.map((screen) => pick(screen.rule, lang).trim()).filter(Boolean);
  return [...new Set(rules)];
}

function wordCount(s: string): number {
  return s.trim().split(/\s+/).filter(Boolean).length;
}

function tooLong(text: Text | undefined, max: number): boolean {
  if (!text) return false;
  return [text.id, text.en].some((s) => typeof s === 'string' && wordCount(s) > max);
}

/** Apakah `bank` memuat semua kata `needed`, dengan menghitung kata ganda. */
function containsAll(bank: string[], needed: string[]): boolean {
  const left = new Map<string, number>();
  for (const w of bank) left.set(w, (left.get(w) ?? 0) + 1);
  for (const w of needed) {
    const n = left.get(w) ?? 0;
    if (n === 0) return false;
    left.set(w, n - 1);
  }
  return true;
}

function questionShapeErrors(q: UnitQuestion): string[] {
  const errs: string[] = [];
  if (q.type === 'fill_in_blank' && !q.prompt.includes(BLANK)) {
    errs.push(`question "${q.id}": fill_in_blank prompt needs a ${BLANK} blank`);
  }
  if (q.type === 'fill_in_blank' || q.type === 'multiple_choice') {
    const options = q.options ?? [];
    if (options.length < 2 || options.length > 4) {
      errs.push(`question "${q.id}": needs 2 to 4 options, has ${options.length}`);
    } else if (typeof q.correctAnswer !== 'string' || !options.includes(q.correctAnswer)) {
      errs.push(`question "${q.id}": options do not contain correctAnswer`);
    }
  }
  if (q.type === 'jumble') {
    if (!Array.isArray(q.correctAnswer) || q.correctAnswer.length === 0) {
      errs.push(`question "${q.id}": jumble correctAnswer must be a list of words`);
    } else if (!containsAll(q.jumbledOptions ?? [], q.correctAnswer)) {
      errs.push(`question "${q.id}": jumbledOptions is missing words of the answer`);
    }
  }
  if (q.type === 'spot_the_mistake') {
    const words = q.sentence_words ?? [];
    if (typeof q.correctAnswer !== 'string' || !words.includes(q.correctAnswer)) {
      errs.push(`question "${q.id}": spot_the_mistake correctAnswer must be one of sentence_words`);
    }
    if (typeof q.correction !== 'string' || q.correction.trim() === '') {
      errs.push(`question "${q.id}": spot_the_mistake needs a correction to show as the right answer`);
    }
  }
  return errs;
}

/**
 * Memeriksa kursus dan isi unitnya. Mengembalikan daftar galat, kosong bila sah.
 * Unit yang terdaftar di `course` tetapi belum punya isi berarti "segera" dan dilewati.
 */
export function validateCourse(course: Course, units: Record<string, Unit>): string[] {
  const errs: string[] = [];
  const tenseOf = new Map<string, string>();

  for (const tense of course.tenses) {
    for (const ref of tense.units) {
      if (tenseOf.has(ref.id)) errs.push(`${ref.id}: duplicate unit id in course`);
      else tenseOf.set(ref.id, tense.id);
    }
  }

  for (const key of Object.keys(units)) {
    if (!tenseOf.has(key)) errs.push(`${key}: unit is not listed in course`);
  }

  const taught = new Set<string>();
  const practised = new Set<string>();
  const questionIds = new Set<string>();

  for (const unitId of tenseOf.keys()) {
    const unit = units[unitId];
    if (!unit) continue;
    const fail = (message: string) => errs.push(`${unitId}: ${message}`);

    if (unit.id !== unitId) fail(`unit id "${unit.id}" does not match its key`);
    if (unit.tense !== tenseOf.get(unitId)) {
      fail(`tense "${unit.tense}" does not match course tense "${tenseOf.get(unitId)}"`);
    }
    if (!unit.intro || unit.intro.id.trim() === '') fail('needs an intro sentence');
    if (unit.learn.length === 0) fail('needs at least one learn screen');
    if (unit.practice.length === 0) fail('needs at least one practice question');
    if (unit.quiz.length === 0) fail('needs at least one quiz question');

    unit.learn.forEach((screen, i) => {
      if (tooLong(screen.rule, RULE_MAX_WORDS)) {
        fail(`learn ${i + 1}: rule is longer than ${RULE_MAX_WORDS} words`);
      }
      if (tooLong(screen.meaning, MEANING_MAX_WORDS)) {
        fail(`learn ${i + 1}: meaning is longer than ${MEANING_MAX_WORDS} words`);
      }
      const inRange = (n: number) => Number.isInteger(n) && n >= 0 && n < screen.example.words.length;
      if (!screen.example.highlight.every(inRange)) {
        fail(`learn ${i + 1}: highlight points outside the example words`);
      }
      taught.add(screen.concept);

      const check = screen.check;
      if (!check) {
        fail(`learn ${i + 1}: needs a check question`);
        return;
      }
      if (check.type !== 'multiple_choice' && check.type !== 'fill_in_blank') {
        fail(`learn ${i + 1}: check must be multiple_choice or fill_in_blank`);
      }
      if (check.concepts.length !== 1 || check.concepts[0] !== screen.concept) {
        fail(`learn ${i + 1}: check must test only this screen's concept "${screen.concept}"`);
      }
      if (questionIds.has(check.id)) fail(`duplicate question id "${check.id}"`);
      questionIds.add(check.id);
      for (const message of questionShapeErrors(check)) fail(message);
    });

    for (const q of unit.practice) practised.add(q.type);

    for (const q of [...unit.practice, ...unit.quiz]) {
      if (questionIds.has(q.id)) fail(`duplicate question id "${q.id}"`);
      questionIds.add(q.id);
      if (q.concepts.length === 0) fail(`question "${q.id}": needs at least one concept`);
      for (const concept of q.concepts) {
        if (!taught.has(concept)) {
          fail(`question "${q.id}": concept "${concept}" has not been taught yet`);
        }
      }
      for (const message of questionShapeErrors(q)) fail(message);
    }

    for (const q of unit.quiz) {
      if (!practised.has(q.type)) {
        fail(`question "${q.id}": type ${q.type} never appears in practice before this quiz`);
      }
    }
  }

  return errs;
}
