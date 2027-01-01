import type { PageRouting } from '@voyzu/runtime/contracts/page-routing';

export const pageRouting = {
  access: 'authenticated',
  help: {
    baseUrl: 'https://voyzu.org',
    defaultCaption: 'Get Started help',
    defaultPath: '/applications/get-started',
  },
  roots: {
    '/get-started': {
      routes: {
        'get-started.welcome': {
          path: '/get-started',
          pageTitle: 'Get Started',
          loadPage: () => import('../modules/welcome/page').then(module => module.default),
        },
      },
    },
  },
} satisfies PageRouting;
