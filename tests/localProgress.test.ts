import { test } from 'node:test';
import assert from 'node:assert/strict';

const KEY = 'jumble_completed_lessons';
const record = (id: string, stars: number) => ({ lesson_id: id, stars_earned: stars, synced: false, completed_at: '2026-12-02T00:00:00.000Z' });

/** Memasang localStorage tiruan. `full` membuat setiap penulisan gagal, seperti kuota habis. */
function fakeStorage(start: Record<string, string>, full = false): Map<string, string> {
  const data = new Map(Object.entries(start));
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => {
        if (full) throw new Error('QuotaExceededError');
        data.set(k, v);
      },
      removeItem: (k: string) => data.delete(k),
    },
  });
  return data;
}

Object.defineProperty(globalThis, 'window', { configurable: true, value: new EventTarget() });
const { saveUnitStars } = await import('../src/learn/storage.ts');
const { getLocalProgress } = await import('../src/lib/localProgress.ts');

test('penyimpanan penuh tidak menghapus bintang yang sudah ada', () => {
  const before = JSON.stringify({ 'present-1': record('present-1', 3) });
  const data = fakeStorage({ [KEY]: before }, true);
  assert.doesNotThrow(() => saveUnitStars('present-2', 2));
  assert.equal(data.get(KEY), before);
});

test('catatan bintang yang rusak tidak menghalangi bintang baru', () => {
  for (const broken of ['null', '5', '"x"', '[]', '{rusak']) {
    const data = fakeStorage({ [KEY]: broken });
    assert.doesNotThrow(() => saveUnitStars('present-1', 2), broken);
    assert.equal(JSON.parse(data.get(KEY)!)['present-1'].stars_earned, 2, broken);
  }
});

test('bintang terbaik dipertahankan saat unit diulang', () => {
  const data = fakeStorage({ [KEY]: JSON.stringify({ 'present-1': record('present-1', 3) }) });
  saveUnitStars('present-1', 1);
  assert.equal(JSON.parse(data.get(KEY)!)['present-1'].stars_earned, 3);
});

test('satu catatan kosong tidak ikut terbaca dan tidak mengganggu yang lain', () => {
  fakeStorage({ [KEY]: JSON.stringify({ a: record('a', 3), x: null, b: record('b', 2) }) });
  assert.deepEqual(Object.keys(getLocalProgress()), ['a', 'b']);
});
