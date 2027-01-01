import type { FlowDocument } from '@voyzu/simple-cdl-parser';
import { connection } from 'next/server';
import FlowView from './flow/flow-view';
import { readModel } from './model.service';
import { activeConnection, connectionOptions, projectModelFolder } from './connection.service';
import ConnectionPicker from './connection-picker';
import EmptyFlowState from './empty-flow-state';
import typography from '@voyzu/style/typography.module.css';
import styles from './visualizer.module.css';

export async function DataModelVisualizerPage(){
 await connection();const current=await activeConnection();let document:FlowDocument|undefined,error='';
 try{
  const value=JSON.parse(await readModel(current.folder === projectModelFolder ? 'data-model.flow.json' : '.generated/merged/merged.flow.json',current)) as FlowDocument;
  if(!value||!Array.isArray(value.nodes)||!Array.isArray(value.edges)||value.nodes.some(n=>typeof n.id!=='string'||n.type!=='entity'||!n.data||['markdown','relationshipsMarkdown','sql','typescript','typebox'].some(k=>typeof n.data[k as keyof typeof n.data]!=='string'))||value.edges.some(e=>!['association','composition'].includes(e.type)||!e.data||typeof e.data.markdown!=='string'||!value.nodes.some(n=>n.id===e.source)||!value.nodes.some(n=>n.id===e.target)))throw new Error('Invalid generated Flow document. Recompile the model.');
  document=value;
 }catch(e){if((e as NodeJS.ErrnoException).code!=='ENOENT')error=e instanceof Error?e.message:'Unable to load Flow.';}
 return <main className={styles.page}>
  <header className={styles.header}>
   <h1 className={typography.pageTitle}>Data Model Visualizer</h1>
   <ConnectionPicker key={current.folder} folder={current.folder} options={await connectionOptions()}/>
  </header>
  {error?<p role="alert">{error}</p>:document?.nodes.length?<FlowView key={current.folder} document={document} folder={current.folder}/>:<EmptyFlowState/>}
 </main>;
}
