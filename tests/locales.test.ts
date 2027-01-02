import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

function keys(node: object, path: string): string[] {
  return Object.entries(node).flatMap(([key, value]) =>
    typeof value === 'object' ? keys(value, `${path}.${key}`) : [`${path}.${key}`.replace(/_(one|other)$/, '')],
  );
}

const learnKeys = (lang: string) => {
  const { learn } = JSON.parse(readFileSync(`src/locales/${lang}/translation.json`, 'utf8'));
  return [...new Set(keys(learn, 'learn'))].sort();
};

test('teks antarmuka belajar lengkap di kedua bahasa', () => {
  assert.deepEqual(learnKeys('id'), learnKeys('en'));
});

test('"Katanya" tidak dipakai untuk kata-kata anak, karena terbaca "kata orang"', () => {
  assert.doesNotMatch(readFileSync('src/locales/id/translation.json', 'utf8'), /(?<!-)\bkatanya\b/i);
});
