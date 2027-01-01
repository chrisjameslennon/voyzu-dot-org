import { NextResponse, type NextRequest } from 'next/server';
import { ForbiddenError, UnauthorizedError } from '@voyzu/toolkit/errors';
import { withMutationContext } from '@voyzu/toolkit/db';
import type { VoyzuHttpApiConfig, VoyzuHttpApiRoute } from './types';
import { validateHttpApiRequest, validateHttpApiResponse } from './validation';
import { createRouter, decodePath, enforceSameOrigin, within, type AuthenticationProviderRegistration } from '../routing/router';

export interface VoyzuHttpApiRouteContext {
  params: Promise<{ path?: string[] }>;
}

export interface CreateVoyzuHttpApiRouteHandlersOptions {
  withRequestContext?: (
    request: NextRequest,
    route: VoyzuHttpApiRoute,
    callback: () => Promise<Response>,
  ) => Promise<Response>;
}

export function createHttpRuntime(
  config: VoyzuHttpApiConfig,
  provider: AuthenticationProviderRegistration,
  options: CreateVoyzuHttpApiRouteHandlersOptions = {},
) {
  const router = createRouter(config.routes, provider);
  const handle = async (request: NextRequest, _context: VoyzuHttpApiRouteContext): Promise<Response> => {
    let path: string;
    try {
      const pathname = decodePath(request.nextUrl.pathname);
      if (!within(pathname, config.basePath)) throw new Error('Invalid API path');
      path = pathname.slice(config.basePath.length) || '/';
    } catch {
      return NextResponse.json({ code: 'INPUT_VALIDATION_ERROR', message: 'Invalid path' }, { status: 400 });
    }
    const mode = within(path, '/app') ? 'session' : 'basic';
    const match = router.match(path, request.method);
    const authRequest = {
      url: request.nextUrl.pathname + request.nextUrl.search,
      method: request.method, headers: request.headers, cookies: request.cookies,
    };
    let user;
    try {
      if (mode === 'session') enforceSameOrigin(request, request.nextUrl.origin);
      user = await router.authenticate(authRequest, mode);
      const result = await router.authorize(match?.route.access, user, match?.params ?? {}, authRequest);
      if (result.decision === 'unauthenticated') throw new UnauthorizedError('Authentication is required.');
      if (result.decision === 'forbidden') throw new ForbiddenError('Insufficient permissions.');
    } catch (error) {
      const unauthorized = error instanceof UnauthorizedError, forbidden = error instanceof ForbiddenError;
      if (!unauthorized && !forbidden) console.error('HTTP API authorization failed', error);
      return NextResponse.json({
        code: unauthorized ? 'UNAUTHORIZED' : forbidden ? 'FORBIDDEN' : 'INTERNAL_SERVER_ERROR',
        message: unauthorized || forbidden ? error.message : 'An unexpected error occurred.',
      }, {
        status: unauthorized ? 401 : forbidden ? 403 : 500,
        headers: { 'Cache-Control': 'no-store', ...(unauthorized && mode === 'basic' ? { 'WWW-Authenticate': 'Basic realm="Voyzu HTTP API"' } : {}) },
      });
    }
    if (!match) return NextResponse.json({ code: 'ENTITY_NOT_FOUND', message: `HTTP API route ${path} was not found` }, { status: 404 });
    const { route, params } = match;
    const validated = await validateHttpApiRequest(request, route, params);
    if (validated.error) return validated.error;
    const invoke = async () => {
      const handler = await route.loadHandler();
      return handler(request, { ...validated.context, user });
    };
    let response: Response;
    try {
      response = await withMutationContext({
        appName: route.packageName,
        actorType: mode === 'session' ? 'APP' : 'API',
        userId: user?.id,
        userCode: user?.code,
        userName: user?.displayName,
      }, () => options.withRequestContext ? options.withRequestContext(request, route, invoke) : invoke());
    } catch (error) {
      console.error(`Unhandled ${route.id} (${route.method} ${route.path}) error`, error);
      response = NextResponse.json({ code: 'INTERNAL_SERVER_ERROR', message: 'Internal server error' }, { status: 500 });
    }
    const nextResponse = response instanceof NextResponse ? response : new NextResponse(response.body, {
      status: response.status, statusText: response.statusText, headers: response.headers,
    });
    return validateHttpApiResponse(nextResponse, route);
  };
  return { GET: handle, POST: handle, PUT: handle, PATCH: handle, DELETE: handle };
}
