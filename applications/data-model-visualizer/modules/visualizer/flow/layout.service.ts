import 'server-only';
import {mkdir,readFile,writeFile,rename,unlink} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import path from 'node:path';
import {Value} from 'typebox/value';
import {activeConnection} from '../connection.service';
import {flowLayoutPath} from './layout-path.service';
import {FlowLayoutSchema,FlowLayoutRequestSchema,type FlowLayout,type FlowLayoutRequest} from './layout-contract';
import {mergeFlowLayout} from './layout-state';
const pending=new Map<string,Promise<unknown>>();
export async function saveFlowLayout(input:FlowLayoutRequest):Promise<FlowLayout>{
 if(!Value.Check(FlowLayoutRequestSchema,input))throw new Error('Invalid flow layout.');
 const connection=await activeConnection(input.folder);
 const filename=await flowLayoutPath(connection);
 const previous=pending.get(filename)??Promise.resolve();
 const operation=previous.catch(()=>{}).then(async()=>{
  let existing:FlowLayout={nodes:{},edges:{}};
  let exists=false;
  try{const value=JSON.parse(await readFile(filename,'utf8'));if(!Value.Check(FlowLayoutSchema,value))throw new Error('Invalid saved flow layout.');existing=value;exists=true;}
  catch(error){if((error as NodeJS.ErrnoException).code!=='ENOENT'&&input.mode!=='reset')throw error;}
  const layout=mergeFlowLayout(existing,input);
  if(input.mode==='initialize'&&exists){
   const occupied=Object.entries(layout.nodes).filter(([id])=>existing.nodes[id]);
   for(const [id,position] of Object.entries(layout.nodes)){
    if(existing.nodes[id])continue;
    const width=Math.max(240,id.length*15+34);
    while(occupied.some(([other,p])=>position.x<p.x+Math.max(240,other.length*15+34)+80 && position.x+width+80>p.x && position.y<p.y+144 && position.y+144>p.y)){
     position.x=Math.max(...occupied.map(([other,p])=>p.x+Math.max(240,other.length*15+34)))+80;
    }
    occupied.push([id,position]);
   }
  }
  if(exists&&JSON.stringify(layout)===JSON.stringify(existing))return layout;
  await mkdir(path.dirname(filename),{recursive:true});
  const temporary=filename+'.'+randomUUID()+'.tmp';
  try{await writeFile(temporary,JSON.stringify(layout,null,2)+'\n',{flag:'wx'});await rename(temporary,filename);}
  finally{await unlink(temporary).catch(()=>{});}
  return layout;
 });
 pending.set(filename,operation);
 try{return await operation;}finally{if(pending.get(filename)===operation)pending.delete(filename);}
}

