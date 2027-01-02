import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assertSignedOut, authFailure, validateCredentials } from '../src/lib/authForm.ts';

test('validateCredentials: kosong dan salah bentuk', () => {
  assert.deepEqual(validateCredentials('', ''), { email: 'required', password: 'required' });
  assert.deepEqual(validateCredentials('   ', '12345678'), { email: 'required' });
  assert.equal(validateCredentials('a@b', '12345678').email, 'invalid');
  assert.equal(validateCredentials('a b@c.co', '12345678').email, 'invalid');
});

test('validateCredentials: spasi di ujung email dipangkas, password minimal 8', () => {
  assert.deepEqual(validateCredentials(' a@b.co ', '12345678'), {});
  assert.deepEqual(validateCredentials('a@b.co', '1234567'), { password: 'short' });
});

test('authFailure memetakan kode Supabase', () => {
  assert.equal(authFailure({ code: 'user_already_exists' }), 'exists');
  assert.equal(authFailure({ code: 'invalid_credentials' }), 'wrong');
  assert.equal(authFailure({ code: 'email_not_confirmed' }), 'unconfirmed');
  assert.equal(authFailure({ code: 'over_email_send_rate_limit' }), 'rate');
  assert.equal(authFailure({ status: 429 }), 'rate');
  assert.equal(authFailure({ code: 'weak_password' }), 'weak');
});

test('authFailure: jaringan putus, kode yang sudah dipetakan, dan yang tak dikenal', () => {
  assert.equal(authFailure(new TypeError('Failed to fetch')), 'network');
  assert.equal(authFailure(new Error('exists')), 'exists');
  assert.equal(authFailure({}), 'unknown');
  assert.equal(authFailure(null), 'unknown');
});

test('keluar yang ditolak server tidak dianggap berhasil', () => {
  // `signOut` Supabase tidak melempar: galatnya dikembalikan, dan sesinya tetap tersimpan.
  assert.throws(() => assertSignedOut({ error: new TypeError('Failed to fetch') }), /network/);
  assert.doesNotThrow(() => assertSignedOut({ error: null }));
});
