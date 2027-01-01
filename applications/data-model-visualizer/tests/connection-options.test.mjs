import test from 'node:test';
import assert from 'node:assert/strict';
import { modelConnectionOptions } from '../modules/visualizer/connection-options.ts';

test('options use declared directories and omit apps without a model',()=>{
  assert.deepEqual(modelConnectionOptions([
    {name:'@voyzu/logo',entry:'applications/logo/application.ts'},
    {name:'@voyzu/widgets',entry:'applications/widgets/application.ts',dataModelsDirectory:'./models/domain'},
    {name:'@voyzu/audit',entry:'applications\\audit\\application.ts',dataModelsDirectory:'./data-models/'},
    {name:'@voyzu/auth',entry:'applications/auth/application.ts'},
  ]),[
    {label:'.generated (all applications)',folder:'.generated'},
    {label:'@voyzu/widgets',folder:'applications/widgets/models/domain'},
    {label:'@voyzu/audit',folder:'applications/audit/data-models'},
  ]);
  assert.deepEqual(modelConnectionOptions([]),[{label:'.generated (all applications)',folder:'.generated'}]);
});
