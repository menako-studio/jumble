import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  choiceOrders,
  completedStages,
  correctText,
  createSession,
  currentStep,
  firstTryScore,
  isCorrect,
  PRAISE_COUNT,
  praiseIndex,
  sessionProgress,
  sessionReducer,
  sessionStars,
  sessionXp,
  settle,
  stageProgress,
  stagesToSave,
  quizProgress,
  stepFace,
  stepPhase,
  stepQuestion,
} from '../src/learn/session.ts';
import type { Session, SessionEvent } from '../src/learn/session.ts';
import { hasSavedSession, packSession, unpackSession } from '../src/learn/resume.ts';
import type { Stage } from '../src/learn/progress.ts';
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
  intro: { id: 'Hari ini: a dan b.' },
  learn: [
    { concept: 'a', rule: { id: 'Satu.' }, example: { words: ['a'], highlight: [0] }, check: q('c1') },
    { concept: 'b', rule: { id: 'Dua.' }, example: { words: ['b'], highlight: [0] }, check: q('c2') },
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
    ['intro', 'learn', 'try', 'learn', 'try', 'practice', 'practice', 'quizIntro', 'quiz', 'quiz', 'quiz', 'done'],
  );
  assert.deepEqual(currentStep(s), { kind: 'intro' });
  assert.deepEqual(sessionProgress(s), { done: 0, total: 9 });
});

test('mulai dari latihan memotong materi dan progress mulai 4/9', () => {
  const s = createSession(u, 'practice', false);
  assert.deepEqual(currentStep(s), { kind: 'practice', i: 0 });
  assert.deepEqual(sessionProgress(s), { done: 4, total: 9 });
  assert.ok(!s.steps.some((step) => step.kind === 'intro' || step.kind === 'try'));
});

test('mulai dari kuis: jeda dulu, progress mulai 6/9', () => {
  const s = createSession(u, 'quiz', false);
  assert.deepEqual(currentStep(s), { kind: 'quizIntro' });
  assert.deepEqual(sessionProgress(s), { done: 6, total: 9 });
  assert.ok(!s.steps.some((step) => step.kind === 'intro' || step.kind === 'try'));
});

test('next melewati pembuka dan materi; next di soal diabaikan', () => {
  const atLearn = run(createSession(u, 'learn', false), next);
  assert.deepEqual(currentStep(atLearn), { kind: 'learn', i: 0 });
  const atTry = run(atLearn, next);
  assert.deepEqual(currentStep(atTry), { kind: 'try', i: 0 });
  assert.deepEqual(sessionProgress(atTry), { done: 1, total: 9 });
  assert.equal(sessionReducer(atTry, next), atTry);
});

test('coba: salah berapa kali pun tidak pernah final dan tidak dihukum', () => {
  let s = run(createSession(u, 'learn', false), next, next);
  for (let i = 0; i < 4; i++) {
    s = run(s, wrong);
    assert.deepEqual(s.feedback, { correct: false, final: false });
    s = run(s, go);
    assert.deepEqual(currentStep(s), { kind: 'try', i: 0 });
    assert.equal(s.feedback, null);
  }
  assert.equal(s.firstTryMistakes, 0);
  assert.equal(sessionXp(s), 0);
  s = run(s, right);
  assert.deepEqual(s.feedback, { correct: true, final: true });
  assert.equal(sessionXp(s), 0);
  assert.deepEqual(currentStep(run(s, go)), { kind: 'learn', i: 1 });
});

test('tahap materi baru selesai setelah coba terakhir', () => {
  let s = run(createSession(u, 'learn', false), next, next, right, go, next);
  assert.deepEqual(currentStep(s), { kind: 'try', i: 1 });
  assert.deepEqual(completedStages(s), []);
  s = run(s, right, go);
  assert.deepEqual(currentStep(s), { kind: 'practice', i: 0 });
  assert.deepEqual(completedStages(s), ['learn']);
});

test('progress tidak pernah mundur walau banyak salah', () => {
  let s = createSession(u, 'learn', false);
  let last = 0;
  const events = [next, next, wrong, go, wrong, go, right, go, next, right, go, wrong, go, wrong, go, right, go, next, wrong, go, right, go, right, go, right, go];
  for (const e of events) {
    s = sessionReducer(s, e);
    const { done, total } = sessionProgress(s);
    assert.ok(done >= last && done <= total, `done ${done} setelah ${last}`);
    last = done;
  }
  assert.equal(currentStep(s).kind, 'done');
  assert.deepEqual(sessionProgress(s), { done: 9, total: 9 });
});

test('stepPhase dan stepQuestion mengikuti langkah', () => {
  assert.equal(stepPhase({ kind: 'intro' }), 'learn');
  assert.equal(stepPhase({ kind: 'try', i: 0 }), 'learn');
  assert.equal(stepPhase({ kind: 'practice', i: 0 }), 'practice');
  assert.equal(stepPhase({ kind: 'quizIntro' }), 'quiz');
  assert.equal(stepPhase({ kind: 'done' }), 'quiz');
  assert.equal(stepQuestion(u, { kind: 'try', i: 1 })?.id, 'c2');
  assert.equal(stepQuestion(u, { kind: 'practice', i: 0 })?.id, 'p1');
  assert.equal(stepQuestion(u, { kind: 'quiz', i: 2, retry: false })?.id, 'q3');
  assert.equal(stepQuestion(u, { kind: 'learn', i: 0 }), null);
});

test('quizProgress: soal yang menunggu ulangan belum dihitung', () => {
  let s = atQuiz();
  assert.deepEqual(quizProgress(s), { done: 0, total: 3 });
  s = run(s, wrong);
  assert.deepEqual(quizProgress(s), { done: 0, total: 3 });
  s = run(s, go, right);
  assert.deepEqual(quizProgress(s), { done: 1, total: 3 });
  s = run(s, go, right, go, right);
  assert.deepEqual(quizProgress(s), { done: 3, total: 3 });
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
  assert.deepEqual(sessionProgress(again), { done: 4, total: 9 });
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
  assert.deepEqual(sessionProgress(s), { done: 7, total: 9 });
  assert.deepEqual(sessionProgress(run(s, go)), { done: 7, total: 9 });
});

test('progress tidak maju untuk soal kuis yang salah sampai diulang', () => {
  let s = run(atQuiz(), wrong);
  assert.deepEqual(sessionProgress(s), { done: 6, total: 9 });
  s = run(s, go, right, go, right, go);
  assert.deepEqual(sessionProgress(s), { done: 8, total: 9 });
  s = run(s, right);
  assert.deepEqual(sessionProgress(s), { done: 9, total: 9 });
});

test('semua kuis salah: berakhir di done, progress 9/9, 1 bintang', () => {
  const s = run(atQuiz(), wrong, go, wrong, go, wrong, go, wrong, go, wrong, go, wrong, go);
  assert.deepEqual(currentStep(s), { kind: 'done' });
  assert.deepEqual(sessionProgress(s), { done: 9, total: 9 });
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
  s = run(s, next, next, right, go, next);
  assert.deepEqual(completedStages(s), []);
  s = run(s, right, go);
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

test('stepFace: Coba memakai wajah latihan, tetapi tetap bagian dari tahap Materi', () => {
  assert.equal(stepFace({ kind: 'intro' }), 'learn');
  assert.equal(stepFace({ kind: 'learn', i: 0 }), 'learn');
  assert.equal(stepFace({ kind: 'try', i: 0 }), 'practice');
  assert.equal(stepPhase({ kind: 'try', i: 0 }), 'learn');
  assert.equal(stepFace({ kind: 'practice', i: 0 }), 'practice');
  assert.equal(stepFace({ kind: 'quiz', i: 0, retry: false }), 'quiz');
});

test('choiceOrders mengacak tiap soal pilihan tanpa menambah atau menghilangkan pilihan', () => {
  const mixed: Unit = { ...u, practice: [fib, mc, jumble] };
  const orders = choiceOrders(mixed, (a) => [...a].reverse());
  assert.deepEqual(orders[fib.id], [...fib.options!].reverse());
  assert.equal(jumble.id in orders, false);
  for (const q of [...mixed.learn.map((l) => l.check), ...mixed.practice, ...mixed.quiz]) {
    if (q.options) assert.deepEqual([...orders[q.id]].sort(), [...q.options].sort());
  }
});

const at = (start: Stage, pos: number, feedback: Session['feedback'] = null): Session =>
  ({ ...createSession(u, start, false), pos, feedback });
const pas = { correct: true, final: true };

test('mengulang satu bagian berhenti sesudah bagian itu, dan bar-nya penuh', () => {
  const s = createSession(u, 'practice', true, 'stage');
  assert.deepEqual(s.steps.map((x) => x.kind), ['practice', 'practice', 'done']);
  assert.deepEqual(sessionProgress(s), { done: 0, total: 2 });
  assert.deepEqual(sessionProgress({ ...s, pos: 2 }), { done: 2, total: 2 });
  assert.deepEqual(completedStages({ ...s, pos: 2 }), ['practice']);
});

test('bagian tercatat begitu soal terakhirnya final, walau "Lanjut" belum ditekan', () => {
  assert.deepEqual(stagesToSave(at('learn', 4, pas), []), ['learn']);
  assert.deepEqual(stagesToSave(at('practice', 1, pas), []), ['practice']);
  assert.deepEqual(stagesToSave(at('quiz', 3, pas), []), ['quiz']);
  assert.deepEqual(stagesToSave(at('practice', 1, { correct: false, final: false }), []), []);
});

test('sesi yang ditutup saat umpan balik dilanjutkan dari langkah sesudahnya', () => {
  const back = (s: Session, stage: Stage) => unpackSession(packSession(s), u, stage);
  assert.equal(back(at('practice', 0, pas), 'practice')?.pos, 1);
  assert.equal(back(at('practice', 0, { correct: false, final: false }), 'practice')?.attempt, 1);
  assert.equal(back(at('learn', 4, pas), 'practice')?.pos, 5);
  assert.equal(packSession(at('quiz', 3, pas)), null);
});

test('salah final di kuis: sesudah dipulihkan soalnya tetap diulang tepat sekali', () => {
  const wrong = sessionReducer(at('quiz', 1), { type: 'answer', correct: false });
  const s = unpackSession(packSession(wrong), u, 'quiz')!;
  assert.equal(s.pos, 2);
  assert.equal(s.firstTryMistakes, 1);
  assert.equal(s.steps.filter((x) => x.kind === 'quiz' && x.retry).length, 1);
});

test('sesi yang dipulihkan tidak mencatat ulang bagian yang sudah selesai', () => {
  const s = unpackSession(packSession(at('learn', 6)), u, 'practice')!;
  assert.deepEqual(completedStages(s), ['learn']);
  assert.deepEqual(stagesToSave(s, completedStages(s)), []);
});

test('sesi tersimpan yang tidak cocok diabaikan', () => {
  const raw = packSession(at('practice', 1));
  assert.equal(unpackSession('x', u, 'practice'), null);
  assert.equal(unpackSession(raw, { ...u, id: 'lain' }, 'practice'), null);
  assert.equal(unpackSession(raw, { ...u, practice: u.practice.slice(0, 1) }, 'practice'), null);
  assert.equal(unpackSession(raw, u, 'quiz'), null);
});

test('mengulang Materi atau Kuis saja memuat layar bagian itu', () => {
  const learn = createSession(u, 'learn', true, 'stage');
  assert.deepEqual(learn.steps.map((x) => x.kind), ['intro', 'learn', 'try', 'learn', 'try', 'done']);
  assert.deepEqual(sessionProgress(learn), { done: 0, total: 4 });
  const quiz = createSession(u, 'quiz', true, 'stage');
  assert.deepEqual(quiz.steps.map((x) => x.kind), ['quizIntro', 'quiz', 'quiz', 'quiz', 'done']);
  assert.deepEqual(sessionProgress(quiz), { done: 0, total: 3 });
});

test('kuis yang dilanjutkan berakhir sama dengan kuis yang tidak terputus', () => {
  const events = [next, right, go, wrong, go, right, go, right, go];
  const whole = run(createSession(u, 'quiz', false), ...events);
  // Putus sesudah jawaban terakhir berarti sudah selesai; itu diuji terpisah.
  for (let cut = 1; cut < events.length - 1; cut++) {
    const half = run(createSession(u, 'quiz', false), ...events.slice(0, cut));
    const back = unpackSession(packSession(half), u, 'quiz')!;
    // Umpan balik yang sempat tampil sudah diterima, jadi "Lanjut" sesudahnya tidak berlaku lagi.
    const end = run(back, ...events.slice(cut));
    assert.equal(currentStep(end).kind, 'done', `putus di ${cut}`);
    assert.deepEqual(end, whole, `putus di ${cut}`);
  }
});

test('lingkup dan ulangan ikut dipulihkan', () => {
  const s = createSession(u, 'practice', true, 'stage');
  assert.deepEqual(unpackSession(packSession(s), u, 'practice'), s);
});

test('sesi tersimpan yang isinya rusak diabaikan, bukan dipakai setengah', () => {
  const raw = packSession(run(atQuiz(), wrong, go))!;
  assert.ok(unpackSession(raw, u, 'quiz'));
  const broken = [
    { pos: -1 }, { pos: 99 }, { pos: 1.5 }, { pos: null }, { start: 'x' }, { scope: 'x' }, { replay: 'ya' },
    { attempt: 2 }, { retries: [7] }, { retries: [0, 0] }, { retries: 'x' }, { firstTryCorrect: '1' },
    { retryCorrect: -1 }, { run: null }, { questions: [] }, { v: 2 },
    // Menunjuk layar selesai, atau hitungan yang tidak cocok dengan posisinya.
    { pos: 5 }, { firstTryCorrect: 999 }, { retryCorrect: 1 }, { retries: [] },
  ];
  for (const patch of broken) {
    assert.equal(unpackSession(JSON.stringify({ ...JSON.parse(raw), ...patch }), u, 'quiz'), null, JSON.stringify(patch));
  }
  for (const text of [null, '', 'null', '[]', '5']) assert.equal(unpackSession(text, u, 'quiz'), null);
});

test('ulangan Latihan tidak bisa membawa soal kuis', () => {
  const raw = JSON.parse(packSession(createSession(u, 'practice', true, 'stage'))!);
  assert.equal(unpackSession(JSON.stringify({ ...raw, retries: [0] }), u, 'practice'), null);
});

test('soal yang berubah atau pindah bagian membuat sesi lama diabaikan', () => {
  const raw = packSession(run(atQuiz(), right, go));
  assert.ok(unpackSession(raw, u, 'quiz'));
  const changed: Unit[] = [
    { ...u, quiz: [q('q1'), q('q2'), q('baru')] },
    { ...u, learn: [u.learn[0], { ...u.learn[1], check: q('baru') }] },
    { ...u, practice: [q('p1')], quiz: [q('p2'), ...u.quiz] },
  ];
  for (const unit of changed) assert.equal(unpackSession(raw, unit, 'quiz'), null);
});

test('ruas di bar atas hanya menghitung bagian yang sedang dijalani', () => {
  const unit1: Unit = JSON.parse(readFileSync('src/content/units/present-1.json', 'utf8'));
  const start = createSession(unit1, 'learn', false);
  assert.deepEqual(stageProgress(start), { done: 0, total: 10 });
  assert.deepEqual(stageProgress({ ...start, pos: 2 }), { done: 1, total: 10 });
  assert.deepEqual(stageProgress({ ...start, pos: 2, feedback: { correct: true, final: true } }), { done: 2, total: 10 });
  assert.deepEqual(stageProgress({ ...start, pos: 2, feedback: { correct: false, final: false } }), { done: 1, total: 10 });
  assert.deepEqual(stageProgress({ ...start, pos: 11 }), { done: 0, total: 5 });
});

test('nilai dihitung dari percobaan pertama, ulangan tidak menaikkannya', () => {
  const quiz = (wrong: number) => ({
    ...createSession(u, 'quiz', false),
    firstTryMistakes: wrong,
    firstTryCorrect: 3 - wrong,
    retryCorrect: wrong,
  });
  assert.deepEqual(firstTryScore(quiz(0)), { right: 3, total: 3, low: false });
  assert.deepEqual(firstTryScore(quiz(1)), { right: 2, total: 3, low: false });
  assert.deepEqual(firstTryScore(quiz(2)), { right: 1, total: 3, low: true });
  assert.equal(firstTryScore(createSession(u, 'practice', true, 'stage')), null);
  const half = { ...u, quiz: u.quiz.slice(0, 2) };
  assert.equal(firstTryScore({ ...createSession(half, 'quiz', false), firstTryCorrect: 1 })!.low, false);
});

test('XP dan bintang sudah utuh begitu jawaban terakhir tampil, sebelum "Lanjut"', () => {
  let s = sessionReducer(createSession(u, 'quiz', false), { type: 'next' });
  for (const correct of [true, false, true]) s = settle(sessionReducer(s, { type: 'answer', correct }));
  const last = sessionReducer(s, { type: 'answer', correct: true });
  assert.deepEqual(stagesToSave(last, []), ['quiz']);
  assert.equal(sessionXp(settle(last)), 45);
  assert.equal(sessionStars(settle(last)), 2);
});

test('sesi tersimpan dikenali per unit, dan data rusak dianggap tidak ada', () => {
  const raw = JSON.stringify({ v: 1, unit: 'present-1' });
  assert.equal(hasSavedSession(raw, 'present-1'), true);
  assert.equal(hasSavedSession(raw, 'present-2'), false);
  for (const bad of [null, '', 'rusak', 'null', '{"unit":"present-1"}']) assert.equal(hasSavedSession(bad, 'present-1'), false);
});

test('isCorrect: "yesterday" boleh di depan atau di belakang, karena keduanya benar', () => {
  const q: UnitQuestion = { ...jumble, correctAnswer: ['He', 'was', 'tired', 'yesterday'], jumbledOptions: ['He', 'was', 'tired', 'yesterday', 'were'] };
  assert.equal(isCorrect(q, ['He', 'was', 'tired', 'yesterday']), true);
  assert.equal(isCorrect(q, ['yesterday', 'He', 'was', 'tired']), true);
  assert.equal(isCorrect(q, ['yesterday', 'was', 'He', 'tired']), false);
  assert.equal(isCorrect(q, ['yesterday', 'He', 'were', 'tired']), false);
  assert.equal(isCorrect(jumble, ['football', 'She', 'plays']), false);
});

test('isCorrect: "this morning" boleh di depan atau di belakang, sama seperti "yesterday"', () => {
  const q: UnitQuestion = { ...jumble, correctAnswer: ['I', 'ate', 'rice', 'this', 'morning'], jumbledOptions: ['I', 'ate', 'rice', 'this', 'morning', 'eat'] };
  assert.equal(isCorrect(q, ['I', 'ate', 'rice', 'this', 'morning']), true);
  assert.equal(isCorrect(q, ['this', 'morning', 'I', 'ate', 'rice']), true);
  assert.equal(isCorrect(q, ['morning', 'this', 'I', 'ate', 'rice']), false);
  assert.equal(isCorrect(q, ['this', 'I', 'ate', 'rice', 'morning']), false);
  assert.equal(isCorrect(q, ['this', 'morning', 'I', 'eat', 'rice']), false);
});
