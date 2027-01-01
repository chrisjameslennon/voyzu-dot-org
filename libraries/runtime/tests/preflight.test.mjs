import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { validateInstallation } from '../src/lifecycle/preflight.ts';

test('installation preflight checks nested SQL only in selected install folders', () => {
  const root = mkdtempSync(path.join(tmpdir(), 'voyzu-preflight-'));
  const previous = process.env.VOYZU_DATABASE_URL;
  try {
    delete process.env.VOYZU_DATABASE_URL;
    const app = path.join(root, 'app');
    const other = path.join(root, 'other');
    mkdirSync(path.join(app, 'install', 'nested'), { recursive: true });
    mkdirSync(other);
    writeFileSync(path.join(other, 'outside.sql'), '');
    assert.doesNotThrow(() => validateInstallation(root, [other, app]));
    writeFileSync(path.join(app, 'install', 'nested', 'schema.sql'), '');
    assert.doesNotThrow(() => validateInstallation(root, [other]));
    assert.throws(() => validateInstallation(root, [app]), /Environment variable VOYZU_DATABASE_URL is not present/);
    process.env.VOYZU_DATABASE_URL = '   ';
    assert.throws(() => validateInstallation(root, [app]), /VOYZU_DATABASE_URL/);
    delete process.env.VOYZU_DATABASE_URL;
    writeFileSync(path.join(root, '.env.local'), 'VOYZU_DATABASE_URL=postgresql://user@localhost/db\n');
    assert.doesNotThrow(() => validateInstallation(root, [app]));
  } finally {
    if (previous === undefined) delete process.env.VOYZU_DATABASE_URL;
    else process.env.VOYZU_DATABASE_URL = previous;
    rmSync(root, { recursive: true, force: true });
  }
});
