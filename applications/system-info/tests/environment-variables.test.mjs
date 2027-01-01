import test from 'node:test';
import assert from 'node:assert/strict';
import { formatEnvironmentVariables, redactEnvironmentValue } from '../modules/system-info/server/lib/system-info.formatter.ts';

test('redacts the middle of Voyzu environment values proportionally', () => {
  assert.equal(redactEnvironmentValue('abcde'), 'a***e');
  assert.equal(redactEnvironmentValue('abcdefghijklmnopqrst'), 'abc**************rst');
  assert.equal(redactEnvironmentValue('ab'), '**');
  assert.equal(redactEnvironmentValue('x'), '*');
  assert.equal(redactEnvironmentValue(''), '');
});

test('shows selected environment variables without exposing unrelated ones', () => {
  const items = formatEnvironmentVariables({
    VOYZU_DATABASE_URL: 'abcde',
    VERCEL: '1',
    VERCEL_OIDC_TOKEN: 'abcdefghijklmnopqrst',
    NODE_ENV: 'development',
    NEXT_RUNTIME: 'nodejs',
    NEXT_PUBLIC_SITE: 'example',
    NEXT_SERVER_ACTIONS_ENCRYPTION_KEY: 'secret',
    REACT_APP_MODE: 'demo',
    REACT_PRIVATE_TOKEN: 'abcde',
    CHROME_EXECUTABLE_PATH: '/usr/bin/chromium',
    AWS_SECRET_ACCESS_KEY: 'secret',
  });
  const values = Object.fromEntries(items.map(({label, value}) => [label, value]));
  assert.deepEqual(values, {
    CHROME_EXECUTABLE_PATH: '/usr/bin/chromium',
    NODE_ENV: 'development',
    VERCEL: '*',
    VERCEL_OIDC_TOKEN: 'abc**************rst',
    VOYZU_DATABASE_URL: 'a***e',
  });
});

test('shows missing browser override and Node environment as not set', () => {
  assert.deepEqual(formatEnvironmentVariables({}).map(({label, value}) => [label, value]), [
    ['CHROME_EXECUTABLE_PATH', 'Not set'],
    ['NODE_ENV', 'Not set'],
  ]);
});
