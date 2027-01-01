import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import ts from 'typescript';
import { authenticationLoader } from '../src/composition/authentication-loader.ts';

function fixture(t, source, authenticate) {
  const root = mkdtempSync(path.join(os.tmpdir(), 'voyzu-auth-loader-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const entry = path.join(root, 'application.ts');
  writeFileSync(entry, source);
  const directory = path.join(root, '.generated', 'auth');
  mkdirSync(directory, { recursive: true });
  const loader = authenticationLoader({ entry, definition: { authenticate } }, directory);
  assert.deepEqual(ts.createSourceFile('auth.ts', 'const load = ' + loader, ts.ScriptTarget.Latest, true).parseDiagnostics, []);
  return loader;
}

const authenticate = async () => null;

test('imported authenticate is loaded without application routes', t => {
  const loader = fixture(t, `
import { authenticate as verify } from './modules/authentication';
export default { authenticate: verify, pageRouting: {} };
`, authenticate);
  assert.equal(loader, '() => import("../../modules/authentication").then(module => module["authenticate"])');
  assert.ok(!loader.includes('import("../../application")'));
});

test('shorthand authenticate in a named application definition loads directly', t => {
  const loader = fixture(t, `
import { authenticate } from './modules/authentication';
const definition = { authenticate };
export default definition;
`, authenticate);
  assert.equal(loader, '() => import("../../modules/authentication").then(module => module["authenticate"])');
});

test('inline authenticate loads the exported function from the application', t => {
  const loader = fixture(t, 'export default { authenticate: async () => null };', authenticate);
  assert.equal(loader, '() => import("../../application").then(module => module.default.authenticate!)');
});
