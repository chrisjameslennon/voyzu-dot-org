import { httpApiRoutes } from './api/app/routes';
import leftMenu from "./contracts/left-nav";

import { mergePageRoutes } from "@voyzu/runtime/contracts/page-routing";
import { pageRoutes as httpApiReferencePageRoutes } from "./modules/http-api-reference/pages.routes.ts";
import type { VoyzuApplicationDefinition } from "@voyzu/runtime/contracts/application";


export const httpApiReferencePackage = {
  uiSurface: {
    navigation: {
      developerNav: [{
        label: 'API Explorer', order: 10,
        routeId: 'voyzu.http-api-reference.page.getting-started',
        leftNavMenuItems: leftMenu,
      }],
    },
  },
  pageRouting: {
    help: {
      baseUrl: 'https://voyzu.gitbook.io/docs/',
      defaultCaption: 'About API Explorer',
      defaultPath: 'http-api-reference/http-api-reference',
    },
    access: ['implementer'],
    roots: {
      "/implementer-tools/http-api-reference": {
        routes: mergePageRoutes(
          httpApiReferencePageRoutes,
        ),
      },
    },
  },
  internalApi: {httpApiRouting: {
    access: ['implementer'],
    roots: { "/app/implementer-tools/http-api-reference": { routes: httpApiRoutes } },
  }},
} as const satisfies VoyzuApplicationDefinition;

export default httpApiReferencePackage;
