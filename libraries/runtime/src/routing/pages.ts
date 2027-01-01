import { ForbiddenError, UnauthorizedError } from '@voyzu/toolkit/errors';
import type { AuthenticationRequest } from '../contracts/authentication';
import { parsePageParameters, type RegisteredPageRoute } from '../contracts/page-routing';
import { createRouter, isPublicPageRoot, rawQueryParameters, type AuthenticationProviderRegistration, type PageAccessRoot } from './router';

export function createPageRuntime(
  routes: readonly RegisteredPageRoute[],
  roots: readonly PageAccessRoot[],
  provider: AuthenticationProviderRegistration,
) {
  const router = createRouter(routes, provider);
  return async function resolvePage(path: string, request: AuthenticationRequest) {
    const match = router.match(path, 'GET');
    // A missing public route is a normal 404; no provider lookup is required.
    if (!match && path !== '/' && isPublicPageRoot(path, roots)) return { kind: 'not-found' } as const;
    let user;
    try {
      user = await router.authenticate(request, 'session');
      if (!match && path === '/') {
        // The host chooses the landing page using the authenticated identity.
        return { kind: 'landing', user } as const;
      }
      const result = await router.authorize(match?.route.access, user, match?.params ?? {}, request);
      if (result.decision !== 'allow') {
        if (result.redirectTo !== undefined) return { kind: 'redirect', redirectTo: result.redirectTo } as const;
        return { kind: result.decision } as const;
      }
    } catch (error) {
      if (error instanceof UnauthorizedError) return { kind: 'unauthenticated' } as const;
      if (error instanceof ForbiddenError) return { kind: 'forbidden' } as const;
      throw error;
    }
    if (!match) return { kind: 'not-found' } as const;
    const { route, params } = match;
    const rawQuery = rawQueryParameters(new URL(request.url, 'http://voyzu.invalid').searchParams);
    return {
      kind: 'page', user, route,
      context: {
        path: route.path.replace(/\[([^/\]]+)\]/g, (_, name: string) => encodeURIComponent(params[name] ?? '')),
        pathParams: parsePageParameters(route, 'pathParams', params),
        queryParams: parsePageParameters(route, 'queryParams', rawQuery),
        routeDefinition: route,
      },
    } as const;
  };
}
