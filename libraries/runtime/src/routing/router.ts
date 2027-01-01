import { ForbiddenError } from '@voyzu/toolkit/errors';
import type { AuthenticatedUser, AuthenticationMode, Authenticate, AuthenticationRequest } from '../contracts/authentication';
import { evaluateRouteAccess, validateRouteAuthorizationResult, type RouteAuthorizationResult, type RouteAccess, type RouteAuthorization, type DeclarativeRouteAccess } from '../contracts/access';
import { comparePageRoutes, matchRoutePath } from '../contracts/route-structure';
import type { RawUrlParameters } from '@voyzu/toolkit/http-api/types';

export interface AuthenticationProviderRegistration {
  name: string;
  load: () => Promise<Authenticate>;
}
export interface PageAccessRoot { path: string; access: DeclarativeRouteAccess }
export type RoutingRequest = AuthenticationRequest;
export type Routable = RouteAuthorization & { path: string; method?: string };
export const within = (path: string, root: string) => path === root || path.startsWith(root + '/');

export function decodePath(path: string): string {
  if (/%2f|%5c/i.test(path)) throw new Error('Invalid path');
  const decoded = decodeURIComponent(path);
  if (decoded.includes('\\')) throw new Error('Invalid path');
  return decoded.replace(/\/$/, '') || '/';
}

/** Next.js supplies URL-encoded page catch-all segments. Decode each exactly once,
 * rejecting separators within a segment before route matching or authorization. */
export function pagePath(segments: readonly string[]): string {
  const decoded = segments.map(segment => decodeURIComponent(segment));
  if (decoded.some(segment => !segment || /[/\\]/.test(segment))) throw new Error('Invalid path');
  return '/' + decoded.join('/');
}

export function rawQueryParameters(query: URLSearchParams): RawUrlParameters {
  const result: [string, string | string[]][] = [];
  for (const name of new Set(query.keys())) {
    const values = query.getAll(name);
    result.push([name, values.length === 1 ? values[0] : values]);
  }
  return Object.fromEntries(result);
}

export function isPublicPageRoot(path: string, roots: readonly PageAccessRoot[]): boolean {
  let specificity = -1, isPublic = false;
  for (const root of roots) {
    if (root.path !== '/' && !within(path, root.path)) continue;
    if (root.path.length > specificity) {
      specificity = root.path.length;
      isPublic = root.access === 'public';
    } else if (root.path.length === specificity && root.access !== 'public') {
      isPublic = false;
    }
  }
  return isPublic;
}

function isAuthenticatedUser(value: unknown): value is AuthenticatedUser {
  if (!value || typeof value !== 'object') return false;
  const u = value as Record<string, unknown>;
  return typeof u.id === 'string' && typeof u.code === 'string' && typeof u.displayName === 'string' &&
    (u.email === undefined || u.email === null || typeof u.email === 'string') &&
    Array.isArray(u.permissions) && u.permissions.every(p => typeof p === 'string');
}

/** The same matcher and authoritative access check serve both catch-all entry points. */
export function createRouter<T extends Routable>(routes: readonly T[], provider: AuthenticationProviderRegistration) {
  const ordered = [...routes].sort(comparePageRoutes);
  return {
    match(path: string, method: string) {
      for (const route of ordered) {
        if (route.method && route.method !== method) continue;
        const params = matchRoutePath(route.path, path);
        if (params) return { route, params };
      }
      return null;
    },
    async authenticate(request: RoutingRequest, mode: AuthenticationMode) {
      const authenticate = await provider.load();
      if (typeof authenticate !== 'function') throw new Error('Authentication provider must supply authenticate.');
      const user = await authenticate(request, mode);
      if (user !== null && !isAuthenticatedUser(user)) throw new Error('Authentication provider returned an invalid user.');
      return user;
    },
    async authorize(access: RouteAccess | undefined, user: AuthenticatedUser | null, pathParams: Record<string, string>, request: RoutingRequest): Promise<RouteAuthorizationResult> {
      if (typeof access === 'function') {
        return validateRouteAuthorizationResult(await access({ user, pathParams, request }));
      }
      return { decision: evaluateRouteAccess(access, user) };
    },
  };
}

export function enforceSameOrigin(request: { method: string; headers: Headers }, origin: string) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(request.method)) return;
  const supplied = request.headers.get('origin');
  if ((supplied && supplied !== origin) || request.headers.get('sec-fetch-site') === 'cross-site') {
    throw new ForbiddenError('Cross-origin mutations are not allowed.');
  }
}
