import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  completedStages,
  correctText,
  createSession,
  currentStep,
  isCorrect,
  PRAISE_COUNT,
  praiseIndex,
  sessionProgress,
  sessionReducer,
  sessionStars,
  sessionXp,
} from '../src/learn/session.ts';
import type { Session, SessionEvent } from '../src/learn/session.ts';
import type { Unit, UnitQuestion } from '../src/content/schema.ts';

const explanation = { rule: 'r', detailedReason: 'd' };

const fib: UnitQuestion = {
  id: 'fib',
  type: 'fill_in_blank',
  prompt: 'She _____ football.',
  options: ['play', 'plays'],
  correctAnswer: 'plays',
  explanation,
  concepts: ['a'],
};

const mc: UnitQuestion = {
  id: 'mc',
  type: 'multiple_choice',
  prompt: 'Which one is right?',
  options: ['She plays.', 'She play.'],
  correctAnswer: 'She plays.',
  explanation,
  concepts: ['a'],
};

const jumble: UnitQuestion = {
  id: 'jumble',
  type: 'jumble',
  prompt: 'Say it.',
  correctAnswer: ['She', 'plays', 'football'],
  jumbledOptions: ['football', 'She', 'plays'],
  explanation,
  concepts: ['a'],
};

const q = (id: string): UnitQuestion => ({ ...fib, id });

// Unit uji: 2 materi, 2 latihan, 3 kuis.
const u: Unit = {
  id: 'u',
  tense: 't',
  learn: [
    { concept: 'a', rule: { id: 'Satu.' }, example: { words: ['a'], highlight: [0] } },
    { concept: 'b', rule: { id: 'Dua.' }, example: { words: ['b'], highlight: [0] } },
  ],
  practice: [q('p1'), q('p2')],
  quiz: [q('q1'), q('q2'), q('q3')],
};

const next: SessionEvent = { type: 'next' };
const go: SessionEvent = { type: 'continue' };
const right: SessionEvent = { type: 'answer', correct: true };
const wrong: SessionEvent = { type: 'answer', correct: false };

const run = (s: Session, ...events: SessionEvent[]) => events.reduce(sessionReducer, s);

/** Sesi yang sudah berada di soal kuis pertama. */
const atQuiz = (replay = false) => run(createSession(u, 'quiz', replay), next);

test('urutan langkah: materi, latihan, jeda, kuis, selesai', () => {
  const s = createSession(u, 'learn', false);
  assert.deepEqual(
    s.steps.map((step) => step.kind),
    ['learn', 'learn', 'practice', 'practice', 'quizIntro', 'quiz', 'quiz', 'quiz', 'done'],
  );
  assert.deepEqual(currentStep(s), { kind: 'learn', i: 0 });
  assert.deepEqual(sessionProgress(s), { done: 0, total: 7 });
});

test('mulai dari latihan memotong materi dan progress mulai 2/7', () => {
  const s = createSession(u, 'practice', false);
  assert.deepEqual(currentStep(s), { kind: 'practice', i: 0 });
  assert.deepEqual(sessionProgress(s), { done: 2, total: 7 });
});

test('mulai dari kuis: jeda dulu, progress mulai 4/7', () => {
  const s = createSession(u, 'quiz', false);
  assert.deepEqual(currentStep(s), { kind: 'quizIntro' });
  assert.deepEqual(sessionProgress(s), { done: 4, total: 7 });
});

test('next di materi maju; next di soal diabaikan', () => {
  const s = run(createSession(u, 'learn', false), next);
  assert.deepEqual(currentStep(s), { kind: 'learn', i: 1 });
  assert.deepEqual(sessionProgress(s), { done: 1, total: 7 });
  const atPractice = run(s, next);
  assert.deepEqual(currentStep(atPractice), { kind: 'practice', i: 0 });
  assert.equal(sessionReducer(atPractice, next), atPractice);
});

test('latihan: benar menampilkan umpan balik lalu maju', () => {
  const s = run(createSession(u, 'practice', false), right);
  assert.deepEqual(s.feedback, { correct: true, final: true });
  assert.deepEqual(currentStep(s), { kind: 'practice', i: 0 });
  assert.deepEqual(currentStep(run(s, go)), { kind: 'practice', i: 1 });
});

test('latihan: salah pertama mengulang soal yang sama', () => {
  const s = run(createSession(u, 'practice', false), wrong);
  assert.deepEqual(s.feedback, { correct: false, final: false });
  const again = run(s, go);
  assert.equal(again.pos, s.pos);
  assert.equal(again.attempt, 1);
  assert.equal(again.feedback, null);
  assert.deepEqual(sessionProgress(again), { done: 2, total: 7 });
});

test('latihan: salah kedua menampilkan jawaban lalu maju', () => {
  const s = run(createSession(u, 'practice', false), wrong, go, wrong);
  assert.deepEqual(s.feedback, { correct: false, final: true });
  const moved = run(s, go);
  assert.deepEqual(currentStep(moved), { kind: 'practice', i: 1 });
  assert.equal(moved.attempt, 0);
  assert.equal(moved.feedback, null);
});

test('latihan tidak memberi XP dan tidak memengaruhi bintang', () => {
  const s = run(createSession(u, 'practice', false), wrong, go, wrong, go, right, go);
  assert.deepEqual(currentStep(s), { kind: 'quizIntro' });
  assert.equal(sessionXp(s), 0);
  assert.equal(s.firstTryMistakes, 0);
});

test('ketukan ganda: answer saat feedback tampil mengembalikan objek yang sama', () => {
  const s = run(atQuiz(), right);
  assert.equal(sessionReducer(s, right), s);
  assert.equal(sessionReducer(s, wrong), s);
  assert.equal(s.firstTryCorrect, 1);
});

test('ketukan ganda: continue tanpa feedback mengembalikan objek yang sama', () => {
  const s = atQuiz();
  assert.equal(sessionReducer(s, go), s);
  const learn = createSession(u, 'learn', false);
  assert.equal(sessionReducer(learn, go), learn);
  assert.equal(sessionReducer(learn, right), learn);
});

test('kuis: salah menambah satu langkah ulang sebelum selesai', () => {
  const before = atQuiz();
  const s = run(before, wrong);
  assert.deepEqual(s.feedback, { correct: false, final: true });
  assert.equal(s.steps.length, before.steps.length + 1);
  assert.deepEqual(s.steps.at(-2), { kind: 'quiz', i: 0, retry: true });
  assert.deepEqual(s.steps.at(-1), { kind: 'done' });
  assert.deepEqual(currentStep(run(s, go)), { kind: 'quiz', i: 1, retry: false });
});

test('kuis: salah di putaran ulang tidak menambah langkah', () => {
  const s = run(atQuiz(), wrong, go, right, go, right, go);
  assert.deepEqual(currentStep(s), { kind: 'quiz', i: 0, retry: true });
  const after = run(s, wrong);
  assert.equal(after.steps.length, s.steps.length);
  assert.equal(after.firstTryMistakes, 1);
  assert.deepEqual(currentStep(run(after, go)), { kind: 'done' });
});

test('progress maju saat jawaban benar tampil, bukan menunggu Lanjut', () => {
  const s = run(atQuiz(), right);
  assert.deepEqual(sessionProgress(s), { done: 5, total: 7 });
  assert.deepEqual(sessionProgress(run(s, go)), { done: 5, total: 7 });
});

test('progress tidak maju untuk soal kuis yang salah sampai diulang', () => {
  let s = run(atQuiz(), wrong);
  assert.deepEqual(sessionProgress(s), { done: 4, total: 7 });
  s = run(s, go, right, go, right, go);
  assert.deepEqual(sessionProgress(s), { done: 6, total: 7 });
  s = run(s, right);
  assert.deepEqual(sessionProgress(s), { done: 7, total: 7 });
});

test('semua kuis salah: berakhir di done, progress 7/7, 1 bintang', () => {
  const s = run(atQuiz(), wrong, go, wrong, go, wrong, go, wrong, go, wrong, go, wrong, go);
  assert.deepEqual(currentStep(s), { kind: 'done' });
  assert.deepEqual(sessionProgress(s), { done: 7, total: 7 });
  assert.equal(sessionStars(s), 1);
  assert.deepEqual(completedStages(s), ['quiz']);
  assert.equal(sessionXp(s), 20);
});

test('setelah done semua event diabaikan', () => {
  const s = run(atQuiz(), right, go, right, go, right, go);
  assert.deepEqual(currentStep(s), { kind: 'done' });
  for (const e of [next, go, right, wrong]) assert.equal(sessionReducer(s, e), s);
});

test('completedStages bertambah di tiap batas tahap', () => {
  let s = createSession(u, 'learn', false);
  assert.deepEqual(completedStages(s), []);
  s = run(s, next);
  assert.deepEqual(completedStages(s), []);
  s = run(s, next);
  assert.deepEqual(completedStages(s), ['learn']);
  s = run(s, right, go, right, go);
  assert.deepEqual(completedStages(s), ['learn', 'practice']);
  s = run(s, next, right, go, right, go, right);
  assert.deepEqual(completedStages(s), ['learn', 'practice']);
  s = run(s, go);
  assert.deepEqual(completedStages(s), ['learn', 'practice', 'quiz']);
});

test('completedStages hanya memuat tahap yang dijalani sesi ini', () => {
  const s = run(createSession(u, 'practice', false), right, go, right, go);
  assert.deepEqual(completedStages(s), ['practice']);
});

test('xp: 2 benar pertama, 1 benar ulang → 25 berjalan, 45 di done', () => {
  let s = run(atQuiz(), right, go, wrong, go, right, go, right);
  assert.equal(sessionXp(s), 25);
  s = run(s, go);
  assert.deepEqual(currentStep(s), { kind: 'done' });
  assert.equal(sessionXp(s), 45);
});

test('xp ulangan: 0 berjalan, 5 di done', () => {
  let s = run(atQuiz(true), right, go, right, go, right);
  assert.equal(sessionXp(s), 0);
  s = run(s, go);
  assert.equal(sessionXp(s), 5);
});

test('bintang: 0 salah → 3; 1 salah dari 3 → 2', () => {
  assert.equal(sessionStars(run(atQuiz(), right, go, right, go, right, go)), 3);
  assert.equal(sessionStars(run(atQuiz(), wrong, go, right, go, right, go, right, go)), 2);
});

test('run kembali 0 setelah salah', () => {
  let s = run(atQuiz(), right, go, right);
  assert.equal(s.run, 2);
  s = run(s, go, wrong);
  assert.equal(s.run, 0);
});

test('isCorrect: fill_in_blank, multiple_choice, jumble (urutan kata)', () => {
  assert.equal(isCorrect(fib, 'plays'), true);
  assert.equal(isCorrect(fib, 'play'), false);
  assert.equal(isCorrect(mc, 'She plays.'), true);
  assert.equal(isCorrect(mc, 'She play.'), false);
  assert.equal(isCorrect(jumble, ['She', 'plays', 'football']), true);
  assert.equal(isCorrect(jumble, ['plays', 'She', 'football']), false);
  assert.equal(isCorrect(jumble, ['She', 'plays']), false);
  assert.equal(isCorrect(jumble, 'She plays football'), false);
});

test('correctText mengisi _____', () => {
  assert.equal(correctText(fib), 'She plays football.');
});

test('correctText: jumble digabung spasi, pilihan ganda apa adanya', () => {
  assert.equal(correctText(jumble), 'She plays football');
  assert.equal(correctText(mc), 'She plays.');
});

test('correctText: spot_the_mistake menampilkan kalimat yang sudah dibetulkan, bukan kata yang salah', () => {
  const spot = {
    ...mc,
    id: 'spot-1',
    type: 'spot_the_mistake',
    sentence_words: ['She', 'am', 'happy.'],
    correctAnswer: 'am',
    correction: 'is',
  } as typeof mc;
  assert.equal(correctText(spot), 'She is happy.');
});

test('praiseIndex selalu dalam rentang dan berganti pada jawaban benar berurutan', () => {
  let s = createSession(u, 'quiz', false);
  s = sessionReducer(s, { type: 'next' });
  const seen: number[] = [];
  for (let i = 0; i < 2; i++) {
    s = sessionReducer(s, { type: 'answer', correct: true });
    const n = praiseIndex(s);
    assert.ok(Number.isInteger(n) && n >= 0 && n < PRAISE_COUNT);
    seen.push(n);
    s = sessionReducer(s, { type: 'continue' });
  }
  assert.notEqual(seen[0], seen[1]);
});
