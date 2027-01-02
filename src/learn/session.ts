// Jalannya satu sesi: materi, latihan, jeda, kuis, selesai.
// Modul murni. Komponen hanya mengirim event dan menggambar langkah saat ini.
import { checkAnswer, shuffle } from '../lib/evaluator.ts';
import { calculateStars } from '../lib/starCalculator.ts';
import type { Unit, UnitQuestion } from '../content/schema.ts';
import { XP } from './config.ts';
import { STAGES } from './progress.ts';
import type { Stage } from './progress.ts';

export type Step =
  | { kind: 'intro' }
  | { kind: 'learn'; i: number }
  | { kind: 'try'; i: number }
  | { kind: 'practice'; i: number }
  | { kind: 'quizIntro' }
  | { kind: 'quiz'; i: number; retry: boolean }
  | { kind: 'done' };

/** `final: false` hanya untuk salah pertama di latihan: soal yang sama dicoba sekali lagi. */
export interface Feedback {
  correct: boolean;
  final: boolean;
}

export interface Session {
  unit: Unit;
  start: Stage;
  replay: boolean;
  /** `unit`: dari `start` sampai kuis. `stage`: hanya bagian `start`, untuk mengulang. */
  scope: 'unit' | 'stage';
  steps: Step[];
  pos: number;
  attempt: 0 | 1;
  feedback: Feedback | null;
  firstTryCorrect: number;
  retryCorrect: number;
  firstTryMistakes: number;
  /** Jawaban benar berturut-turut di kuis. */
  run: number;
}

export type SessionEvent =
  | { type: 'next' }
  | { type: 'answer'; correct: boolean }
  | { type: 'continue' };

export function createSession(
  unit: Unit,
  start: Stage,
  replay: boolean,
  scope: Session['scope'] = 'unit',
): Session {
  const from = STAGES.indexOf(start);
  const has = (stage: Stage) => (scope === 'stage' ? stage === start : STAGES.indexOf(stage) >= from);
  const steps: Step[] = [];
  if (has('learn')) {
    // Pembuka unit, lalu tiap aturan langsung disusul satu "Coba".
    steps.push({ kind: 'intro' });
    unit.learn.forEach((_, i) => steps.push({ kind: 'learn', i }, { kind: 'try', i }));
  }
  if (has('practice')) unit.practice.forEach((_, i) => steps.push({ kind: 'practice', i }));
  if (has('quiz')) {
    steps.push({ kind: 'quizIntro' });
    unit.quiz.forEach((_, i) => steps.push({ kind: 'quiz', i, retry: false }));
  }
  steps.push({ kind: 'done' });

  return {
    unit,
    start,
    replay,
    scope,
    steps,
    pos: 0,
    attempt: 0,
    feedback: null,
    firstTryCorrect: 0,
    retryCorrect: 0,
    firstTryMistakes: 0,
    run: 0,
  };
}

export function currentStep(s: Session): Step {
  return s.steps[s.pos];
}

function advance(s: Session): Session {
  return { ...s, pos: s.pos + 1, attempt: 0, feedback: null };
}

/** Menambah satu soal ulangan di akhir kuis, tepat sebelum layar selesai. */
export function withRetry(steps: Step[], i: number): Step[] {
  return [...steps.slice(0, -1), { kind: 'quiz', i, retry: true }, { kind: 'done' }];
}

function answer(s: Session, step: Step, correct: boolean): Session {
  // Coba: tanpa nilai, diulang sampai benar.
  if (step.kind === 'try') return { ...s, feedback: { correct, final: correct } };
  if (step.kind === 'practice') {
    return { ...s, feedback: { correct, final: correct || s.attempt === 1 } };
  }
  if (step.kind !== 'quiz') return s;

  const feedback: Feedback = { correct, final: true };
  if (step.retry) {
    return correct
      ? { ...s, feedback, retryCorrect: s.retryCorrect + 1, run: s.run + 1 }
      : { ...s, feedback, run: 0 };
  }
  if (correct) {
    return { ...s, feedback, firstTryCorrect: s.firstTryCorrect + 1, run: s.run + 1 };
  }
  // Salah di putaran pertama: soal yang sama diulang sekali di akhir kuis.
  return { ...s, steps: withRetry(s.steps, step.i), feedback, firstTryMistakes: s.firstTryMistakes + 1, run: 0 };
}

/** Event yang tidak berlaku untuk langkah saat ini mengembalikan objek yang sama. */
export function sessionReducer(s: Session, e: SessionEvent): Session {
  const step = currentStep(s);
  switch (e.type) {
    case 'next':
      return step.kind === 'intro' || step.kind === 'learn' || step.kind === 'quizIntro' ? advance(s) : s;
    case 'answer':
      return s.feedback === null ? answer(s, step, e.correct) : s;
    case 'continue':
      if (s.feedback === null) return s;
      return s.feedback.final ? advance(s) : { ...s, attempt: 1, feedback: null };
  }
}

/** Umpan balik yang sedang tampil dianggap sudah diterima, seperti menekan "Lanjut". */
export function settle(s: Session): Session {
  return sessionReducer(s, { type: 'continue' });
}

function phasesOf(steps: Step[]): Set<Stage> {
  return new Set(steps.filter((step) => step.kind !== 'done').map(stepPhase));
}

/** Tahap di sesi ini yang seluruh langkahnya sudah dilewati. */
export function completedStages(s: Session): Stage[] {
  const all = phasesOf(s.steps);
  const remaining = phasesOf(s.steps.slice(s.pos));
  return STAGES.filter((stage) => all.has(stage) && !remaining.has(stage));
}

/** Tahap yang perlu dicatat sekarang, tanpa menunggu "Lanjut". `saved` adalah yang sudah dicatat. */
export function stagesToSave(s: Session, saved: Stage[]): Stage[] {
  return completedStages(settle(s)).filter((stage) => !saved.includes(stage));
}

/** Tahap yang memiliki sebuah langkah. Pembuka dan Coba bagian dari Materi; jeda dan layar selesai bagian dari Kuis. */
export function stepPhase(step: Step): Stage {
  if (step.kind === 'intro' || step.kind === 'learn' || step.kind === 'try') return 'learn';
  return step.kind === 'practice' ? 'practice' : 'quiz';
}

/** Wajah layar sebuah langkah. Coba adalah soal, jadi tampil seperti latihan walau disimpan sebagai Materi. */
export function stepFace(step: Step): Stage {
  return step.kind === 'try' ? 'practice' : stepPhase(step);
}

/** Soal pada langkah ini, atau `null` untuk langkah yang hanya dibaca. */
export function stepQuestion(unit: Unit, step: Step): UnitQuestion | null {
  if (step.kind === 'try') return unit.learn[step.i]?.check ?? null;
  if (step.kind === 'practice') return unit.practice[step.i] ?? null;
  if (step.kind === 'quiz') return unit.quiz[step.i] ?? null;
  return null;
}

/** Urutan tampil pilihan untuk tiap soal pilihan di unit, supaya letak jawaban benar tidak bisa ditebak. */
export function choiceOrders(
  unit: Unit,
  mix: (options: string[]) => string[] = shuffle,
): Record<string, string[]> {
  const orders: Record<string, string[]> = {};
  for (const q of [...unit.learn.map((screen) => screen.check), ...unit.practice, ...unit.quiz]) {
    if (q.options) orders[q.id] = mix(q.options);
  }
  return orders;
}

/** Soal kuis yang sudah tuntas. Soal yang salah di putaran pertama baru dihitung lewat ulangannya. */
export function quizProgress(s: Session): { done: number; total: number } {
  const retried = new Set<number>();
  for (const step of s.steps) if (step.kind === 'quiz' && step.retry) retried.add(step.i);
  const settled = s.feedback?.final ? s.pos + 1 : s.pos;
  let done = 0;
  for (const step of s.steps.slice(0, settled)) {
    if (step.kind === 'quiz' && (step.retry || !retried.has(step.i))) done += 1;
  }
  return { done, total: s.unit.quiz.length };
}

export function sessionProgress(s: Session): { done: number; total: number } {
  const { learn, practice, quiz } = s.unit;
  // Tiap layar materi dihitung dua: membaca dan mencoba.
  const size: Record<Stage, number> = { learn: learn.length * 2, practice: practice.length, quiz: quiz.length };
  const sum = (stages: readonly Stage[]) => stages.reduce((n, stage) => n + size[stage], 0);
  const only = s.scope === 'stage';
  const total = sum(only ? [s.start] : STAGES);
  let done = only ? 0 : sum(STAGES.slice(0, STAGES.indexOf(s.start)));

  const retried = new Set<number>();
  for (const step of s.steps) if (step.kind === 'quiz' && step.retry) retried.add(step.i);

  // Langkah saat ini ikut dihitung begitu jawabannya sudah final, supaya bar maju saat umpan balik tampil.
  const settled = s.feedback?.final ? s.pos + 1 : s.pos;
  for (const step of s.steps.slice(0, settled)) {
    if (step.kind === 'learn' || step.kind === 'try' || step.kind === 'practice') done += 1;
    // Soal kuis yang salah di putaran pertama baru tuntas lewat langkah ulangnya.
    else if (step.kind === 'quiz' && (step.retry || !retried.has(step.i))) done += 1;
  }
  return { done, total };
}

/** Langkah di bagian yang sedang dijalani, untuk ruas di bar atas. */
export function stageProgress(s: Session): { done: number; total: number } {
  const phase = stepPhase(currentStep(s));
  const counted = (step: Step) =>
    (step.kind === 'learn' || step.kind === 'try' || step.kind === 'practice' || step.kind === 'quiz') &&
    stepPhase(step) === phase;
  const settled = s.feedback?.final ? s.pos + 1 : s.pos;
  return { done: s.steps.slice(0, settled).filter(counted).length, total: s.steps.filter(counted).length };
}

/** Jumlah varian ucapan saat jawaban benar. */
export const PRAISE_COUNT = 3;

/** Varian ucapan untuk jawaban benar saat ini; berganti dari satu soal ke soal berikutnya. */
export function praiseIndex(s: Session): number {
  return (s.firstTryCorrect + s.retryCorrect + s.pos) % PRAISE_COUNT;
}

/** Hitungan berjalan; nilai akhirnya ada saat langkah `done`. */
export function sessionXp(s: Session): number {
  const finished = currentStep(s).kind === 'done';
  if (s.replay) return finished ? XP.replayBonus : 0;
  const earned = s.firstTryCorrect * XP.firstTry + s.retryCorrect * XP.retry;
  return finished ? earned + XP.unitBonus : earned;
}

/** Nilai untuk layar Selesai. `null` bila sesinya tidak memuat kuis. `low` berarti kurang dari separuh. */
export function firstTryScore(s: Session): { right: number; total: number; low: boolean } | null {
  if (!s.steps.some((step) => step.kind === 'quiz')) return null;
  const total = s.unit.quiz.length;
  return { right: s.firstTryCorrect, total, low: s.firstTryCorrect * 2 < total };
}

/** Menyelesaikan kuis selalu memberi paling sedikit satu bintang. */
export function sessionStars(s: Session): number {
  return Math.max(1, calculateStars(s.firstTryMistakes, s.unit.quiz.length).stars);
}

export function isCorrect(q: UnitQuestion, answer: string | string[]): boolean {
  if (Array.isArray(q.correctAnswer)) {
    if (!Array.isArray(answer)) return false;
    // "Yesterday he was tired" sama benarnya dengan "He was tired yesterday".
    const right = q.correctAnswer.join(' ');
    const time = ['yesterday', 'this morning'].find((words) => right.endsWith(` ${words}`));
    const given = answer.join(' ');
    return checkAnswer(time && given.startsWith(`${time} `) ? `${given.slice(time.length + 1)} ${time}`.split(' ') : answer, q.correctAnswer);
  }
  return typeof answer === 'string' && answer === q.correctAnswer;
}

/** Jawaban benar sebagai teks yang bisa ditampilkan dan dibacakan. */
export function correctText(q: UnitQuestion): string {
  if (Array.isArray(q.correctAnswer)) return q.correctAnswer.join(' ');
  if (q.type === 'fill_in_blank') return q.prompt.replace('_____', q.correctAnswer);
  // Di soal cari-kesalahan, `correctAnswer` adalah kata yang salah; yang ditampilkan kalimat betulnya.
  if (q.type === 'spot_the_mistake' && q.sentence_words && q.correction) {
    const fixed = q.correction;
    return q.sentence_words.map((w) => (w === q.correctAnswer ? fixed : w)).join(' ');
  }
  return q.correctAnswer;
}
