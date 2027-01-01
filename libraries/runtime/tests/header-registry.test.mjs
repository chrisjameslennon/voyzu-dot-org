import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import ts from 'typescript';
import os from 'node:os';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { headerRegistry } from '../src/composition/header-registry.ts';

test('header registry lazily generates navigation headers and all provider overrides', () => {
  const directory = mkdtempSync(path.join(os.tmpdir(), 'voyzu-registry-'));
  try {
    mkdirSync(path.join(directory, 'components'));
    const slots = ['topNav', 'developerNav', 'settings', 'help', 'user'];
    const loaders = Object.fromEntries(slots.map(slot => [slot, () => { throw new Error('must not load at compose time'); }]));
    writeFileSync(path.join(directory, 'application.ts'), `
import { loadHeader } from './loaders';
const loadUser = () => import('./components/user').then(m => m.Component);
export default { uiSurface: {
  navigation: { topNav: [{ label: 'App', routeId: 'app.home', leftNavHeader: loadHeader }] },
  overrides: {
    ${slots.filter(slot => slot !== 'user').map(slot => slot + ": () => import('./components/" + slot + "').then(m => m.Component)").join(', ')},
    user: loadUser,
  },
}};
`);
    writeFileSync(path.join(directory, 'loaders.ts'), "export const loadHeader = () => import('./components/Header').then(m => m.Component);");
    for (const component of [...slots, 'Header']) writeFileSync(path.join(directory,'components',component + '.tsx'), 'export function Component() { return null; }');
    const registry = headerRegistry([{ name: '@example/provider', directory, definition: { uiSurface: {
      navigation: { topNav: [{label:'App',routeId:'app.home',leftNavHeader:loaders.user}] },
      overrides: loaders,
    }} }], path.join(directory, '.generated','navigation'));
    assert.deepEqual(registry.keys, ['@example/provider:topNav:app.home']);
    for (const name of ['Header','TopNav','DeveloperNav','Settings','Help','User']) assert.match(registry.source, new RegExp('export function Application' + name));
    for (const name of [...slots, 'Header']) assert.match(registry.source, new RegExp('components/' + name));
    assert.doesNotMatch(registry.source, /\.tsx["']/);
    assert.deepEqual(ts.createSourceFile('headers.tsx', registry.source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX).parseDiagnostics, []);
  } finally { rmSync(directory, { recursive: true, force: true }); }
});

test('applications without overrides or headers do not need UI loaders', () => {
  const directory = mkdtempSync(path.join(os.tmpdir(), 'voyzu-registry-'));
  try {
    const registry = headerRegistry([{ name:'@example/app',directory,definition:{} }], directory);
    assert.deepEqual(registry.keys, []);
    for (const name of ['TopNav','DeveloperNav','Settings','Help','User']) assert.doesNotMatch(registry.source, new RegExp('<' + name + 'Component'));
  } finally { rmSync(directory, { recursive: true, force: true }); }
});
