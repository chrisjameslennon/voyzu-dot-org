import type { VoyzuApplicationDefinition } from '@voyzu/runtime/contracts/application';
import { pageRoutes } from './modules/visualizer/pages.routes';
import { httpApiRouting } from './api/app/routes';

export default {
  pageRouting: { roots: { '/implementer-tools/data-model-visualizer': { routes: pageRoutes } } },
  internalApi: {httpApiRouting: httpApiRouting}, 
  uiSurface: {
    navigation: {
      developerNav: [{
        label: 'Data Model Visualizer', order: 20,
        routeId: 'visualizer.flow',
      }],
    },
  },
} satisfies VoyzuApplicationDefinition;
