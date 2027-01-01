import type { UrlParameterValue } from "@voyzu/toolkit/http-api/types";
import type { HttpApiRouteDefinition as BaseHttpRoute, HttpApiRegistration as BaseRegistration, HttpApiRegisteredRoute as BaseRegisteredRoute } from '@voyzu/toolkit/http-api/types';
import type { AuthenticatedUser } from './authentication';
import type { RouteAccess, RouteAuthorization } from './access';
export type HttpApiRouteDefinition = BaseHttpRoute & RouteAuthorization;
export interface HttpApiRouting {
  access?: RouteAccess;
  description?: string;
  roots: Readonly<Record<string, { access?: RouteAccess; description?: string; routes: Readonly<Record<string, HttpApiRouteDefinition>> }>>;
}
export type HttpApiRegistration = BaseRegistration<HttpApiRouteDefinition>;
export type HttpApiRegisteredRoute = BaseRegisteredRoute & RouteAuthorization;
/** Both API namespaces use the same authored contract. External routes are published automatically. */
export interface ApiContract {
  httpApiRouting: HttpApiRouting;
}
export type InternalApiContract = ApiContract;
export type ExternalApiContract = ApiContract;

/** Parsed URL data delivered after successful request validation. */
export interface HttpApiHandlerContext<
  P extends Record<string, UrlParameterValue | undefined> = Record<string, UrlParameterValue | undefined>,
  Q extends Record<string, UrlParameterValue | undefined> = Record<string, UrlParameterValue | undefined>,
> {
  user: AuthenticatedUser | null;
  pathParams: P;
  queryParams: Q;
}
