import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STAGES, completeStage, emptyState } from '../src/learn/progress.ts';
import type { LearnState } from '../src/learn/progress.ts';
import { chooseReward, completeDaily, dailyItem, dailyPool, landState, newTomorrow, owedReward } from '../src/learn/rewards.ts';
import type { LearnScreenData, Scene, Unit } from '../src/content/schema.ts';

const order = ['a', 'b'];

const D2 = '2027-01-02';
const D3 = '2027-01-03';
const D5 = '2027-01-05';

function finishUnit(s: LearnState, unitId: string, day = D2): LearnState {
  return STAGES.reduce((acc, stage) => completeStage(acc, order, unitId, stage, day), s);
}

const scene: Scene = { place: 'halaman', cast: [{ who: 'rani' }], subject: 1 };
const explanation = { rule: 'I → am', detailedReason: 'With I, we use am.' };

function example(words: string[], meaning: string, drawn: Scene | undefined = scene): LearnScreenData {
  return {
    concept: 'x',
    rule: { id: 'Aturan.' },
    example: { words, highlight: [1] },
    meaning: { id: meaning },
    scene: drawn,
    check: { id: `c-${words[0]}`, type: 'fill_in_blank', concepts: ['x'], prompt: 'I _____.', options: ['am', 'is'], correctAnswer: 'am', explanation },
  };
}

const unitA: Unit = {
  id: 'a',
  tense: 't',
  intro: { id: 'Hari ini: a.' },
  learn: [example(['I', 'am', 'happy'], 'Aku senang.'), example(['We', 'are', 'friends'], 'Kami berteman.')],
  practice: [
    { id: 'a-p1', type: 'fill_in_blank', concepts: ['x'], prompt: 'I _____.', options: ['am', 'is'], correctAnswer: 'am', explanation, scene },
    { id: 'a-p2', type: 'jumble', concepts: ['x'], prompt: 'Say it.', correctAnswer: ['He', 'is', 'tall'], jumbledOptions: ['is', 'He', 'am', 'tall'], explanation },
  ],
  quiz: [
    { id: 'a-q1', type: 'jumble', concepts: ['x'], prompt: 'Say it.', correctAnswer: ['She', 'is', 'tall'], jumbledOptions: ['is', 'She', 'am', 'tall'], explanation, scene },
  ],
  rewards: [
    { item: 'bola', sentence: 'The ball is red.' },
    { item: 'kucing', sentence: 'The cat is small.' },
    { item: 'anjing', sentence: 'The dog is big.' },
  ],
};
const units = { a: unitA };

test('unit selesai tanpa benda menunggu dipilih, juga untuk pengguna lama', () => {
  const s = finishUnit(emptyState(), 'a');
  assert.equal(owedReward(emptyState(), units, order), null);
  assert.equal(owedReward(s, units, order), 'a');
  const chosen = chooseReward(s, unitA, 'kucing');
  assert.equal(chosen.kampung?.a, 'kucing');
  assert.equal(owedReward(chosen, units, order), null);
});

test('benda tidak bisa dipilih dua kali, sebelum selesai, atau di luar daftar', () => {
  const done = finishUnit(emptyState(), 'a');
  const s = chooseReward(done, unitA, 'bola');
  assert.equal(chooseReward(s, unitA, 'kucing'), s);
  assert.deepEqual(chooseReward(emptyState(), unitA, 'bola'), emptyState());
  assert.equal(chooseReward(done, unitA, 'naga'), done);
});

test('unit tanpa daftar benda tidak pernah menagih pilihan', () => {
  const plain: Unit = { ...unitA, rewards: undefined };
  const s = finishUnit(emptyState(), 'a');
  assert.equal(owedReward(s, { a: plain }, order), null);
  assert.equal(chooseReward(s, plain, 'bola'), s);
});

test('benda unit lama tetap ada saat benda unit berikutnya dipilih', () => {
  const unitB: Unit = { ...unitA, id: 'b' };
  const both = { a: unitA, b: unitB };
  let s = finishUnit(finishUnit(emptyState(), 'a'), 'b');
  assert.equal(owedReward(s, both, order), 'a');
  s = chooseReward(s, unitA, 'bola');
  assert.equal(owedReward(s, both, order), 'b');
  s = chooseReward(s, unitB, 'anjing');
  assert.deepEqual(s.kampung, { a: 'bola', b: 'anjing' });
});

test('keadaan lahan', () => {
  const plain: Unit = { ...unitA, rewards: undefined };
  const done = finishUnit(emptyState(), 'a');
  assert.equal(landState(emptyState(), order, unitA), 'terbuka');
  assert.equal(landState(emptyState(), order, { ...unitA, id: 'b' }), 'terkunci');
  assert.equal(landState(done, order, unitA), 'pilih');
  assert.equal(landState(done, order, plain), 'selesai');
  assert.equal(landState(chooseReward(done, unitA, 'bola'), order, unitA), 'selesai');
});

test('unit yang baru sebagian selesai tetap terbuka dan belum menagih benda', () => {
  const s = completeStage(emptyState(), order, 'a', 'learn', '2027-01-02');
  assert.equal(landState(s, order, unitA), 'terbuka');
});

const fresh = () => finishUnit(emptyState(), 'a');

test('keping contoh Materi urut abjad dan tidak pernah sudah tersusun', () => {
  const items = dailyPool(fresh(), units, order);
  assert.deepEqual(items.map((item) => item.id), ['a-m1', 'a-m2', 'a-q1']);
  assert.deepEqual(items[0].question.jumbledOptions, ['am', 'happy', 'I']);
  assert.equal(items[0].question.prompt_id, 'Aku senang.');
  for (const { question: q } of items) assert.notDeepEqual(q.jumbledOptions, q.correctAnswer);

  const sorted = { a: { ...unitA, learn: [example(['Ann', 'is', 'tall'], 'Ann tinggi.')] } };
  assert.deepEqual(dailyPool(fresh(), sorted, order)[0].question.jumbledOptions, ['tall', 'is', 'Ann']);
});

test('hanya kalimat bergambar dari unit yang selesai', () => {
  assert.deepEqual(dailyPool(completeStage(emptyState(), order, 'a', 'learn', D2), units, order), []);
  const plain = { a: { ...unitA, learn: [{ ...unitA.learn[0], scene: undefined }] } };
  assert.deepEqual(dailyPool(fresh(), plain, order).map((item) => item.id), ['a-q1']);
  assert.deepEqual(dailyPool(finishUnit(fresh(), 'b'), units, order).length, 3);
});

test('kalimat pertama datang sehari sesudah unit pertama selesai', () => {
  assert.equal(dailyItem(emptyState(), units, order, D2), null);
  assert.equal(dailyItem(fresh(), units, order, D2), null);
  assert.equal(dailyItem(fresh(), units, order, D3)?.id, 'a-m1');

  // Unit yang dikerjakan beberapa hari dihitung dari hari selesainya.
  const begun = completeStage(completeStage(emptyState(), order, 'a', 'learn', D2), order, 'a', 'practice', D2);
  const finished = completeStage(begun, order, 'a', 'quiz', D3);
  assert.equal(dailyItem(finished, units, order, D3), null);
  assert.equal(dailyItem(finished, units, order, D5)?.id, 'a-m1');
});

test('soal susun kata dari Latihan ikut, asal bergambar', () => {
  const [pick, jumble] = unitA.practice;
  const drawn = { a: { ...unitA, practice: [pick, { ...jumble, scene }] } };
  assert.deepEqual(dailyPool(fresh(), drawn, order).map((item) => item.id), ['a-m1', 'a-m2', 'a-p2', 'a-q1']);
});

test('pengguna lama mendapat kalimat hari ini juga, dan tidak kehilangannya karena mengulang kuis', () => {
  const old = { ...fresh(), warung: undefined };
  const first = dailyItem(old, units, order, D3)!;
  assert.notEqual(first, null);
  assert.equal(dailyItem(completeStage(old, order, 'a', 'quiz', D3), units, order, D3)?.id, first.id);
  assert.deepEqual(completeDaily(old, first.id, D3).warung, { day: D3, done: [first.id] });
});

test('menyelesaikan unit berikutnya tidak menghapus gambar atau menunda kalimat hari ini', () => {
  const s = completeDaily(fresh(), 'a-m1', D3);
  const next = finishUnit(s, 'b', D5);
  assert.deepEqual(next.warung, { day: D3, done: ['a-m1'] });
  assert.equal(dailyItem(next, units, order, D5)?.id, 'a-m2');
});

test('sekali sehari, berganti, menghitung hari belajar, dan yang terlewat tidak menumpuk', () => {
  const first = dailyItem(fresh(), units, order, D3)!;
  const s = completeDaily(fresh(), first.id, D3);
  assert.equal(dailyItem(s, units, order, D3), null);
  assert.equal(completeDaily(s, 'a-m2', D3), s);
  assert.notEqual(dailyItem(s, units, order, '2027-01-20')!.id, first.id);
  assert.equal(s.learnDays.count, 2);
  assert.equal(newTomorrow(s, units, order), true);
});

test('sesudah semua pernah disusun, yang paling lama kembali dan tidak ada janji baru', () => {
  let s = fresh();
  const seen: string[] = [];
  for (const day of [D3, '2027-01-04', D5]) {
    const item = dailyItem(s, units, order, day)!;
    seen.push(item.id);
    s = completeDaily(s, item.id, day);
  }
  assert.equal(new Set(seen).size, 3);
  assert.equal(newTomorrow(s, units, order), false);
  const again = dailyItem(s, units, order, '2027-01-06')!;
  assert.equal(again.id, seen[0]);
  const after = completeDaily(s, again.id, '2027-01-06');
  assert.deepEqual(after.warung!.done, [seen[1], seen[2], seen[0]]);
});

test('kalimat yang sudah tidak ada di konten dilewati', () => {
  const s = { ...fresh(), warung: { day: D2, done: ['hilang', 'a-m2', 'a-m1', 'a-q1'] } };
  assert.equal(dailyItem(s, units, order, D3)?.id, 'a-m2');
  assert.equal(newTomorrow(s, units, order), false);
});

test('jam perangkat mundur tidak memberi kalimat kedua dan tidak mengurangi', () => {
  const s = completeDaily(fresh(), dailyItem(fresh(), units, order, D5)!.id, D5);
  assert.equal(dailyItem(s, units, order, D3), null);
  assert.equal(completeDaily(s, 'apa-saja', D3), s);
});

test('kalimat hari ini: "yesterday" di ujung contoh tidak ikut disusun, supaya papannya muat di ponsel', () => {
  const [screen] = unitA.learn;
  const words = ['I', 'was', 'at', 'home', 'yesterday'];
  const past: Record<string, Unit> = { a: { ...unitA, learn: [{ ...screen, example: { words, highlight: [1] } }] } };
  const { correctAnswer, jumbledOptions } = dailyPool(fresh(), past, order)[0].question;
  assert.deepEqual(correctAnswer, ['I', 'was', 'at', 'home']);
  assert.deepEqual(jumbledOptions, ['at', 'home', 'I', 'was']);
});
