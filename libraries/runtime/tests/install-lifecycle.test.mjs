import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import os from 'node:os';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, existsSync, unlinkSync } from 'node:fs';
import { installApplication, installApplications } from '../src/lifecycle/install.ts';
import { uninstallApplication } from '../src/lifecycle/uninstall.ts';

function fixture(modelFolder='data-models', importGenerated=false) {
  const root=mkdtempSync(path.join(os.tmpdir(),'voyzu-install-'));
  mkdirSync(path.join(root, 'libraries', 'runtime'), {recursive:true});
  const appRoot=path.join(root,'applications','catalog');
  mkdirSync(path.join(appRoot,modelFolder),{recursive:true});
  mkdirSync(path.join(appRoot,'public-assets'),{recursive:true});
  writeFileSync(path.join(root,'package.json'),JSON.stringify({
    name:'test-project',version:'0.2.0',type:'module',workspaces:['applications/*'],
  }));
  writeFileSync(path.join(root,'voyzu.project.json'),JSON.stringify({
    authenticatingApplication:'@example/auth',applications:[],
    voyzu:{frameworkLibraries:['runtime']},
  }));
  writeFileSync(path.join(appRoot,'package.json'),JSON.stringify({
    name:'@example/catalog',version:'0.2.0',type:'module',
  }));
  writeFileSync(path.join(appRoot,modelFolder,'catalog.cds'),'entity Catalog { key ID: UUID; }');
  writeFileSync(path.join(appRoot,'public-assets','logo.svg'),'logo');
  writeFileSync(path.join(appRoot,'application.ts'),`
import { existsSync, writeFileSync, readFileSync } from 'node:fs';
import path from 'node:path';
${importGenerated ? `import './${modelFolder}/.generated/catalog/catalog.ts';` : ''}
export default {
  authenticate: async () => null,
  dataModelsDirectory: './${modelFolder}',
  publicAssets: './public-assets',
  install: async (ctx) => {
    if (!existsSync(ctx.dataModelsDirectory.generatedPath)) throw new Error('Models must be compiled before install');
    if (!existsSync(path.join(ctx.projectRoot,'host','public','@example','catalog','logo.svg'))) throw new Error('Assets must be installed before the hook');
    const target=path.join(ctx.projectRoot,'install-hook.json');
    const count=existsSync(target) ? JSON.parse(readFileSync(target,'utf8')).count+1 : 1;
    writeFileSync(target,JSON.stringify({ count, dataModelsDirectory:ctx.dataModelsDirectory }));
    if(existsSync(path.join(ctx.projectRoot,'fail-hook.flag'))) throw new Error('simulated database failure');
  },
  uninstall: async (ctx) => {
    writeFileSync(path.join(ctx.projectRoot,'uninstall-hook.json'),JSON.stringify({ purge:ctx.purge ?? false }));
  },
};
`);
  const assetPath=path.join(root,'host','public','@example','catalog','logo.svg');
  let composed=0, npmRuns=0;
  return {
    root, appRoot, assetPath, modelFolder,
    get composed(){return composed;}, get npmRuns(){return npmRuns;},
    composeProject:async () => {
      if (!existsSync(path.join(root,'install-hook.json'))) throw new Error('Install hook must run before composition');
      composed++;
    },
    runNpm:async () => {npmRuns++;},
    clean:()=>rmSync(root,{recursive:true,force:true}),
  };
}

test('install validates CDL, copies assets, calls hook with generated paths and only then composes',async()=>{
  const f=fixture();
  try {
    await installApplication(f.root,'@example/catalog',{runNpm:f.runNpm,composeProject:f.composeProject});
    assert.equal(f.npmRuns,1);
    assert.equal(f.composed,1);
    assert.equal(readFileSync(f.assetPath,'utf8'),'logo');
    const hook=JSON.parse(readFileSync(path.join(f.root,'install-hook.json'),'utf8'));
    assert.equal(hook.count,1);
    assert.equal(hook.dataModelsDirectory.sourcePath,path.join(f.appRoot,'data-models'));
    assert.equal(hook.dataModelsDirectory.generatedPath,path.join(f.appRoot,'data-models','.generated'));
    assert.equal(JSON.parse(readFileSync(path.join(f.root,'app-data','runtime','applications.json'),'utf8'))['@example/catalog'].status,'installed');
  } finally {f.clean();}
});

test('compilation failure stops before public asset replacement, hook and compose',async()=>{
  const f=fixture();
  try {
    await installApplication(f.root,'@example/catalog',{runNpm:f.runNpm,composeProject:f.composeProject});
    writeFileSync(f.assetPath,'installed-original');
    writeFileSync(path.join(f.appRoot,'data-models','invalid.cds'),'entity Broken {');
    await assert.rejects(
      installApplication(f.root,'@example/catalog',{runNpm:f.runNpm,composeProject:f.composeProject}),
    );
    assert.equal(readFileSync(f.assetPath,'utf8'),'installed-original');
    assert.equal(f.composed,1);
    assert.equal(JSON.parse(readFileSync(path.join(f.root,'install-hook.json'),'utf8')).count,1);
  } finally {f.clean();}
});

test('failed hook has no framework rollback; retry reruns the app hook and composes on success',async()=>{
  const f=fixture();
  try {
    writeFileSync(path.join(f.root,'fail-hook.flag'),'fail');
    await assert.rejects(
      installApplication(f.root,'@example/catalog',{runNpm:f.runNpm,composeProject:f.composeProject}),
      /simulated database failure/,
    );
    assert.equal(f.composed,0);
    assert.equal(existsSync(f.assetPath),true);
    assert.equal(JSON.parse(readFileSync(path.join(f.root,'app-data','runtime','applications.json'),'utf8'))['@example/catalog'].status,'installation failed');
    unlinkSync(path.join(f.root,'fail-hook.flag'));
    await installApplication(f.root,'@example/catalog',{runNpm:f.runNpm,composeProject:f.composeProject});
    assert.equal(f.composed,1);
    assert.equal(JSON.parse(readFileSync(path.join(f.root,'install-hook.json'),'utf8')).count,2);
  } finally {f.clean();}
});

for (const purge of [false, true]) {
test(`uninstall with purge=${purge} removes package assets, passes purge to the hook and handles source`,async()=>{
  const f=fixture();
  try {
    writeFileSync(path.join(f.root,'voyzu.project.json'),JSON.stringify({
      authenticatingApplication:'@example/auth',applications:[{entry:'./applications/catalog/application.ts'}],
      voyzu:{frameworkLibraries:['runtime']},
    }));
    mkdirSync(path.dirname(f.assetPath),{recursive:true});
    writeFileSync(f.assetPath,'logo');
    let composed=false;
    await uninstallApplication(f.root,'@example/catalog',{purge,composeProject:async()=>{
      assert.equal(existsSync(f.appRoot),true);
      assert.equal(JSON.parse(readFileSync(path.join(f.root,'uninstall-hook.json'),'utf8')).purge,purge);
      composed=true;
    }});
    assert.equal(existsSync(f.assetPath),false);
    assert.equal(existsSync(f.appRoot),!purge);
    assert.equal(composed,true);
    assert.deepEqual(JSON.parse(readFileSync(path.join(f.root,'voyzu.project.json'),'utf8')).applications,[]);
  } finally {f.clean();}
});
}

for (const phase of ['uninstall','compose']) {
  test('purge retains the application folder when '+phase+' fails',async()=>{
    const f=fixture();
    try {
      const application=path.join(f.appRoot,'application.ts');
      writeFileSync(application,phase==='uninstall'
        ? 'export default { uninstall: async () => { throw new Error("cleanup failed"); } };'
        : 'export default { uninstall: async () => {} };');
      await assert.rejects(uninstallApplication(f.root,'@example/catalog',{
        purge:true,composeProject:async()=>{throw new Error("compose failed");},
      }),phase==='uninstall'?/cleanup failed/:/compose failed/);
      assert.equal(existsSync(application),true);
    } finally {f.clean();}
  });
}

for (const batch of [false, true]) {
  test('custom directory is compiled before generated imports ('+(batch?'batch':'single')+' install)',async()=>{
    const f=fixture('models/domain',true);
    try {
      if (batch) {
        writeFileSync(path.join(f.root,'voyzu.project.json'),JSON.stringify({
          authenticatingApplication:'@example/catalog',applications:[{entry:'./applications/catalog/application.ts'}],
          voyzu:{frameworkLibraries:['runtime']},
        }));
        await installApplications(f.root,{runNpm:f.runNpm});
      } else {
        await installApplication(f.root,'@example/catalog',{runNpm:f.runNpm,composeProject:f.composeProject});
      }
      const hook=JSON.parse(readFileSync(path.join(f.root,'install-hook.json'),'utf8'));
      assert.equal(hook.dataModelsDirectory.sourcePath,path.join(f.appRoot,'models','domain'));
      assert.equal(hook.dataModelsDirectory.generatedPath,path.join(f.appRoot,'models','domain','.generated'));
      assert.equal(existsSync(path.join(f.appRoot,'data-models','.generated')),false);
    } finally {f.clean();}
  });
}

test('install does not compile a conventional folder when the declaration is omitted',async()=>{
  const f=fixture();
  try {
    writeFileSync(path.join(f.appRoot,'data-models','invalid.cds'),'entity Broken {');
    writeFileSync(path.join(f.appRoot,'application.ts'),`export default { install: async ctx => {
      if (ctx.dataModelsDirectory !== undefined) throw new Error('An undeclared model must not be compiled.');
    }};`);
    await installApplication(f.root,'@example/catalog',{runNpm:f.runNpm,composeProject:async()=>{}});
    assert.equal(existsSync(path.join(f.appRoot,'data-models','.generated')),false);
  } finally {f.clean();}
});
