import Type from 'typebox';
const handle=Type.Union([Type.Literal('top'),Type.Literal('right'),Type.Literal('bottom'),Type.Literal('left')]);
import {flowZoom} from './layout-state';
export const FlowLayoutSchema=Type.Object({
 nodes:Type.Record(Type.String(),Type.Object({x:Type.Number(),y:Type.Number()},{additionalProperties:false})),
 edges:Type.Record(Type.String(),Type.Object({sourceHandle:handle,targetHandle:handle},{additionalProperties:false})),
 viewport:Type.Optional(Type.Object({x:Type.Number(),y:Type.Number(),zoom:Type.Number({minimum:flowZoom.min,maximum:flowZoom.max})},{additionalProperties:false})),
},{additionalProperties:false});
export type FlowLayout=Type.Static<typeof FlowLayoutSchema>;
export const FlowLayoutRequestSchema=Type.Object({folder:Type.String({minLength:1}),mode:Type.Union([Type.Literal('initialize'),Type.Literal('patch'),Type.Literal('reset')]),layout:FlowLayoutSchema},{additionalProperties:false});
export type FlowLayoutRequest=Type.Static<typeof FlowLayoutRequestSchema>;
