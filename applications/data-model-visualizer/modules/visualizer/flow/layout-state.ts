import type {FlowLayout,FlowLayoutRequest} from './layout-contract';

export const flowZoom={min:0.05,max:2} as const;

export function mergeFlowLayout(existing:FlowLayout,input:FlowLayoutRequest):FlowLayout{
 if(input.mode==='reset')return input.layout;
 const patch=input.mode==='patch';
 const viewport=patch?input.layout.viewport??existing.viewport:existing.viewport??input.layout.viewport;
 return {
  nodes:patch?{...existing.nodes,...input.layout.nodes}:Object.fromEntries(Object.entries(input.layout.nodes).map(([id,value])=>[id,existing.nodes[id]??value])),
  edges:patch?{...existing.edges,...input.layout.edges}:Object.fromEntries(Object.entries(input.layout.edges).map(([id,value])=>[id,existing.edges[id]??value])),
  ...(viewport?{viewport}:{}),
 };
}
