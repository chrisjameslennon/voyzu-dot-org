import type {PageRouteDefinition} from '@voyzu/runtime/contracts/page-routing';
export const systemInfoRoutes = {
  'system-info.home': {
    path: '/settings/system-information', pageTitle: 'System Information',
    access: ['admin'],
    loadPage: () => import('./server/pages/SystemInfoPage').then(module => module.SystemInfoPage),
  },
} satisfies Record<string, PageRouteDefinition>;
