import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, symlinkSync, realpathSync } from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { declaredDataModelsDirectory, validateDataModelsDeclaration, resolveDataModelsDirectory } from '../src/composition/data-model-directory.ts';

function fixture(t) {
  const root=mkdtempSync(path.join(os.tmpdir(),'voyzu-model-directory-'));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  const directory=path.join(root,'app');
  mkdirSync(path.join(directory,'models','domain'),{recursive:true});
  const app={name:'test-app',directory,entry:path.join(directory,'application.ts')};
  return { app, root, source: value=>writeFileSync(app.entry,value) };
}

test('reads model directory from the default export without following imports',t=>{
  const {app,source}=fixture(t);
  for (const declaration of [
    "export default { dataModelsDirectory: './models/domain' } satisfies App;",
    "const definition={ dataModelsDirectory: './models/domain' } as const; export default definition;",
    "const definition={ 'dataModelsDirectory': './models/domain' }; export { definition as default };",
  ]) {
    source("import './not-yet-generated.ts';\n"+declaration);
    assert.equal(declaredDataModelsDirectory(app),'./models/domain');
    validateDataModelsDeclaration(app,'./models/domain');
  }
  source("const unrelated={dataModelsDirectory:'./unrelated'}; export default {};");
  assert.equal(declaredDataModelsDirectory(app),undefined);
});

test('rejects computed declarations and definitions that disagree with the source',t=>{
  const {app,source}=fixture(t);
  source("const models='./models/domain'; export default { dataModelsDirectory: models };");
  assert.throws(()=>declaredDataModelsDirectory(app),/string literal/);
  source("export default { dataModelsDirectory: './models/domain' };");
  assert.throws(()=>validateDataModelsDeclaration(app,'./other'),/string literal/);
});

test('validates an existing nested directory and rejects escapes, files and symlinks',t=>{
  const {app,root}=fixture(t);
  const expected=realpathSync(path.join(app.directory,'models','domain'));
  assert.equal(resolveDataModelsDirectory(app,'./models/domain'),expected);
  assert.equal(resolveDataModelsDirectory(app,'./models/domain/'),expected);
  writeFileSync(path.join(app.directory,'file'),'not a folder');
  for (const value of ['models/domain','./','./../outside','./models/../models','./missing','./file','./models\\domain','/absolute']) {
    assert.throws(()=>resolveDataModelsDirectory(app,value),/dataModelsDirectory/);
  }
  mkdirSync(path.join(root,'outside'));
  symlinkSync(path.join(root,'outside'),path.join(app.directory,'linked'),'junction');
  assert.throws(()=>resolveDataModelsDirectory(app,'./linked'),/dataModelsDirectory/);
});
