import type {VoyzuApplicationDefinition} from '@voyzu/runtime/contracts/application';
import {systemInfoRoutes} from './modules/system-info/pages.routes.ts';
export default {
  internalApi: {httpApiRouting: {roots: {}}},
  pageRouting: {
    help: {
      baseUrl: 'https://voyzu.org',
      defaultCaption: 'System Information help',
      defaultPath: '/applications/system-info',
    },
    roots: {'/settings/system-information': {routes: systemInfoRoutes}},
  },
  uiSurface: {
    navigation: {
      developerNav: [{
        label: 'System Information', order: 40,
        routeId: 'system-info.home',
      }],
    },
  },
} satisfies VoyzuApplicationDefinition;
