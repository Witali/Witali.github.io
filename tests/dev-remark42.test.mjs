import test from 'node:test';
import assert from 'node:assert/strict';
import { loginOptions } from '../scripts/dev-remark42.mjs';

test('the default preview uses local identities only', () => {
  assert.deepEqual(loginOptions(), { AUTH_DEV: 'true', AUTH_ANON: 'true' });
});

test('multiple social providers can be enabled without guest or dev access', () => {
  const options = loginOptions([
    'AUTH_GITHUB_CID=example-id', 'AUTH_GITHUB_CSEC=example-value',
    'AUTH_GOOGLE_CID=other-id', 'AUTH_GOOGLE_CSEC="test#value"',
  ].join('\n'));
  assert.deepEqual(Object.keys(options).sort(), [
    'AUTH_GITHUB_CID', 'AUTH_GITHUB_CSEC', 'AUTH_GOOGLE_CID', 'AUTH_GOOGLE_CSEC',
  ]);
  assert.equal(options.AUTH_GOOGLE_CSEC, 'test#value');
});

test('a social preview rejects incomplete pairs and overrides without echoing values', () => {
  const valid = 'AUTH_GITHUB_CID=id\nAUTH_GITHUB_CSEC=sample\n';
  for (const entry of ['', 'AUTH_GOOGLE_CID=sample', 'AUTH_YANDEX_CSEC=sample', valid + 'AUTH_DEV=true',
    valid + 'REMARK_ADDRESS=sample', valid + 'AUTH_DISCORD_CID=sample\nAUTH_DISCORD_CSEC=']) {
    assert.throws(() => loginOptions(entry), error => /OAuth|Both/.test(error.message) && !/sample/.test(error.message));
  }
});
