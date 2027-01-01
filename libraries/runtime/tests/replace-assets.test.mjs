import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import os from 'node:os';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { replaceApplicationAssets } from '../src/lifecycle/replace-assets.ts';

function fixture(t) {
  const root = mkdtempSync(path.join(os.tmpdir(), 'voyzu-replace-assets-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(path.join(root, 'libraries', 'runtime'), { recursive: true });
  const config = { authenticatingApplication: '@example/catalog', applications: [], voyzu: { frameworkLibraries: ['runtime'] } };
  for (const name of ['catalog', 'other', 'omitted', 'no-assets']) {
    const directory = path.join(root, 'applications', name);
    const destination = path.join(root, 'host', 'public', '@example', name);
    mkdirSync(path.join(directory, 'assets'), { recursive: true });
    mkdirSync(destination, { recursive: true });
    writeFileSync(path.join(directory, 'package.json'), JSON.stringify({ name: '@example/' + name, version: '1.0.0', type: 'module' }));
    writeFileSync(path.join(directory, 'application.ts'), `export default { ${name === 'no-assets' ? '' : "publicAssets: './assets',"} install() { throw new Error('Install must not run'); } };`);
    writeFileSync(path.join(directory, 'assets', 'new.txt'), name);
    writeFileSync(path.join(destination, 'stale.txt'), name);
    config.applications.push({ entry: './applications/' + name + '/application.ts', ...(name === 'omitted' ? { omit: true } : {}) });
  }
  writeFileSync(path.join(root, 'package.json'), JSON.stringify({ type: 'module', workspaces: ['applications/*'] }));
  writeFileSync(path.join(root, 'voyzu.project.json'), JSON.stringify(config));
  writeFileSync(path.join(root, 'tsconfig.json'), '{}');
  return { root, config: JSON.stringify(config), publicRoot: path.join(root, 'host', 'public', '@example') };
}

test('replace-assets refreshes all enabled applications and removes stale assets only', async t => {
  const f = fixture(t);
  await replaceApplicationAssets(f.root);
  for (const name of ['catalog', 'other']) {
    assert.equal(readFileSync(path.join(f.publicRoot, name, 'new.txt'), 'utf8'), name);
    assert.equal(existsSync(path.join(f.publicRoot, name, 'stale.txt')), false);
  }
  assert.equal(existsSync(path.join(f.publicRoot, 'no-assets')), false);
  assert.equal(readFileSync(path.join(f.publicRoot, 'omitted', 'stale.txt'), 'utf8'), 'omitted');
  assert.equal(readFileSync(path.join(f.root, 'voyzu.project.json'), 'utf8'), f.config);
  assert.equal(existsSync(path.join(f.root, '.generated')), false);
  assert.equal(existsSync(path.join(f.root, 'app-data')), false);
});

test('replace-assets for one application leaves other applications and registration unchanged', async t => {
  const f = fixture(t);
  await replaceApplicationAssets(f.root, '@example/omitted');
  assert.equal(readFileSync(path.join(f.publicRoot, 'omitted', 'new.txt'), 'utf8'), 'omitted');
  assert.equal(existsSync(path.join(f.publicRoot, 'omitted', 'stale.txt')), false);
  assert.equal(readFileSync(path.join(f.publicRoot, 'catalog', 'stale.txt'), 'utf8'), 'catalog');
  assert.equal(readFileSync(path.join(f.root, 'voyzu.project.json'), 'utf8'), f.config);
});
