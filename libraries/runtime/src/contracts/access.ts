import type { AuthenticatedUser, AuthenticationRequest } from './authentication';

export type DeclarativeRouteAccess = 'public' | 'authenticated' | readonly string[];
export interface RouteAuthorizationContext {
  user: AuthenticatedUser | null;
  pathParams: Record<string, string>;
  request: AuthenticationRequest;
}
export type RouteAuthorizationResult =
  | { decision: 'allow' }
  | { decision: 'unauthenticated' | 'forbidden'; redirectTo?: string };
export type RouteAccessFunction = (context: RouteAuthorizationContext) => RouteAuthorizationResult | Promise<RouteAuthorizationResult>;
export type RouteAccess = DeclarativeRouteAccess | RouteAccessFunction;
export interface RouteAuthorization {
  access?: RouteAccess;
}

/** Reject invalid access policies even when authored in untyped JavaScript. */
export function validateRouteAuthorization(route: unknown, label: string): void {
  if (!route || typeof route !== 'object' || Array.isArray(route)) throw new Error(label + ': invalid route');
  const definition = route as Record<string, unknown>;
  if ('public' in definition || 'adminRequired' in definition || 'auth' in definition) throw new Error(label + ': legacy auth flags are not supported');
  if ('authorize' in definition) throw new Error(label + ': authorize is no longer supported; declare a function in access instead.');
  const access = definition.access;
  if (typeof access === 'function') return;
  if (access !== undefined && access !== 'public' && access !== 'authenticated' &&
      (!Array.isArray(access) || !access.length || access.some(p => typeof p !== 'string' || !p.trim()))) {
    throw new Error(label + ': access must be public, authenticated, a nonempty permission array, or a function');
  }
}

export type RouteAccessDecision = 'allow' | 'unauthenticated' | 'forbidden';

/** Fail closed for invalid results from JavaScript or untyped callbacks. */
export function validateRouteAuthorizationResult(value: unknown): RouteAuthorizationResult {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid route authorization result.');
  const { decision, redirectTo } = value as Record<string, unknown>;
  if (decision === 'allow' && redirectTo === undefined) return { decision };
  if (decision !== 'unauthenticated' && decision !== 'forbidden') throw new Error('Invalid route authorization result.');
  if (redirectTo === undefined) return { decision };
  // Only absolute paths within this project, never a cross-origin URL.
  if (typeof redirectTo !== 'string' || !redirectTo.startsWith('/') || redirectTo.startsWith('//') ||
      /[\x00-\x20\x7f\\]/.test(redirectTo)) {
    throw new Error('Authorization redirectTo must be a project-relative URL.');
  }
  const base = 'https://voyzu.invalid';
  const url = new URL(redirectTo, base);
  if (url.origin !== base || url.pathname.startsWith('//')) throw new Error('Authorization redirectTo must be a project-relative URL.');
  return { decision, redirectTo };
}

/** Declarative access only; custom access functions are deliberately invoked separately. */
export function evaluateRouteAccess(access: DeclarativeRouteAccess | undefined, user: AuthenticatedUser | null): RouteAccessDecision {
  if (access === 'public') return 'allow';
  if (user === null) return 'unauthenticated';
  if (access === undefined || access === 'authenticated') return 'allow';
  return access.every(permission => user.permissions.includes(permission)) ? 'allow' : 'forbidden';
}

/** The most specific defined access policy wins, whether declarative or a function. */
export function resolveRouteAuthorization<T extends RouteAuthorization>(route: T, ...defaults: (RouteAccess | undefined)[]): Omit<T, 'access'> & { access: RouteAccess } {
  const { access, ...properties } = route;
  return { ...properties, access: access ?? defaults.find(value => value !== undefined) ?? 'authenticated' };
}
