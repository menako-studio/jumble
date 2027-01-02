import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hasSheet } from '../src/components/map/openOnce.ts';

test('hanya lembar yang terbuka yang menahan ketukan dan menerima tutup', () => {
  for (const search of ['?profil=1', '?pilih=present-1', '?hari-ini=1', '?fbclid=x&profil=1']) {
    assert.equal(hasSheet(search), true, search);
  }
  for (const search of ['', '?fbclid=x', '?error=access_denied&error_code=otp_expired', '?profilku=1']) {
    assert.equal(hasSheet(search), false, search);
  }
});
