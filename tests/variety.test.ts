import { test } from 'node:test';
import assert from 'node:assert/strict';
import { expandUnits, unitOrder, validateCourse } from '../src/content/schema.ts';
import type { Course, RawUnit, Scene, UnitQuestion } from '../src/content/schema.ts';
import { feedbackKind, verdictOf } from '../src/learn/answer.ts';
import { correctText } from '../src/learn/session.ts';
import { realCourse, realUnits } from './loadUnits.ts';

const explanation = { rule: 'r', detailedReason: 'd' };
const rani: Scene = { place: 'halaman', cast: [{ who: 'rani' }], subject: 1 };
const bayu: Scene = { place: 'halaman', cast: [{ who: 'bayu' }], subject: 1 };
const dua: Scene = { place: 'halaman', cast: [{ who: 'sifa' }, { who: 'bayu' }], subject: 2 };

const fib = (id: string, sentence: string, scene: Scene, answer: string): UnitQuestion => ({
  id,
  type: 'fill_in_blank',
  prompt: sentence.replace(answer, '_____'),
  prompt_id: `arti ${id}`,
  options: [answer, 'salah'],
  correctAnswer: answer,
  explanation,
  concepts: ['a'],
  scene,
});

const pickEntry = { id: 'u2-g1', type: 'pick_scene' as const, concepts: ['a'], sentences: ['They are happy.', 'I am happy', 'He is happy.'] };

function raw(id: string, over: Partial<RawUnit> = {}): RawUnit {
  return {
    id,
    tense: 't',
    intro: { id: 'x' },
    learn: [{ concept: 'a', rule: { id: 'x' }, example: { words: ['I', 'am', 'happy'], highlight: [1] }, meaning: { id: 'Aku senang.' }, scene: rani, check: fib(`${id}-c1`, 'He is happy.', bayu, 'is') }],
    practice: [fib(`${id}-p1`, 'They are happy.', dua, 'are')],
    quiz: [fib(`${id}-q1`, 'He is tall.', bayu, 'is')],
    ...over,
  };
}

const course: Course = {
  tenses: [{ id: 't', label: { id: 'T' }, gloss: { id: 'g' }, units: ['u1', 'u2'].map((id) => ({ id, title: { id }, topic: 'x' })) }],
};

const two = (u2: Partial<RawUnit>, u1: Partial<RawUnit> = {}) => expandUnits(course, { u1: raw('u1', u1), u2: raw('u2', u2) });

test('soal ulangan disalin dari unit sebelumnya, dengan penjelasan katanya sendiri', () => {
  const wordNotes = { are: { id: 'catatan u1' } };
  const { u1, u2 } = two({ practice: [{ review: 'u1-p1' }] }, { wordNotes });
  assert.deepEqual(u2.practice, [{ ...u1.practice[0], id: 'u2-r1', wordNotes }]);
});

test('ulangan hanya boleh dari unit sebelumnya', () => {
  assert.throws(() => two({}, { practice: [{ review: 'u2-p1' }] }), /u2-p1/);
  assert.throws(() => two({ practice: [{ review: 'u2-p1' }] }), /u2-p1/);
});

test('pilih gambar dirakit dari kalimat yang sudah ada gambarnya', () => {
  const q = two({ practice: [pickEntry] }).u2.practice[0];
  assert.equal(q.type, 'pick_scene');
  assert.deepEqual(q.options, ['They are happy.', 'I am happy.', 'He is happy.']);
  assert.equal(q.correctAnswer, 'They are happy.');
  assert.deepEqual(q.scene, dua);
  assert.deepEqual(q.pictures!['I am happy.'], { scene: rani, meaning: { id: 'Aku senang.' } });
  assert.deepEqual(q.hint, { id: 'arti u1-p1' });
});

test('pilih gambar menolak kalimat yang belum punya gambar', () => {
  assert.throws(() => two({ practice: [{ ...pickEntry, sentences: ['They are happy.', 'I am sad.', 'He is happy.'] }] }), /I am sad/);
});

test('pilih gambar hanya untuk latihan, dan butuh tiga gambar', () => {
  const units = two({ practice: [pickEntry] });
  const q = units.u2.practice[0];
  const inQuiz = validateCourse(course, { ...units, u2: { ...units.u2, quiz: [{ ...q, id: 'u2-q9' }] } });
  assert.match(inQuiz.join('\n'), /u2-q9.*practice/);
  const few = two({ practice: [{ ...pickEntry, sentences: pickEntry.sentences.slice(0, 2) }] });
  assert.match(validateCourse(course, few).join('\n'), /u2-g1.*3 pictures/);
});

test('gambar yang salah dijawab dengan kalimat gambarnya, lalu yang benar ditunjukkan', () => {
  const { u2 } = two({ practice: [pickEntry] });
  const q = u2.practice[0];
  assert.deepEqual(verdictOf(u2, q, 'They are happy.'), { kind: 'pas' });
  const verdict = verdictOf(u2, q, 'He is happy.');
  assert.deepEqual(verdict, { kind: 'gambar', sentence: 'He is happy.' });
  assert.equal(feedbackKind(q, verdict, false), 'pictureSays');
  assert.equal(feedbackKind(q, verdict, true), 'pictureShown');
});

test('soal ulangan memakai penjelasan kata dari unit asalnya', () => {
  const { u2 } = two({ practice: [{ review: 'u1-p1' }], wordNotes: { salah: { id: 'catatan u2' } } }, { wordNotes: { salah: { id: 'catatan u1' } } });
  assert.deepEqual(verdictOf(u2, u2.practice[0], 'salah'), { kind: 'kata', word: 'salah', note: { id: 'catatan u1' } });
});

// Isi yang sungguhan.

test('tiap unit punya paling sedikit 4 cara menjawab', () => {
  for (const unit of Object.values(realUnits)) {
    const types = new Set([...unit.learn.map((screen) => screen.check), ...unit.practice, ...unit.quiz].map((q) => q.type));
    assert.ok(types.size >= 4, `${unit.id}: ${[...types].join(', ')}`);
  }
});

test('tiap soal pilihan di latihan dan kuis punya paling sedikit 3 pilihan berbeda', () => {
  for (const unit of Object.values(realUnits)) {
    for (const q of [...unit.practice, ...unit.quiz]) {
      if (q.type === 'jumble') continue;
      assert.ok(new Set(q.options).size >= 3, `${q.id}: ${q.options?.join(' / ')}`);
    }
  }
});

test('tiap unit sesudah yang pertama mengulang satu soal dari unit sebelumnya di latihan', () => {
  const order = unitOrder(realCourse).filter((id) => id in realUnits);
  order.slice(1).forEach((id, i) => {
    const before = new Set(realUnits[order[i]].learn.map((screen) => screen.concept));
    const review = realUnits[id].practice.filter((q) => q.concepts.every((concept) => before.has(concept)));
    assert.equal(review.length, 1, id);
    assert.equal(review[0].id, `${id}-r1`);
  });
});

test('tiap gambar pilihan punya arti, untuk petunjuk dan pembaca layar', () => {
  for (const unit of Object.values(realUnits)) {
    const picks = unit.practice.filter((q) => q.type === 'pick_scene');
    assert.equal(picks.length, 1, unit.id);
    for (const q of picks) for (const sentence of q.options!) assert.ok(q.pictures![sentence].meaning?.id, `${q.id}: ${sentence}`);
  }
});

test('soal salinan tidak membocorkan kalimat kuis unitnya', () => {
  for (const unit of Object.values(realUnits)) {
    const quiz = new Set(unit.quiz.map((q) => correctText(q).replace(/\.$/, '')));
    for (const q of unit.practice) {
      if (q.type === 'pick_scene') {
        for (const sentence of q.options!) assert.ok(!quiz.has(sentence.replace(/\.$/, '')), `${q.id}: ${sentence}`);
      } else if (q.id === `${unit.id}-r1`) {
        assert.ok(!quiz.has(correctText(q).replace(/\.$/, '')), q.id);
      }
    }
  }
});

test('gambar yang salah tidak cocok dengan kalimat yang benar', () => {
  // Rani dan Sifa sama-sama "she": gambar yang hanya beda orangnya ikut benar.
  const jenis: Record<string, string> = { rani: 'she', sifa: 'she', bayu: 'he' };
  const tampak = (scene: Scene) =>
    JSON.stringify({ ...scene, meet: undefined, cast: scene.cast.map((item) => ({ ...item, who: jenis[item.who] ?? item.who })) });
  for (const unit of Object.values(realUnits)) {
    for (const q of unit.practice.filter((p) => p.type === 'pick_scene')) {
      const right = tampak(q.pictures![q.correctAnswer as string].scene);
      for (const other of q.options!.filter((option) => option !== q.correctAnswer)) {
        assert.notEqual(tampak(q.pictures![other].scene), right, `${q.id}: ${other}`);
      }
    }
  }
});
