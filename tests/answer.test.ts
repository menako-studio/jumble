import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { boardParts, clearSlot, feedbackKind, moveTile, pairText, placeTile, tapEvents, verdictOf } from '../src/learn/answer.ts';
import { createSession, sessionReducer } from '../src/learn/session.ts';
import type { Unit } from '../src/content/schema.ts';

const unit1: Unit = JSON.parse(readFileSync('src/content/units/present-1.json', 'utf8'));
const questions = [...unit1.learn.map((screen) => screen.check), ...unit1.practice, ...unit1.quiz];
const q = (id: string) => questions.find((x) => x.id === `present-1-${id}`)!;

test('umpan balik membedakan kata salah dan urutan salah', () => {
  assert.deepEqual(verdictOf(unit1, q('p1'), 'is'), { kind: 'kata', word: 'is', note: unit1.wordNotes!.is });
  assert.deepEqual(verdictOf(unit1, q('p3'), 'We am at school.'), { kind: 'kata', word: 'am', note: unit1.wordNotes!.am });
  assert.deepEqual(verdictOf(unit1, q('p5'), ['are', 'We', 'happy']), { kind: 'urutan', first: 'We' });
  assert.deepEqual(verdictOf(unit1, q('p5'), ['We', 'are', 'happy']), { kind: 'pas' });
});

test('pasangan kata untuk ketiga jenis soal', () => {
  const pairs = ['q3', 'p4', 'q4', 'q5', 'q6'].map((id) => pairText(unit1, q(id)));
  assert.deepEqual(pairs, ['I am', 'The dog is', 'The book is', 'She is', 'They are']);
});

test('tiap soal punya pasangan kata, dan di soal isian berakhir di kata yang diisi, juga di Unit 3 yang punya dua kata berpenjelasan', () => {
  for (const id of ['present-1', 'present-2', 'present-3', 'past-1', 'past-2', 'past-3']) {
    const unit: Unit = JSON.parse(readFileSync(`src/content/units/${id}.json`, 'utf8'));
    for (const item of [...unit.learn.map((screen) => screen.check), ...unit.practice, ...unit.quiz]) {
      assert.notEqual(pairText(unit, item), '', item.id);
      if (item.type === 'fill_in_blank') assert.equal(pairText(unit, item).split(' ').pop(), item.correctAnswer, item.id);
    }
  }
});

test('papan menggarisbawahi satu kata kerja dan selalu berakhir dengan titik', () => {
  assert.deepEqual(boardParts(unit1, q('p1')), ['I ', 'am', ' ten years old.']);
  assert.deepEqual(boardParts(unit1, q('p3')), ['We ', 'are', ' at school.']);
  assert.deepEqual(boardParts(unit1, q('p5')), ['We ', 'are', ' happy.']);
});

test('satu jawaban hanya berlaku untuk soal yang sedang tampil', () => {
  const s = createSession(unit1, 'practice', false);
  assert.deepEqual(tapEvents(s, true), [{ type: 'answer', correct: true }]);
  const wrong = { ...s, feedback: { correct: false, final: false } };
  assert.deepEqual(tapEvents(wrong, true), [{ type: 'continue' }, { type: 'answer', correct: true }]);
  assert.deepEqual(tapEvents({ ...s, feedback: { correct: true, final: true } }, true), []);
});

test('salah dua kali di Latihan selesai, di Coba boleh diulang terus', () => {
  const miss = (s: ReturnType<typeof createSession>) => tapEvents(s, false).reduce(sessionReducer, s);
  const practice = miss(miss(createSession(unit1, 'practice', false)));
  assert.deepEqual(practice.feedback, { correct: false, final: true });
  const attempt = miss(miss(miss({ ...createSession(unit1, 'learn', false), pos: 2 })));
  assert.deepEqual(attempt.feedback, { correct: false, final: false });
  assert.equal(attempt.pos, 2);
});

test('menukar kata di tengah: kata baru masuk ke tempat yang sama', () => {
  const bank = ['We', 'is', 'happy', 'are'];
  const swapped = placeTile(clearSlot([0, 1, 2], 1), 3);
  assert.deepEqual(swapped.map((i) => bank[i!]), ['We', 'are', 'happy']);
  assert.deepEqual(placeTile([0, 1, 2], 3), [0, 1, 2]);
});

test('ketukan yang tidak mengubah apa pun mengembalikan susunan yang sama', () => {
  const full = [0, 1, 2];
  assert.equal(placeTile(full, 3), full);
  const some = [0, null, null];
  assert.equal(placeTile(some, 0), some);
  assert.equal(clearSlot(some, 1), some);
  assert.equal(moveTile(some, 0, 0), some);
  assert.equal(moveTile(some, 2, null), some);
});

test('umpan balik menyebut apa yang salah, juga di percobaan terakhir', () => {
  const pick = q('p1');
  const order = q('p5');
  const kind = (question: typeof pick, answer: string | string[], final: boolean) =>
    feedbackKind(question, verdictOf(unit1, question, answer), final);
  assert.equal(kind(pick, 'am', true), 'right');
  assert.equal(kind(pick, 'is', false), 'note');
  assert.equal(kind(pick, 'is', true), 'reason');
  // Dua pilihan: sisanya sudah pasti benar, dan di layar pertama penjelasan `is` menyebut she dan he yang belum diajarkan.
  assert.equal(kind(q('c1'), 'is', false), 'reason');
  assert.equal(kind(order, ['We', 'is', 'happy'], false), 'swap');
  assert.equal(kind(order, ['We', 'is', 'happy'], true), 'reason');
  assert.equal(kind(order, ['are', 'We', 'happy'], false), 'order');
  // Anak sudah memakai are, jadi alasan "pakai are" tidak menjelaskan salahnya.
  assert.equal(kind(order, ['are', 'We', 'happy'], true), 'orderShown');
});

test('menyeret ke tempat yang terisi mengembalikan kata di sana ke meja, jadi papan belum penuh dan belum diperiksa', () => {
  const bank = ['are', 'happy', 'We', 'is'];
  const moved = moveTile([0, 1, 2], 2, 0);
  assert.deepEqual(moved, [2, 1, null]);
  assert.deepEqual(moved.map((i) => (i === null ? null : bank[i])), ['We', 'happy', null]);
});

test('menyeret: masuk ke tempat tujuan, menggantikan, atau kembali ke meja', () => {
  assert.deepEqual(moveTile([null, null, null], 2, 1), [null, 2, null]);
  assert.deepEqual(moveTile([0, 1, 2], 0, 2), [null, 1, 0]);
  assert.deepEqual(moveTile([0, null, null], 0, 2), [null, null, 0]);
  assert.deepEqual(moveTile([0, 1, 2], 3, 1), [0, 3, 2]);
  assert.deepEqual(moveTile([0, 1, 2], 1, null), [0, null, 2]);
});

test('keping bertanda tanya yang salah tempat dihitung salah urutan, bukan salah kata', () => {
  const unit6: Unit = JSON.parse(readFileSync('src/content/units/past-3.json', 'utf8'));
  const q5 = unit6.quiz[4];
  for (const answer of [['home?', 'Did', 'he', 'go'], ['Did', 'he', 'home?', 'go']]) {
    assert.deepEqual(verdictOf(unit6, q5, answer), { kind: 'urutan', first: 'Did' }, answer.join(' '));
  }
});

test('contoh Materi yang jadi kalimat harian juga punya kata bergaris bawah', () => {
  const unit6: Unit = JSON.parse(readFileSync('src/content/units/past-3.json', 'utf8'));
  for (const { example, check } of unit6.learn) {
    const daily = { ...check, type: 'jumble' as const, correctAnswer: example.words };
    assert.notEqual(pairText(unit6, daily), '', example.words.join(' '));
  }
});

test('papan kalimat tanya berakhir dengan tanda tanya saja', () => {
  const unit6: Unit = JSON.parse(readFileSync('src/content/units/past-3.json', 'utf8'));
  assert.equal(boardParts(unit6, unit6.practice[2]).join(''), 'Did you see the bird?');
  assert.equal(boardParts(unit6, unit6.learn[2].check).join(''), 'Did she go to school?');
  assert.equal(boardParts(unit6, unit6.practice[4]).join(''), 'She did not go home.');
});
