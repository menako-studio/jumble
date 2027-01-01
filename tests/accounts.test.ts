import { test } from 'node:test';
import assert from 'node:assert/strict';
import { accountsAvailable } from '../src/lib/accounts.ts';

test('akun hanya ditawarkan bila layanan tersambung atau saat pengembangan', () => {
  assert.equal(accountsAvailable({ configured: true, dev: false }), true);
  assert.equal(accountsAvailable({ configured: false, dev: true }), true);
  assert.equal(accountsAvailable({ configured: false, dev: false }), false);
});
