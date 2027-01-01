'use client';
import {useLayoutEffect,useRef,useState,type MouseEvent as ReactMouseEvent} from 'react';
import {BaseEdge,getBezierPath,type EdgeProps} from '@xyflow/react';
import type {RelationshipEdge} from './layout';

/** Extend the native endpoint hit areas along the curve, retaining the handle itself. */
export default function RelationshipLine(props:EdgeProps<RelationshipEdge>){
 const group=useRef<SVGGElement>(null);
 const [path]=getBezierPath(props);
 const [segments,setSegments]=useState({source:'',target:''});
 useLayoutEffect(()=>{
  const curve=group.current?.querySelector<SVGPathElement>('.react-flow__edge-path');
  if(!curve)return;
  const length=curve.getTotalLength(),extent=Math.min(150,length*0.3);
  const segment=(from:number,to:number)=>Array.from({length:21},(_,index)=>{
   const point=curve.getPointAtLength(from+(to-from)*index/20);
   return (index?'L':'M')+point.x+','+point.y;
  }).join(' ');
  setSegments({source:segment(0,extent),target:segment(length-extent,length)});
 },[path]);
 function reconnect(event:ReactMouseEvent<SVGPathElement>,end:'source'|'target'){
  if(event.button!==0)return;
  const anchor=group.current?.parentElement?.querySelector<SVGCircleElement>('.react-flow__edgeupdater-'+end);
  if(!anchor)return;
  event.preventDefault();event.stopPropagation();
  // Delegate to React Flow's native reconnection handler, keeping its validation and events.
  anchor.dispatchEvent(new MouseEvent('mousedown',{bubbles:true,cancelable:true,view:window,
   clientX:event.clientX,clientY:event.clientY,screenX:event.screenX,screenY:event.screenY,
   button:event.button,buttons:event.buttons,ctrlKey:event.ctrlKey,shiftKey:event.shiftKey,altKey:event.altKey,metaKey:event.metaKey}));
 }
 return <g ref={group}>
  <BaseEdge id={props.id} path={path} style={props.style} markerStart={props.markerStart} markerEnd={props.markerEnd} interactionWidth={props.interactionWidth}/>
  {(['source','target'] as const).map(end=><path key={end} d={segments[end]} fill="none" stroke="transparent" strokeWidth={36} strokeLinecap="round" style={{pointerEvents:'stroke',cursor:'move'}} onMouseDown={event=>reconnect(event,end)} onClick={event=>event.stopPropagation()}/>)}
 </g>;
}
