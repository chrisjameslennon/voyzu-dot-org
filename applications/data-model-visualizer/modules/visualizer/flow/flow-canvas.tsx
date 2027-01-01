'use client';
import {useEffect,useState,useCallback,useMemo,useRef,memo,createContext,useContext} from 'react';

import {ReactFlow,ReactFlowProvider,Background,Controls,MiniMap,Handle,NodeToolbar,Position,ConnectionMode,reconnectEdge,type Connection,useNodesState,useEdgesState,useReactFlow,type NodeProps} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {Button,TabGroup} from '@voyzu/components';
import {CodePreviewer} from '@voyzu/components/code-editor';


import type {FlowDocument,FlowNode,FlowEdge} from '@voyzu/simple-cdl-parser';
import ContractDocument from '../components/contract-document';

import {layoutFlow,relationshipGroups,type EntityNode,type RelationshipEdge} from './layout';
import styles from './flow.module.css';
import RelationshipLine from './relationship-edge';
import type {FlowLayout,FlowLayoutRequest} from './layout-contract';
import {flowZoom} from './layout-state';

const ViewDetailsContext=createContext<(id:string)=>void>(()=>{});
const Entity=memo(function Entity({id,selected}:NodeProps<EntityNode>){const viewDetails=useContext(ViewDetailsContext);return <div className={styles.entity+(selected?' '+styles.selected:'')}>
 <NodeToolbar position={Position.Top} className={styles.nodeToolbar}><Button variant="plain" icon="info" onClick={event=>{event.stopPropagation();viewDetails(id);}}>View details</Button></NodeToolbar>
 <strong className={styles.entityTitle}>{id}</strong>
 {[Position.Top,Position.Right,Position.Bottom,Position.Left].map(position=><Handle key={position} id={position} type="source" position={position} isConnectableStart={false}/>)}</div>;});
const defaultFitOptions={padding:0.15,maxZoom:1.4};
const nodeTypes={entity:Entity};
const edgeTypes={relationship:RelationshipLine};
function Code({text,language,path}:{text:string;language:'sql'|'typescript'|'cdl';path?:string}){
 return <CodePreviewer title={path??(language==='cdl'?'CDL':language==='sql'?'SQL':'TypeScript')} value={text} placeholder="No generated output." language={language==='cdl'?'text':language} height="auto" copyDisabled={!text}/>;
}
function artifactPath(node:FlowNode,extension:string,folder:string){
 const source=node.data.sourceFile?.replaceAll('\\','/');
 if(!source)return undefined;
 const relative=source.startsWith(folder+'/')?source.slice(folder.length+1):undefined;
 if(!relative)return undefined;
 const stem=relative.replace(/\.cds$/,'');
 return folder+'/.generated/'+stem+'/'+stem.split('/').at(-1)+'.'+extension;
}
function Artifact({node,extension,text,language,folder}:{folder:string;node:FlowNode;extension:string;text:string;language:'sql'|'typescript'}){
 return <Code path={artifactPath(node,extension,folder)} text={text} language={language}/>;
}
function TypeBoxContracts({node,folder}:{folder:string;node:FlowNode}){
 return <TabGroup tabs={(['read','create','update'] as const).map(mode=>{
  const contract=node.data.typeboxContracts?.[mode];
  return {key:mode,label:mode[0].toUpperCase()+mode.slice(1),content:contract
   ?<Artifact folder={folder} node={node} extension={mode+'.typebox.ts'} text={contract.code} language="typescript"/>
   :<p>{node.data.typeboxContracts?'No '+mode+' contract is generated for this entity.':'Recompile the model to include transport contracts.'}</p>};
 })}/>;
}
function Canvas({document,folder}:{document:FlowDocument;folder:string}){
 const [nodes,setNodes,onNodesChange]=useNodesState<EntityNode>([]),[edges,setEdges,onEdgesChange]=useEdgesState<RelationshipEdge>([]);
 const [selected,setSelected]=useState<FlowNode|FlowEdge|null>(null),[loading,setLoading]=useState(true),[error,setError]=useState(''),[revision,setRevision]=useState(0);
 const reconnecting=useRef<RelationshipEdge|null>(null);
 const saveQueue=useRef<Promise<unknown>>(Promise.resolve());
 const resetRequested=useRef(false);
 const viewportReady=useRef(false);
 const requestLayout=useCallback((mode:FlowLayoutRequest['mode'],layout:FlowLayout)=>{
  const operation=saveQueue.current.catch(()=>{}).then(async()=>{
   const response=await fetch('/api/app/implementer-tools/data-model-visualizer/flow-layout',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({folder,mode,layout})});
   const result=await response.json();
   if(!response.ok)throw new Error(result.error??result.message??'Unable to save layout.');
   return result as FlowLayout;
  });
  saveQueue.current=operation;return operation;
 },[folder]);
 const persist=useCallback((layout:FlowLayout)=>{
  void requestLayout('patch',layout).then(()=>setError('')).catch(e=>setError('Layout was not saved: '+(e instanceof Error?e.message:String(e))));
 },[requestLayout]);
 const validHandle=(value:string|null|undefined):value is FlowLayout['edges'][string]['sourceHandle']=>['top','right','bottom','left'].includes(value??'');
 const isValidConnection=useCallback((connection:Connection|RelationshipEdge)=>{
  const edge=reconnecting.current;
  return !!edge && connection.source===edge.source && connection.target===edge.target && validHandle(connection.sourceHandle) && validHandle(connection.targetHandle);
 },[]);
 const onReconnect=useCallback((edge:RelationshipEdge,connection:Connection)=>{
  if(connection.source!==edge.source||connection.target!==edge.target||!validHandle(connection.sourceHandle)||!validHandle(connection.targetHandle))return;
  setEdges(current=>reconnectEdge(edge,connection,current,{shouldReplaceId:false}));
  persist({nodes:{},edges:{[edge.id]:{sourceHandle:connection.sourceHandle,targetHandle:connection.targetHandle}}});
 },[setEdges,persist]);
 const {fitView,setViewport}=useReactFlow<EntityNode,RelationshipEdge>();
 useEffect(()=>{let cancelled=false;viewportReady.current=false;setLoading(true);setError('');
  const reset=resetRequested.current;resetRequested.current=false;
  layoutFlow(document).then(async result=>{
   if(cancelled)return;
   const defaults:FlowLayout={nodes:Object.fromEntries(result.nodes.map(n=>[n.id,n.position])),edges:Object.fromEntries(result.edges.map(e=>[e.id,{sourceHandle:'bottom' as const,targetHandle:'top' as const}]))};
   const saved=await requestLayout(reset?'reset':'initialize',defaults);
   if(cancelled)return;
   setNodes(result.nodes.map(node=>({...node,position:saved.nodes[node.id]??node.position})));
   setEdges(result.edges.map(edge=>({...edge,...saved.edges[edge.id]})));
   await new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()));
   if(cancelled)return;
   if(saved.viewport)await setViewport(saved.viewport);
   else await fitView(defaultFitOptions);
   if(cancelled)return;
   viewportReady.current=true;
   setLoading(false);
  }).catch(e=>{if(!cancelled){setError(e instanceof Error?e.message:'Unable to load layout.');setLoading(false);}});
  return ()=>{cancelled=true;viewportReady.current=false;};
 },[document,revision,setNodes,setEdges,fitView,setViewport,requestLayout]);
 const selectNode=useCallback((id:string)=>setSelected(document.nodes.find(n=>n.id===id)??null),[document]);
 const connections=useMemo(()=>relationshipGroups(document),[document]);
 const selectEdge=(id:string)=>setSelected(connections.find(e=>e.id===id)??null);
 return <><div className={styles.toolbar}><span>{document.nodes.length} entities · {connections.length} connections</span><Button variant="plain" icon="sync" disabled={loading} onClick={()=>{viewportReady.current=false;resetRequested.current=true;setRevision(v=>v+1);}}>Reset layout</Button><Button variant="plain" icon="fit_screen" disabled={loading} onClick={()=>void fitView(defaultFitOptions)}>Fit</Button></div>
 <div className={styles.workspace}><div className={styles.canvas} aria-label="Combined entity flow">
 <ViewDetailsContext.Provider value={selectNode}><ReactFlow<EntityNode,RelationshipEdge> forceColorMode="light" nodes={nodes} edges={edges} nodeTypes={nodeTypes} edgeTypes={edgeTypes} onNodesChange={onNodesChange} onNodeDragStop={(_,node,moved)=>persist({nodes:Object.fromEntries((moved.length?moved:[node]).map(n=>[n.id,n.position])),edges:{}})} nodesDraggable={!loading} onEdgesChange={onEdgesChange} onNodeClick={()=>setSelected(null)} onEdgeClick={(_,e)=>selectEdge(e.id)} onPaneClick={()=>setSelected(null)} connectionMode={ConnectionMode.Loose} edgesReconnectable={!loading} onReconnect={onReconnect} onReconnectStart={(_,edge)=>{reconnecting.current=edge;}} onReconnectEnd={()=>{reconnecting.current=null;}} isValidConnection={isValidConnection} reconnectRadius={18} deleteKeyCode={null} fitViewOptions={defaultFitOptions} minZoom={flowZoom.min} maxZoom={flowZoom.max} onMoveEnd={(_,viewport)=>{if(viewportReady.current)persist({nodes:{},edges:{},viewport});}}><Background gap={24} size={1} bgColor="#f8f9fb" color="#cbd5e1"/><Controls showInteractive={false}/><MiniMap pannable zoomable bgColor="#fff" nodeColor="#cbd5e1" nodeStrokeColor="#94a3b8" maskColor="rgba(226, 232, 240, 0.65)" maskStrokeColor="#94a3b8"/></ReactFlow></ViewDetailsContext.Provider>
 {loading&&<div className={styles.message} role="status">Arranging entities…</div>}{error&&<div className={styles.message} role="alert">{error}</div>}
 </div>
 {selected&&<aside className={styles.sidebar} aria-label="Flow details"><div className={styles.sidebarHeader}><strong>{'source'in selected?selected.source+' — '+selected.target:selected.id}</strong><Button variant="plain" icon="close" title="Close details" onClick={()=>setSelected(null)}/></div>
 {'source'in selected?<TabGroup key={selected.id} tabs={[{key:'details',label:'Relationship',content:<ContractDocument markdown={selected.data.markdown}/>},{key:'sql',label:'FK SQL',content:selected.data.fkSql?<Code text={selected.data.fkSql} language="sql"/>:<p>No database foreign-key constraint is emitted for this relationship.</p>} ]}/>:<TabGroup key={selected.id} tabs={[{key:'details',label:'Details',content:<ContractDocument markdown={selected.data.markdown+'\n\n'+selected.data.relationshipsMarkdown}/>},{key:'cdl',label:'CDL',content:selected.data.cdl!==undefined?<Code path={selected.data.sourceFile} text={selected.data.cdl} language="cdl"/>:<p>Recompile the model to include its original CDL source.</p>},{key:'sql',label:'SQL',content:<Artifact folder={folder} node={selected} extension="sql" text={selected.data.sql} language="sql"/>},{key:'typebox',label:'TypeBox',content:<TypeBoxContracts folder={folder} node={selected}/>},{key:'ts',label:'TS',content:<Artifact folder={folder} node={selected} extension="ts" text={selected.data.typescript} language="typescript"/>}]}/>}
 </aside>}
 </div></>;
}
export default function FlowCanvas({document,folder}:{document:FlowDocument;folder:string}){return <ReactFlowProvider key={folder}><Canvas document={document} folder={folder}/></ReactFlowProvider>;}
