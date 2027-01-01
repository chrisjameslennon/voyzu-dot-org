import type {FlowDocument} from '@voyzu/simple-cdl-parser';
import {relationshipGroups} from './relationships';
export async function elkPositions(document:FlowDocument,sizes:Map<string,{width:number;height:number}>){
 const {default:ELK}=await import('elkjs/lib/elk.bundled.js');
 const result=await new ELK().layout({id:'model',layoutOptions:{'elk.algorithm':'layered','elk.direction':'DOWN','elk.spacing.nodeNode':'80','elk.layered.spacing.nodeNodeBetweenLayers':'120','elk.separateConnectedComponents':'true'},
  children:document.nodes.map(n=>({id:n.id,...sizes.get(n.id)!})),
  edges:relationshipGroups(document).map(e=>({id:e.id,sources:[e.source],targets:[e.target]})),
 });
 return new Map(result.children?.map(n=>[n.id,{x:n.x??0,y:n.y??0}]));
}
