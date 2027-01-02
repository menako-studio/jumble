import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ACT_MS, MOVE_MS, missFor, momentFor, moveMsOf, sceneItems, subjectOf, ended, wrongWord } from '../src/learn/scene.ts';
import type { Scene, Unit, UnitQuestion } from '../src/content/schema.ts';

const unit1: Unit = JSON.parse(readFileSync('src/content/units/present-1.json', 'utf8'));
const questions = [...unit1.learn.map((l) => l.check), ...unit1.practice, ...unit1.quiz];
const q = (id: string): UnitQuestion => questions.find((x) => x.id === id)!;

test('kata salah dikenali di ketiga jenis soal', () => {
  assert.equal(wrongWord(q('present-1-p1'), 'is'), 'is');
  assert.equal(wrongWord(q('present-1-p3'), 'We am at school.'), 'am');
  assert.equal(wrongWord(q('present-1-p5'), ['We', 'is', 'happy']), 'is');
  assert.equal(wrongWord(q('present-1-p5'), ['are', 'We', 'happy']), null);
  assert.equal(wrongWord(q('present-1-p1'), 'am'), null);
});

test('reaksi kata salah mengikuti tabel spec', () => {
  const cases: [string, string | string[], string][] = [
    ['present-1-p1', 'is', 'orang-lain'],
    ['present-1-p1', 'are', 'tetap'],
    ['present-1-c1', 'is', 'tetap'], // ditimpa misses
    ['present-1-c4', 'is', 'tetap'],
    ['present-1-c5', 'is', 'satu'],
    ['present-1-p3', 'We is at school.', 'satu'],
    ['present-1-p3', 'We am at school.', 'tetap'],
    ['present-1-p5', ['We', 'is', 'happy'], 'satu'],
    ['present-1-p5', ['are', 'We', 'happy'], 'tetap'],
    ['present-1-c3', 'am', 'tetap'],
    ['present-1-q1', 'is', 'tetap'],
  ];
  for (const [id, answer, miss] of cases) assert.equal(missFor(q(id), answer), miss, `${id} ${answer}`);
});

test('adegan: menunggu subjek, lalu terpanggil, lalu benar', () => {
  assert.equal(momentFor(q('present-1-p5'), []), 'tunggu');
  assert.equal(momentFor(q('present-1-p5'), ['We']), 'terpanggil');
  assert.equal(momentFor(q('present-1-p5'), ['We', 'are', 'happy']), 'benar');
  assert.equal(momentFor(q('present-1-p1'), null), 'terpanggil');
  assert.equal(momentFor(q('present-1-p3'), null), 'tunggu');
});

test('kalimat sifat: bola tetap siluet sampai kalimatnya benar', () => {
  assert.equal(momentFor(q('present-1-c3'), null), 'tunggu');
  assert.equal(sceneItems(q('present-1-c3').scene!, 'tetap')[0].look, 'siluet');
  assert.equal(sceneItems(q('present-1-c3').scene!, 'benar')[0].look, 'warna');
});

test('pose dan raut hanya tampil saat kalimatnya benar', () => {
  const scene = q('present-1-p5').scene!;
  for (const m of ['tunggu', 'terpanggil', 'satu', 'tetap'] as const) {
    assert.ok(sceneItems(scene, m).every((i) => !i.pose && !i.mood), m);
  }
  assert.ok(sceneItems(scene, 'benar').every((i) => i.pose === 'lompat'));
});

test('"We is" tidak pernah menyisakan Rani', () => {
  const lit = sceneItems(q('present-1-p3').scene!, 'satu').filter((i) => i.look === 'warna');
  assert.deepEqual(lit.map((i) => i.who), ['sifa']);
});

test('"I is" memadamkan Rani dan memunculkan orang lain', () => {
  const items = sceneItems(q('present-1-p1').scene!, 'orang-lain');
  assert.deepEqual(items.map((i) => [i.who, i.look]), [['rani', 'siluet'], ['bayu', 'warna']]);
});

test('subjek dibaca dari kata pertama', () => {
  const cases = { 'I am happy': 'i', 'You are my friend.': 'you', 'We are friends': 'we', 'They are happy.': 'they',
    'He is tall.': 'one', 'She is my friend': 'one', 'It is red.': 'one', 'The cat is small': 'one' };
  for (const [sentence, subject] of Object.entries(cases)) assert.equal(subjectOf(sentence), subject, sentence);
});

test('susunan yang belum penuh belum dinilai, walau ada kata salah', () => {
  assert.equal(momentFor(q('present-1-p5'), ['We', 'is']), 'terpanggil');
  assert.equal(momentFor(q('present-1-p5'), ['happy']), 'tunggu');
  assert.equal(momentFor(q('present-1-p5'), ['We', 'is', 'happy']), 'satu');
  assert.equal(momentFor(q('present-1-p3'), 'We is at school.'), 'satu');
});

test('subjek berupa benda baru terpanggil setelah nama bendanya ada', () => {
  const ball: UnitQuestion = {
    ...q('present-1-p5'),
    correctAnswer: ['The', 'ball', 'is', 'here'],
    jumbledOptions: ['The', 'ball', 'is', 'here'],
  };
  assert.equal(momentFor(ball, ['The']), 'tunggu');
  assert.equal(momentFor(ball, ['The', 'ball']), 'terpanggil');
});

test('hanya empat dari 14 kata salah di Coba dan Latihan yang mengubah adegan', () => {
  const misses: string[] = [];
  for (const item of [...unit1.learn.map((l) => l.check), ...unit1.practice]) {
    if (item.type === 'jumble') misses.push(missFor(item, ['We', 'is', 'happy']));
    else for (const o of item.options!) if (o !== item.correctAnswer) misses.push(missFor(item, o));
  }
  assert.equal(misses.length, 14);
  assert.equal(misses.filter((m) => m !== 'tetap').length, 4);
});

test('kata yang dipakai dua kali padahal hanya sekali di kalimat dihitung salah', () => {
  assert.equal(wrongWord(q('present-1-p5'), ['We', 'We', 'happy']), 'We');
});

test('ukuran, arah, dan barang bawaan tetap sama di semua keadaan', () => {
  const scene = { ...q('present-1-q1').scene!, cast: [{ who: 'sifa', prop: 'tas', size: 'kecil', face: 'kanan' }] } as Scene;
  for (const m of ['tunggu', 'terpanggil', 'benar', 'satu', 'orang-lain', 'tetap'] as const) {
    const [{ prop, size, face }] = sceneItems(scene, m);
    assert.deepEqual({ prop, size, face }, { prop: 'tas', size: 'kecil', face: 'kanan' }, m);
  }
});

test('kata kerja berakhiran s dengan we atau they menyisakan satu orang, sama seperti "is"', () => {
  const scene: Scene = { place: 'halaman', cast: [{ who: 'sifa' }, { who: 'rani' }], subject: 2, habit: true };
  const ask = (prompt: string, options: string[], correctAnswer: string): UnitQuestion => ({
    id: 'x', type: 'fill_in_blank', concepts: ['v'], prompt, options, correctAnswer, scene,
    explanation: { rule: 'r', detailedReason: 'd' },
  });
  assert.equal(missFor(ask('We _____ football.', ['plays', 'play'], 'play'), 'plays'), 'satu');
  assert.equal(missFor(ask('They _____ TV.', ['watches', 'watch'], 'watch'), 'watches'), 'satu');
  assert.equal(missFor(ask('They _____ to school.', ['goes', 'go'], 'go'), 'goes'), 'satu');
  // Sebaliknya tidak ada gambar yang jujur untuk "She play" atau "I plays".
  assert.equal(missFor(ask('She _____ football.', ['plays', 'play'], 'plays'), 'play'), 'tetap');
  assert.equal(missFor(ask('I _____ football.', ['plays', 'play'], 'play'), 'plays'), 'tetap');
});

test('lanjut otomatis menunggu lembar hari terakhir selesai bergerak', () => {
  const scene = q('present-1-p1').scene!;
  assert.equal(moveMsOf(scene), MOVE_MS);
  assert.equal(moveMsOf({ ...scene, habit: true }), 900);
});

test('sedang terjadi: kegiatannya berjalan cukup lama untuk dilihat, tetapi di bawah 5 detik', () => {
  // Gerak otomatis di atas 5 detik butuh tombol jeda (WCAG 2.2.2).
  assert.ok(ACT_MS >= 2000);
  assert.ok(MOVE_MS + ACT_MS < 5000);
  // Lanjut otomatis tidak menunggu kegiatannya selesai: dia memang masih berlangsung.
  assert.equal(moveMsOf({ place: 'rumah', cast: [{ who: 'rani' }], subject: 1, now: true }), MOVE_MS);
});

test('"was" dengan we atau they menyisakan satu orang; kata salah lain di kalimat lampau tidak mengubah adegan', () => {
  const ask = (prompt: string, options: string[], correctAnswer: string, cast: Scene['cast'], subject: number): UnitQuestion => ({
    id: 'x', type: 'fill_in_blank', concepts: ['v'], prompt, options, correctAnswer, scene: { place: 'halaman', cast, subject, past: true },
    explanation: { rule: 'r', detailedReason: 'd' },
  });
  const two: Scene['cast'] = [{ who: 'sifa' }, { who: 'rani' }];
  assert.equal(missFor(ask('We _____ late.', ['was', 'were'], 'were', two, 2), 'was'), 'satu');
  assert.equal(missFor(ask('They _____ happy.', ['was', 'were'], 'were', [{ who: 'bayu' }, { who: 'sifa' }], 2), 'was'), 'satu');
  assert.equal(missFor(ask('You _____ sad.', ['was', 'were'], 'were', two, 1), 'was'), 'tetap');
  assert.equal(missFor(ask('He _____ tired.', ['was', 'were'], 'was', [{ who: 'bayu' }], 1), 'were'), 'tetap');
  assert.equal(missFor(ask('I _____ tired yesterday.', ['am', 'was'], 'was', [{ who: 'rani' }], 1), 'am'), 'tetap');
});

test('subjek kalimat tanya adalah kata sesudah Did', () => {
  assert.equal(subjectOf('Did you play?'), 'you');
  assert.equal(subjectOf('Did they play yesterday?'), 'they');
  assert.equal(subjectOf('Did she go to school?'), 'one');
});

test('titik hanya ditambahkan kalau kalimatnya belum ditutup', () => {
  assert.equal(ended('I did not play'), 'I did not play.');
  assert.equal(ended('Did you play?'), 'Did you play?');
});
