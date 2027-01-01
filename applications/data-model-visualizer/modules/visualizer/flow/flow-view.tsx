'use client';
import dynamic from 'next/dynamic';
import type {FlowDocument} from '@voyzu/simple-cdl-parser';
const Canvas=dynamic(()=>import('./flow-canvas'),{ssr:false,loading:()=> <p>Loading Flow…</p>});
export default function FlowView({document,folder}:{document:FlowDocument;folder:string}){return <Canvas document={document} folder={folder}/>;}
