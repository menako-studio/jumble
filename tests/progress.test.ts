import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  STAGES,
  activeNode,
  addXp,
  autoAdvance,
  completeStage,
  currentStreak,
  dailyGoal,
  setGoalUnits,
  dailyCount,
  dayKey,
  emptyState,
  hasStarted,
  answeredIntro,
  isFirstStageToday,
  isReplay,
  nodeStatus,
  parseStars,
  parseState,
  resolveEntry,
  setAuto,
  touchDay,
  unitPercent,
  unitStatus,
} from '../src/learn/progress.ts';
import type { LearnState } from '../src/learn/progress.ts';
import { AUTO_ADVANCE_MS, STREAK_CALLOUTS, TAP_GUARD_MS, XP } from '../src/learn/config.ts';

const order = ['a', 'b'];
const d = '2026-12-02';

/** Menyelesaikan ketiga tahap sebuah unit pada hari `day`. */
function finishUnit(s: LearnState, unitId: string, day = d): LearnState {
  return STAGES.reduce((acc, stage) => completeStage(acc, order, unitId, stage, day), s);
}

test('angka gamifikasi sesuai spesifikasi', () => {
  assert.deepEqual(XP, { firstTry: 10, retry: 5, unitBonus: 20, replayBonus: 5 });
  assert.equal(dailyGoal(emptyState()), 3);
  assert.equal(TAP_GUARD_MS, 300);
  assert.equal(AUTO_ADVANCE_MS, 1800);
  assert.deepEqual(STREAK_CALLOUTS, [3, 5]);
});

test('urutan tahap tetap: materi, latihan, kuis', () => {
  assert.deepEqual(STAGES, ['learn', 'practice', 'quiz']);
});

test('awal: materi unit pertama aktif, sisanya terkunci', () => {
  const s = emptyState();
  assert.deepEqual(activeNode(s, order), { unitId: 'a', stage: 'learn' });
  assert.equal(nodeStatus(s, order, 'a', 'learn'), 'active');
  assert.equal(nodeStatus(s, order, 'a', 'practice'), 'locked');
  assert.equal(nodeStatus(s, order, 'a', 'quiz'), 'locked');
  assert.equal(unitStatus(s, order, 'a'), 'active');
  assert.equal(unitStatus(s, order, 'b'), 'locked');
  assert.equal(nodeStatus(s, order, 'b', 'learn'), 'locked');
});

test('materi selesai membuka latihan, bukan kuis', () => {
  const s = completeStage(emptyState(), order, 'a', 'learn', d);
  assert.equal(nodeStatus(s, order, 'a', 'learn'), 'done');
  assert.equal(nodeStatus(s, order, 'a', 'practice'), 'active');
  assert.equal(nodeStatus(s, order, 'a', 'quiz'), 'locked');
  assert.deepEqual(activeNode(s, order), { unitId: 'a', stage: 'practice' });
});

test('tahap tidak bisa dilompati', () => {
  const s = emptyState();
  const after = completeStage(s, order, 'a', 'quiz', d);
  assert.deepEqual(after.stages, {});
  assert.equal(after.streak.current, 0);
  assert.equal(dailyCount(after, d), 0);
});

test('unit terkunci atau tak dikenal tidak bisa diselesaikan', () => {
  assert.deepEqual(completeStage(emptyState(), order, 'b', 'learn', d).stages, {});
  assert.deepEqual(completeStage(emptyState(), order, 'zzz', 'learn', d).stages, {});
});

test('kuis selesai membuka unit berikutnya', () => {
  const s = finishUnit(emptyState(), 'a');
  assert.equal(unitStatus(s, order, 'a'), 'done');
  assert.equal(nodeStatus(s, order, 'a', 'quiz'), 'done');
  assert.equal(unitStatus(s, order, 'b'), 'active');
  assert.deepEqual(activeNode(s, order), { unitId: 'b', stage: 'learn' });
});

test('semua selesai: tidak ada titik aktif', () => {
  const s = finishUnit(finishUnit(emptyState(), 'a'), 'b');
  assert.equal(activeNode(s, order), null);
  assert.equal(unitStatus(s, order, 'b'), 'done');
});

test('resolveEntry menolak tahap terkunci, unit terkunci, unit tak dikenal', () => {
  const s = emptyState();
  assert.equal(resolveEntry(s, order, 'a', 'quiz'), null);
  assert.equal(resolveEntry(s, order, 'a', 'practice'), null);
  assert.equal(resolveEntry(s, order, 'b', 'learn'), null);
  assert.equal(resolveEntry(s, order, 'b', null), null);
  assert.equal(resolveEntry(s, order, 'a1-present-be', null), null);
});

test('resolveEntry menerima tahap aktif dan tahap yang sudah selesai', () => {
  const s = completeStage(emptyState(), order, 'a', 'learn', d);
  assert.equal(resolveEntry(s, order, 'a', 'practice'), 'practice');
  assert.equal(resolveEntry(s, order, 'a', 'learn'), 'learn');
});

test('resolveEntry tanpa permintaan memberi tahap berikutnya; learn bila unit selesai', () => {
  const one = completeStage(emptyState(), order, 'a', 'learn', d);
  assert.equal(resolveEntry(emptyState(), order, 'a', null), 'learn');
  assert.equal(resolveEntry(one, order, 'a', null), 'practice');
  assert.equal(resolveEntry(finishUnit(emptyState(), 'a'), order, 'a', null), 'learn');
});

test('mengulang tahap tidak menurunkan kemajuan', () => {
  const done = finishUnit(emptyState(), 'a');
  const again = completeStage(done, order, 'a', 'learn', d);
  assert.equal(again.stages.a, 3);
});

test('completeStage tidak mengubah keadaan lama', () => {
  const s = emptyState();
  completeStage(s, order, 'a', 'learn', d);
  assert.deepEqual(s, emptyState());
});

test('streak: hari pertama 1, hari yang sama tetap 1, besok 2, lewat sehari kembali 1, best 2', () => {
  let s = completeStage(emptyState(), order, 'a', 'learn', '2026-12-02');
  assert.equal(s.streak.current, 1);
  s = completeStage(s, order, 'a', 'practice', '2026-12-02');
  assert.equal(s.streak.current, 1);
  s = completeStage(s, order, 'a', 'quiz', '2026-12-03');
  assert.equal(s.streak.current, 2);
  s = completeStage(s, order, 'b', 'learn', '2026-12-05');
  assert.equal(s.streak.current, 1);
  assert.equal(s.streak.best, 2);
  assert.equal(s.streak.lastDay, '2026-12-05');
});

test('streak: melintasi akhir bulan dan akhir tahun', () => {
  let s = completeStage(emptyState(), order, 'a', 'learn', '2026-11-30');
  s = completeStage(s, order, 'a', 'practice', '2026-12-01');
  assert.equal(s.streak.current, 2);
  s = completeStage(emptyState(), order, 'a', 'learn', '2026-12-31');
  s = completeStage(s, order, 'a', 'practice', '2027-01-01');
  assert.equal(s.streak.current, 2);
});

test('streak: jam mundur tidak mengubah streak', () => {
  let s = completeStage(emptyState(), order, 'a', 'learn', '2026-12-02');
  s = completeStage(s, order, 'a', 'practice', '2026-12-03');
  const back = completeStage(s, order, 'a', 'quiz', '2026-11-20');
  assert.deepEqual(back.streak, s.streak);
  assert.equal(back.stages.a, 3);
  assert.equal(currentStreak(back, '2026-11-20'), 2);
});

test('currentStreak 0 setelah lewat sehari tanpa menulis keadaan', () => {
  const s = completeStage(emptyState(), order, 'a', 'learn', '2026-12-02');
  assert.equal(currentStreak(s, '2026-12-02'), 1);
  assert.equal(currentStreak(s, '2026-12-03'), 1);
  assert.equal(currentStreak(s, '2026-12-04'), 0);
  assert.equal(currentStreak(emptyState(), '2026-12-02'), 0);
});

test('dailyCount naik per tahap, termasuk ulangan, dan 0 di hari baru', () => {
  let s = completeStage(emptyState(), order, 'a', 'learn', d);
  s = completeStage(s, order, 'a', 'learn', d);
  assert.equal(dailyCount(s, d), 2);
  assert.equal(dailyCount(s, '2026-12-03'), 0);
  s = completeStage(s, order, 'a', 'practice', '2026-12-03');
  assert.equal(dailyCount(s, '2026-12-03'), 1);
});

test('unitPercent naik per tahap dan berhenti di 100', () => {
  let s = emptyState();
  assert.equal(unitPercent(s, 'a', ['a']), 0);
  s = completeStage(s, order, 'a', 'learn', d);
  assert.equal(unitPercent(s, 'a', ['a']), 33);
  s = completeStage(s, order, 'a', 'practice', d);
  assert.equal(unitPercent(s, 'a', ['a']), 67);
  assert.equal(unitPercent(finishUnit(emptyState(), 'a'), 'a', ['a']), 100);
});

test('addXp menambah dan tidak pernah mengurangi', () => {
  assert.equal(addXp(addXp(emptyState(), 10), 45).xp, 55);
  assert.equal(addXp(emptyState(), -5).xp, 0);
  assert.equal(addXp(emptyState(), Number.NaN).xp, 0);
});

test('parseState: null, "x", "{}", versi lain, stages negatif → emptyState()', () => {
  const valid = finishUnit(emptyState(), 'a');
  const broken: (string | null)[] = [
    null,
    '',
    'x',
    '{}',
    '[]',
    'null',
    JSON.stringify({ ...valid, v: 2 }),
    JSON.stringify({ ...valid, stages: { a: -1 } }),
    JSON.stringify({ ...valid, stages: { a: 4 } }),
    JSON.stringify({ ...valid, stages: { a: 1.5 } }),
    JSON.stringify({ ...valid, stages: [] }),
    JSON.stringify({ ...valid, xp: '10' }),
    JSON.stringify({ ...valid, xp: -1 }),
    JSON.stringify({ ...valid, streak: null }),
    JSON.stringify({ ...valid, streak: { current: 1, best: 1, lastDay: 'kemarin' } }),
    JSON.stringify({ ...valid, daily: { day: d } }),
  ];
  for (const raw of broken) assert.deepEqual(parseState(raw), emptyState(), `raw: ${raw}`);
});

test('parseState: keadaan sah dikembalikan utuh', () => {
  const valid = addXp(finishUnit(emptyState(), 'a'), 55);
  assert.deepEqual(parseState(JSON.stringify(valid)), valid);
});

test('pertanyaan awal tidak diulang sesudah target dipilih, juga kalau berhenti di Materi pertama', () => {
  assert.equal(answeredIntro(emptyState()), false);
  assert.equal(answeredIntro(setGoalUnits(emptyState(), 1)), true);
  assert.equal(answeredIntro(completeStage(emptyState(), order, 'a', 'learn', d)), true);
});

test('hasStarted', () => {
  assert.equal(hasStarted(emptyState()), false);
  assert.equal(hasStarted(completeStage(emptyState(), order, 'a', 'learn', d)), true);
});

test('dayKey memakai tanggal lokal dengan nol di depan', () => {
  assert.equal(dayKey(new Date(2026, 0, 5, 23, 59)), '2026-01-05');
  assert.equal(dayKey(new Date(2026, 11, 31, 0, 0)), '2026-12-31');
});

test('parseStars: null, larik, atau catatan rusak tidak membuat peta macet', () => {
  assert.deepEqual(parseStars(null), {});
  assert.deepEqual(parseStars('x'), {});
  assert.deepEqual(parseStars([1, 2]), {});
  assert.deepEqual(parseStars({ a: { stars_earned: 2 }, b: null, c: { stars_earned: 'x' }, d: { stars_earned: 9 } }), {
    a: 2,
  });
});

test('parseState: keadaan lama tanpa goalUnits tetap utuh', () => {
  const old = { ...emptyState(), xp: 40, stages: { 'present-1': 3 } };
  const s = parseState(JSON.stringify(old));
  assert.equal(s.xp, 40);
  assert.equal(s.stages['present-1'], 3);
  assert.equal(dailyGoal(s), 3);
});

test('parseState: goalUnits rusak jatuh ke default tanpa menghapus progress', () => {
  for (const bad of [0, 7, '2', null, 1.5]) {
    const s = parseState(JSON.stringify({ ...emptyState(), xp: 40, goalUnits: bad }));
    assert.equal(s.xp, 40);
    assert.equal(dailyGoal(s), 3);
  }
});

test('parseState: goalUnits sah ikut terbaca', () => {
  assert.equal(dailyGoal(parseState(JSON.stringify({ ...emptyState(), goalUnits: 3 }))), 9);
});

test('setGoalUnits: 2 unit berarti 6 langkah; nilai tak sah diabaikan', () => {
  const s = setGoalUnits(emptyState(), 2);
  assert.equal(dailyGoal(s), 6);
  assert.equal(setGoalUnits(s, 9), s);
});

test('completeStage mempertahankan goalUnits', () => {
  const s = completeStage(setGoalUnits(emptyState(), 2), order, 'a', 'learn', d);
  assert.equal(dailyGoal(s), 6);
});

test('isFirstStageToday: benar sebelum tahap pertama hari itu, salah sesudahnya, benar lagi esoknya', () => {
  assert.equal(isFirstStageToday(emptyState(), '2026-12-04'), true);
  const s = completeStage(emptyState(), order, 'a', 'learn', '2026-12-04');
  assert.equal(isFirstStageToday(s, '2026-12-04'), false);
  assert.equal(isFirstStageToday(s, '2026-12-05'), true);
});

test('unitPercent mengabaikan catatan lama untuk unit yang belum punya isi', () => {
  const s = { ...emptyState(), stages: { a: 3, gone: 3 } };
  assert.equal(unitPercent(s, 'gone', ['a']), 0);
});

test('progress lama: hari belajar diambil dari rekor streak, yang lain tidak berubah', () => {
  const old = { v: 1, stages: { a: 3, b: 1 }, xp: 120, streak: { current: 2, best: 5, lastDay: '2026-12-20' }, daily: { day: null, count: 0 } };
  const s = parseState(JSON.stringify(old));
  assert.deepEqual(s.learnDays, { count: 5, last: '2026-12-20' });
  assert.deepEqual(s.stages, { a: 3, b: 1 });
  assert.equal(s.xp, 120);
});

test('bidang baru yang rusak dikosongkan sendiri tanpa menghapus bagian yang selesai', () => {
  const s = parseState(JSON.stringify({ ...finishUnit(emptyState(), 'a'), kampung: [1], warung: 'x', auto: 'ya', learnDays: -1 }));
  assert.equal(s.stages.a, 3);
  assert.deepEqual([s.kampung, s.warung, s.auto], [undefined, undefined, undefined]);
  assert.deepEqual(s.learnDays, { count: 1, last: d }); // rusak berarti diisi ulang dari rekor streak
});

test('hari belajar naik sekali sehari dan tidak pernah turun', () => {
  const s = ['2027-01-02', '2027-01-02', '2027-01-09', '2027-01-03'].reduce(touchDay, emptyState());
  assert.deepEqual(s.learnDays, { count: 2, last: '2027-01-09' });
});

test('lanjut otomatis mati bila gerak dikurangi, kecuali dipilih', () => {
  assert.equal(autoAdvance(emptyState(), false), true);
  assert.equal(autoAdvance(emptyState(), true), false);
  assert.equal(autoAdvance(setAuto(emptyState(), true), true), true);
  assert.equal(autoAdvance(setAuto(emptyState(), false), false), false);
});

test('ulangan berarti bagian itu sudah selesai, walau unitnya belum', () => {
  const s = completeStage(emptyState(), ['a'], 'a', 'learn', '2027-01-02');
  assert.equal(isReplay(s, 'a', 'learn'), true);
  assert.equal(isReplay(s, 'a', 'practice'), false);
});

test('bidang baru yang sah ikut terbaca', () => {
  const s = {
    ...setAuto(finishUnit(emptyState(), 'a'), false),
    kampung: { a: 'bola' },
    warung: { day: d, done: ['q1'] },
  };
  assert.deepEqual(parseState(JSON.stringify(s)), s);
});

test('menyelesaikan bagian menghitung hari belajar', () => {
  assert.deepEqual(completeStage(emptyState(), order, 'a', 'learn', d).learnDays, { count: 1, last: d });
});

test('isi bidang baru yang rusak juga dikosongkan', () => {
  const read = (patch: object) => parseState(JSON.stringify({ ...finishUnit(emptyState(), 'a'), ...patch }));
  assert.equal(read({ kampung: { a: 1 } }).kampung, undefined);
  assert.equal(read({ warung: { day: 'x', done: [] } }).warung, undefined);
  assert.equal(read({ warung: { day: d, done: [1] } }).warung, undefined);
  assert.deepEqual(read({ learnDays: { count: 3, last: 'x' } }).learnDays, { count: 1, last: d });
});
