import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STAGES, completeStage, emptyState } from '../src/learn/progress.ts';
import type { LearnState } from '../src/learn/progress.ts';
import { chooseReward, landState, owedReward } from '../src/learn/rewards.ts';
import type { Unit } from '../src/content/schema.ts';

const order = ['a', 'b'];

function finishUnit(s: LearnState, unitId: string): LearnState {
  return STAGES.reduce((acc, stage) => completeStage(acc, order, unitId, stage, '2027-01-02'), s);
}

const unitA: Unit = {
  id: 'a',
  tense: 't',
  intro: { id: 'Hari ini: a.' },
  learn: [],
  practice: [],
  quiz: [],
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
