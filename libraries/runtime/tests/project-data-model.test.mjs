import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {compose} from '../src/composition/compose.ts';

const model=definitions=>({$version:'2.0',meta:{creator:'fixture',compilerCsnFlavor:'inferred'},definitions});
const entity={kind:'entity',elements:{id:{key:true,type:'cds.Integer'}}};
function fixture(t) {
  const root=mkdtempSync(path.join(os.tmpdir(),'voyzu-project-model-'));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  writeFileSync(path.join(root,'package.json'),JSON.stringify({name:'test',type:'module',dependencies:{}}));
  mkdirSync(path.join(root, 'libraries', 'runtime'), {recursive:true});
  const apps=[];
  function add(name,csn,modelFolder='data-models') {
    const directory=path.join(root,'applications',name);
    mkdirSync(directory,{recursive:true});
    writeFileSync(path.join(directory,'package.json'),JSON.stringify({name,version:'1.0.0',type:'module'}));
    writeFileSync(path.join(directory,'application.ts'),`export default { authenticate: async () => null${csn?', dataModelsDirectory: '+JSON.stringify('./'+modelFolder):''} };`);
    if(csn) {
      const output=path.join(directory,modelFolder,'.generated','merged');
      mkdirSync(output,{recursive:true});
      writeFileSync(path.join(output,'merged.csn.json'),JSON.stringify(csn));
    }
    apps.push({entry:`./applications/${name}/application.ts`});
  }
  const config=()=>writeFileSync(path.join(root,'voyzu.project.json'),JSON.stringify({authenticatingApplication:'auth',applications:apps,voyzu:{frameworkLibraries:['runtime']}}));
  const read=extension=>JSON.parse(readFileSync(path.join(root,`.generated/data-model.${extension}.json`),'utf8'));
  add('auth');
  return {root,add,config,read,apps};
}

test('compose combines models and clears removed applications',async t=>{
  const f=fixture(t);
  f.add('customers',model({'shop.Customer':entity}),'models/domain');
  f.add('orders',model({'shop.Customer':entity,'shop.Order':{kind:'entity',elements:{...entity.elements,
    customer:{type:'cds.Association',target:'shop.Customer',keys:[{ref:['id']}]},
  }}}));
  f.config(); await compose(f.root);
  const metadata=JSON.parse(readFileSync(path.join(f.root,'.generated','applications.json'),'utf8'));
  assert.equal(metadata.find(app=>app.name==='customers').dataModelsDirectory,'./models/domain');
  assert.equal(metadata.find(app=>app.name==='auth').dataModelsDirectory,undefined);
  const initial=f.read('csn');
  assert.equal(Object.keys(initial.definitions).length,2);
  assert.equal(f.read('flow').edges[0].target,'shop.Customer');
  await compose(f.root); assert.deepEqual(f.read('csn'),initial);
  f.apps[2].omit=true; f.config(); await compose(f.root);
  assert.deepEqual(Object.keys(f.read('csn').definitions),['shop.Customer']);
  f.apps[1].omit=true; f.config(); await compose(f.root);
  assert.deepEqual(f.read('csn').definitions,{});
  assert.deepEqual(f.read('flow'),{nodes:[],edges:[]});
});

test('failed model generation preserves previous outputs',async t=>{
  const f=fixture(t);
  f.add('first',model({'shop.Customer':entity})); f.config(); await compose(f.root);
  const beforeCsn=f.read('csn'),beforeFlow=f.read('flow');
  f.add('second',model({'shop.Customer':{...entity,doc:'Conflict'}})); f.config();
  await assert.rejects(compose(f.root),/Conflicting definition.*shop.Customer.*first.*second/);
  const file=path.join(f.root,'applications/second/data-models/.generated/merged/merged.csn.json');
  writeFileSync(file,JSON.stringify(model({'shop.Order':{kind:'entity',elements:{...entity.elements,
    missing:{type:'cds.Association',target:'shop.Missing',keys:[{ref:['id']}]},
  }}})));
  await assert.rejects(compose(f.root));
  rmSync(file); await assert.rejects(compose(f.root),/second: cannot read generated data model/);
  assert.deepEqual(f.read('csn'),beforeCsn); assert.deepEqual(f.read('flow'),beforeFlow);
});

test('dataModelsDirectory cannot escape the application root',async t=>{
  const f=fixture(t);
  f.add('customers',model({'shop.Customer':entity}));
  const directory=path.join(f.root,'applications','customers');
  writeFileSync(path.join(directory,'application.ts'),'export default { dataModelsDirectory: "./../outside" };');
  f.config();
  await assert.rejects(compose(f.root),/customers: dataModelsDirectory must be an application-relative folder/);
});
