import test from 'node:test';
import assert from 'node:assert/strict';
import {Value} from 'typebox/value';
import {FlowLayoutSchema,FlowLayoutRequestSchema} from '../modules/visualizer/flow/layout-contract.ts';
import {mergeFlowLayout} from '../modules/visualizer/flow/layout-state.ts';

const viewport={x:120,y:-45,zoom:0.75};
const existing={nodes:{Widget:{x:1,y:2}},edges:{relationship:{sourceHandle:'bottom',targetHandle:'top'}},viewport};
const request=(mode,layout)=>({folder:'applications/widgets/data-models',mode,layout});

test('saved layouts can include a valid React Flow viewport',()=>{
 assert.ok(Value.Check(FlowLayoutSchema,existing));
 assert.ok(Value.Check(FlowLayoutSchema,{nodes:{},edges:{}}));
 assert.ok(Value.Check(FlowLayoutRequestSchema,request('patch',{nodes:{},edges:{},viewport})));
 for(const zoom of [0,3,Infinity,NaN])assert.equal(Value.Check(FlowLayoutSchema,{...existing,viewport:{...viewport,zoom}}),false);
 assert.equal(Value.Check(FlowLayoutSchema,{...existing,viewport:{x:0,y:0}}),false);
});

test('viewport-only changes preserve positions and handles',()=>{
 const next={x:200,y:100,zoom:1.2};
 assert.deepEqual(mergeFlowLayout(existing,request('patch',{nodes:{},edges:{},viewport:next})),{...existing,viewport:next});
});

test('position and handle changes preserve the viewport',()=>{
 assert.deepEqual(mergeFlowLayout(existing,request('patch',{nodes:{Widget:{x:5,y:6}},edges:{}})),{...existing,nodes:{Widget:{x:5,y:6}}});
});

test('initialize preserves the model viewport and reset clears it',()=>{
 const defaults={nodes:{Widget:{x:0,y:0},Audit:{x:3,y:4}},edges:{}};
 assert.deepEqual(mergeFlowLayout(existing,request('initialize',defaults)),{nodes:{Widget:existing.nodes.Widget,Audit:defaults.nodes.Audit},edges:{},viewport});
 assert.deepEqual(mergeFlowLayout(existing,request('reset',defaults)),defaults);
});
