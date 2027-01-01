import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import os from 'node:os';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { replacePublicAssets } from '../src/lifecycle/public-assets.ts';
import logoApplication from '../../../applications/voyzu-logo/application.ts';
import { descriptors } from '../src/project/applications.ts';

test('project configuration validates its current properties and selects applications', () => {
  const root = mkdtempSync(path.join(os.tmpdir(), 'voyzu-project-config-'));
  try {
    mkdirSync(path.join(root, 'libraries', 'runtime'), { recursive: true });
    writeFileSync(path.join(root, 'package.json'), JSON.stringify({ name: 'example', version: '1.0.0' }));
    const directory = path.join(root, 'applications', 'example');
    mkdirSync(directory, { recursive: true });
    writeFileSync(path.join(directory, 'package.json'), JSON.stringify({ name: '@example/app', version: '1.0.0' }));
    writeFileSync(path.join(directory, 'application.ts'), 'export default {}');
    const app = { entry: './applications/example/application.ts' };
    const config = { authenticatingApplication: '@example/app', applications: [app], voyzu: { frameworkLibraries: ['runtime'], future: true } };
    assert.deepEqual(descriptors(root, config).map(item => item.name), ['@example/app']);
    assert.deepEqual(descriptors(root, { ...config, applications: [{ ...app, omit: true }] }), []);
    assert.deepEqual(descriptors(root, { ...config, meta: { sourceProfile: 'profiles/example.json', timeCreated: new Date().toISOString() } }).map(item => item.name), ['@example/app']);
    assert.deepEqual(descriptors(root, { ...config, composedFromProfile: 'profiles/example.json' }).map(item => item.name), ['@example/app']);
    assert.deepEqual(descriptors(root, { ...config, uiSurfaceProvider: '@example/app', logo: '/branding/logo.svg' }).map(item => item.name), ['@example/app']);
    assert.throws(() => descriptors(root, { ...config, uiSurfaceProvider: '@example/missing' }), /UI Surface provider must be an enabled application/);
    assert.throws(() => descriptors(root, { ...config, uiSurfaceProvider: '@example/app', applications: [{ ...app, omit: true }] }), /UI Surface provider must be an enabled application/);
    for (const logo of ['//external.example/logo.svg', 'branding/logo.svg', '/foo/../logo.svg', 4, '']) assert.throws(() => descriptors(root, { ...config, logo }), /logo must be a site-relative/);
    assert.throws(() => descriptors(root, { ...config, voyzu: undefined }), /voyzu.frameworkLibraries: must be a non-empty array/);
    assert.throws(() => descriptors(root, { ...config, voyzu: { frameworkLibraries: ['runtime', 'runtime'] } }), /duplicate library dependency/);
    assert.throws(() => descriptors(root, { ...config, voyzu: { frameworkLibraries: ['../runtime'] } }), /must be a non-empty array/);
    assert.throws(() => descriptors(root, { ...config, voyzu: { frameworkLibraries: ['missing'] } }), /required project library libraries\/missing/);
    writeFileSync(path.join(directory, 'package.json'), JSON.stringify({ name: '@example/app', version: '1.0.0', voyzu: { libraries: ['docs'] } }));
    assert.throws(() => descriptors(root, config), /required project library libraries\/docs/);
    mkdirSync(path.join(root, 'libraries', 'docs'));
    assert.deepEqual(descriptors(root, config).map(item => item.name), ['@example/app']);
    assert.throws(() => descriptors(root, { ...config, unknownProperty: {} }), /Project configuration: unknown property unknownProperty/);
    assert.throws(() => descriptors(root, { ...config, applications: [{ ...app, unknownProperty: true }] }), /Application configuration: unknown property unknownProperty/);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('applications are selected and ordered only by the project configuration', () => {
  const root = mkdtempSync(path.join(os.tmpdir(), 'voyzu-project-order-'));
  try {
    mkdirSync(path.join(root, 'libraries', 'runtime'), { recursive: true });
    writeFileSync(path.join(root, 'package.json'), JSON.stringify({ name: 'example', version: '1.0.0' }));
    for (const name of ['first', 'second', 'unrelated']) {
      const directory = path.join(root, 'applications', name);
      mkdirSync(directory, { recursive: true });
      writeFileSync(path.join(directory, 'package.json'), JSON.stringify({
        name: '@example/' + name,
        version: '1.0.0',
        // A retired declaration must neither reorder nor add applications.
        ...(name === 'first' ? { voyzu: { dependencies: ['@example/second', '@example/unrelated'] } } : {}),
      }));
      writeFileSync(path.join(directory, 'application.ts'), 'export default {}');
    }
    const applications = ['first', 'second', 'unrelated'].map(name => ({
      entry: './applications/' + name + '/application.ts', ...(name === 'unrelated' ? { omit: true } : {}),
    }));
    const config = { authenticatingApplication: '@example/first', applications, voyzu: { frameworkLibraries: ['runtime'] } };
    const selected = descriptors(root, config);
    assert.deepEqual(selected.map(app => app.name), ['@example/first', '@example/second']);
    assert.ok(selected.every(app => !Object.hasOwn(app, 'requires')));
    assert.deepEqual(descriptors(root, { ...config, applications: [applications[0]] }).map(app => app.name), ['@example/first']);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('all shipped profiles install the asset-only Voyzu logo at the configured URL', () => {
  const project = fileURLToPath(new URL('../../../', import.meta.url));
  const directory = path.join(project, 'applications', 'voyzu-logo');
  const root = mkdtempSync(path.join(os.tmpdir(), 'voyzu-logo-'));
  const app = { name: '@voyzu/voyzu-logo', directory };
  try {
    assert.deepEqual(logoApplication, { publicAssets: './public-assets' });
    replacePublicAssets(root, app, logoApplication);
    for (const profile of ['get-started', 'kitchen-sink', 'website', 'development', 'internalDev']) {
      const config = JSON.parse(readFileSync(path.join(project, 'profiles', profile + '.json'), 'utf8'));
      assert.equal(config.uiSurfaceProvider, config.authenticatingApplication);
      assert.ok(config.applications.some(entry => entry.entry === './applications/voyzu-logo/application.ts' && !entry.omit));
      assert.equal(config.logo, '/@voyzu/voyzu-logo/voyzu_logo.svg');
      assert.deepEqual(readFileSync(path.join(root, 'host', 'public', config.logo.slice(1))), readFileSync(path.join(directory, 'public-assets', 'voyzu_logo.svg')));
    }
  } finally { rmSync(root, { recursive: true, force: true }); }
});
