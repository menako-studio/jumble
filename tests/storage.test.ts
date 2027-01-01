import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readItem, removeItem, writeItem } from '../src/lib/safeStorage.ts';

test('penyimpanan yang diblokir tidak menjatuhkan aplikasi', () => {
  const blocked = () => { throw new Error('blocked'); };
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: blocked, setItem: blocked, removeItem: blocked } });
  assert.equal(readItem('x'), null);
  assert.equal(writeItem('x', '1'), false);
  assert.doesNotThrow(() => removeItem('x'));
});

test('localStorage yang melempar saat disentuh juga tidak menjatuhkan aplikasi', () => {
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, get() { throw new Error('SecurityError'); } });
  assert.equal(readItem('x'), null);
  assert.equal(writeItem('x', '1'), false);
  assert.doesNotThrow(() => removeItem('x'));
});
