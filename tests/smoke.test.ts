import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateStars } from '../src/lib/starCalculator.ts';

test('node menjalankan TypeScript repo: tanpa salah dapat 3 bintang', () => {
  assert.equal(calculateStars(0, 4).stars, 3);
});
