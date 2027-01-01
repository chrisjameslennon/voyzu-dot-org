import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import os from 'node:os';
import { Pool } from 'pg';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';

const { listApplicationScripts, runApplicationScript } = await import('../src/lifecycle/scripts.ts');

function fixture() {
  const projectRoot=mkdtempSync(path.join(os.tmpdir(),'voyzu-script-'));
  const appRoot=path.join(projectRoot,'applications','catalog');
  mkdirSync(path.join(appRoot,'scripts'),{recursive:true});
  writeFileSync(path.join(projectRoot,'package.json'),JSON.stringify({
    name:'test-project',type:'module',workspaces:['applications/*'],
  }));
  writeFileSync(path.join(projectRoot,'voyzu.project.json'),JSON.stringify({
    authenticatingApplication:'@example/catalog',
    applications:[{entry:'./applications/catalog/application.ts'}],
  }));
  writeFileSync(path.join(appRoot,'package.json'),JSON.stringify({
    name:'@example/catalog',version:'0.2.0',type:'module',
  }));
  writeFileSync(path.join(appRoot,'application.ts'),`
export default { scripts: './scripts' };
`);
  const script=path.join(appRoot,'scripts','seed-products.ts');
  writeFileSync(script,`
import fs from 'node:fs';
import path from 'node:path';
export const run = async (ctx: {
  projectRoot: string;
  applicationRoot: string;
  name: string;
  scriptName: string;
  args: string[];
}) => {
  fs.writeFileSync(path.join(ctx.projectRoot,'result.json'),
    JSON.stringify({ ...ctx, cwd: process.cwd(), env: process.env.VOYZU_SCRIPT_TEST }));
};
`);
  writeFileSync(path.join(projectRoot,'.env'),'VOYZU_SCRIPT_TEST=loaded-from-project-env\n');
  return {projectRoot,appRoot,script};
}

test('named script runner loads a TypeScript module, environment and typed context', async () => {
  const f=fixture();
  try {
    assert.deepEqual(await listApplicationScripts(f.projectRoot,'@example/catalog'),['seed-products']);
    await runApplicationScript(f.projectRoot,'@example/catalog','seed-products',['--force']);
    const result=JSON.parse(readFileSync(path.join(f.projectRoot,'result.json'),'utf8'));
    assert.equal(result.projectRoot,f.projectRoot);
    assert.equal(result.applicationRoot,f.appRoot);
    assert.equal(result.name,'@example/catalog');
    assert.equal(result.scriptName,'seed-products');
    assert.deepEqual(result.args,['--force']);
    assert.equal(result.cwd,f.appRoot);
    assert.equal(result.env,'loaded-from-project-env');
  } finally {
    rmSync(f.projectRoot,{recursive:true,force:true});
    delete process.env.VOYZU_SCRIPT_TEST;
  }
});

test('script module must have exactly one runtime export named run', async () => {
  const f=fixture();
  try {
    writeFileSync(f.script,`
export const extra = true;
export const run = async () => {};
`);
    await assert.rejects(
      runApplicationScript(f.projectRoot,'@example/catalog','seed-products'),
      /exactly one runtime export named run/,
    );
  } finally {
    rmSync(f.projectRoot,{recursive:true,force:true});
    delete process.env.VOYZU_SCRIPT_TEST;
  }
});

test('runner rejects path traversal and unknown named scripts', async () => {
  const f=fixture();
  try {
    await assert.rejects(
      runApplicationScript(f.projectRoot,'@example/catalog','../outside'),
      /Invalid script name/,
    );
    await assert.rejects(
      runApplicationScript(f.projectRoot,'@example/catalog','missing'),
      /unknown script/,
    );
  } finally {
    rmSync(f.projectRoot,{recursive:true,force:true});
    delete process.env.VOYZU_SCRIPT_TEST;
  }
});

test('script runner supplies system mutation context to Toolkit transactions', async t => {
  const f = fixture();
  const previous = process.env.VOYZU_DATABASE_URL;
  process.env.VOYZU_DATABASE_URL = 'postgresql://postgres:postgres@localhost/test';
  const contexts = [];
  t.mock.method(Pool.prototype, 'connect', async () => ({
    async query(sql, params) {
      if (sql.includes('set_config')) contexts.push(params);
      return { rows: [] };
    },
    release() {},
  }));
  try {
    const dbModule = new URL('../../toolkit/src/db/index.ts', import.meta.url).href;
    writeFileSync(f.script, `
import { getDb } from ${JSON.stringify(dbModule)};
export const run = async () => {
  await getDb().mutate('UPDATE example SET value = 1');
};
`);
    await runApplicationScript(f.projectRoot, '@example/catalog', 'seed-products');
    assert.deepEqual(contexts, [['@example/catalog', 'SYSTEM', '', '', '']]);
  } finally {
    rmSync(f.projectRoot, { recursive: true, force: true });
    delete process.env.VOYZU_SCRIPT_TEST;
    if (previous === undefined) delete process.env.VOYZU_DATABASE_URL;
    else process.env.VOYZU_DATABASE_URL = previous;
  }
});
