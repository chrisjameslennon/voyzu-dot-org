import type {FlowDocument,FlowEntityData,FlowRelationshipData} from '@voyzu/simple-cdl-parser';
import {relationshipGroups} from './relationships';
export {relationshipGroups} from './relationships';
import {elkPositions} from './elk-layout';
import styles from './flow.module.css';
import {MarkerType,Position,type Node,type Edge} from '@xyflow/react';
export type EntityNode=Node<FlowEntityData & Record<string,unknown>,'entity'>;
export type RelationshipEdge=Edge<FlowRelationshipData & Record<string,unknown>>;
export const nodeSize={width:240,height:64};

/** Render adapter: semantic output stays independent of ELK and React Flow. */
export async function layoutFlow(document:FlowDocument):Promise<{nodes:EntityNode[];edges:RelationshipEdge[]}>{
 const connections=relationshipGroups(document);
 await window.document.fonts.ready;
 const label=window.document.createElement('span');
 label.className=styles.entityTitle;
 Object.assign(label.style,{position:'absolute',visibility:'hidden',width:'max-content',pointerEvents:'none'});
 window.document.body.appendChild(label);
 const sizes=new Map<string,typeof nodeSize>();
 try{
  for(const node of document.nodes){
   label.textContent=node.id;
   sizes.set(node.id,{width:Math.max(nodeSize.width,Math.ceil(label.getBoundingClientRect().width)+2),height:nodeSize.height});
  }
 }finally{label.remove();}
 const positions=await elkPositions(document,sizes);
 return {
  nodes:document.nodes.map(n=>({...n,data:{...n.data},position:positions.get(n.id)??{x:0,y:0},...sizes.get(n.id)!,sourcePosition:Position.Bottom,targetPosition:Position.Top})),
  edges:connections.map(e=>({...e,data:{...e.data},type:'relationship',sourceHandle:'bottom',targetHandle:'top',ariaLabel:e.source+' '+e.data.fromField+' to '+e.target,style:{stroke:'#9aa8b8',strokeWidth:1.5},interactionWidth:24,markerEnd:{type:e.type==='composition'?MarkerType.ArrowClosed:MarkerType.Arrow,width:30,height:30,color:'#9aa8b8'}})),
 };
}
