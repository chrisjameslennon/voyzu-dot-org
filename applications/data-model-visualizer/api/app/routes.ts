import {FlowLayoutRequestSchema} from '../../modules/visualizer/flow/layout-contract';
import Type from 'typebox';
import type { HttpApiRouting } from '@voyzu/runtime/contracts/http-api';
const errors = { '400': { description: 'Invalid request.' }, '404': { description: 'Model file not found.' }, '409': { description: 'File already exists.' }, '422': { description: 'Model or compilation error.' }, '500': { description: 'Server error.' } };
export const httpApiRouting = {
  roots: { '/app/implementer-tools/data-model-visualizer': { routes: {
    'visualizer.api.flow-layout': {method:'POST',path:'/app/implementer-tools/data-model-visualizer/flow-layout', access: ['implementer'],request:{body:FlowLayoutRequestSchema},responses:{'200':{description:'Shared layout.'},...errors},loadHandler:()=>import('../../modules/visualizer/flow/http.handler.ts').then(m=>m.default)},
    'visualizer.api.connect': { method: 'POST', path: '/app/implementer-tools/data-model-visualizer/connection', access: ['implementer'], request: { body: Type.Object({ folder: Type.String({ minLength: 1 }) }, { additionalProperties: false }) }, responses: { '200': { description: 'Connected folder saved.' }, ...errors }, loadHandler: () => import('../../modules/visualizer/http.handlers').then(m => m.connect) },
  } } },
} satisfies HttpApiRouting;
