import type { HttpApiRouteDefinition } from '@voyzu/toolkit/http-api/types';
export const httpApiRoutes = {
  'api-explorer.api.openapi': {
    method: 'GET', path: '/app/implementer-tools/http-api-reference/openapi.json',
    responses: { '200': { description: 'Generated OpenAPI JSON.', contentType: 'application/json' } },
    loadHandler: () => import('../../modules/http-api-reference/server/openapi.handler.ts').then(module => module.getOpenApi),
  },
} satisfies Record<string, HttpApiRouteDefinition>;
