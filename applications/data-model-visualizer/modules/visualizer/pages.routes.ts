import type { PageRouteDefinition } from '@voyzu/runtime/contracts/page-routing';
export const pageRoutes = {
  'visualizer.flow': { path: '/implementer-tools/data-model-visualizer', access: ['implementer'], pageTitle: 'Data Model Visualizer', loadPage: () => import('./pages').then(m => m.DataModelVisualizerPage) },
} satisfies Record<string, PageRouteDefinition>;
