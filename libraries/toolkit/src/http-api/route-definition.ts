import type { HttpApiMethod } from "./http-api-method";
import type { TSchema } from "typebox";
import type { UrlParameter, UrlParameters } from "./url-parameters";

export type HttpApiParameterDefinition = UrlParameter;
export type HttpApiQueryDefinition = UrlParameters;

export type HttpApiCookieDefinition = readonly string[];

export interface HttpApiRequestDefinition {
  path?: UrlParameters;
  query?: HttpApiQueryDefinition;
  cookies?: HttpApiCookieDefinition;
  contentType?: string;
  body?: TSchema;
}

export interface HttpApiResponseDefinition {
  description: string;
  contentType?: string;
  body?: TSchema;
  cookies?: HttpApiCookieDefinition;
}

export interface HttpApiRouteDefinition {
  method: HttpApiMethod;
  path: string;
  caption?: string;
  description?: string;
  request?: HttpApiRequestDefinition;
  responses: Record<string, HttpApiResponseDefinition>;
  loadHandler: () => Promise<(...args: any[]) => any>;
}

export interface HttpApiRouting {
  description?: string;
  roots: Readonly<Record<string, { description?: string; routes: Readonly<Record<string, HttpApiRouteDefinition>> }>>;
}

export interface HttpApiRegistration<R extends HttpApiRouteDefinition = HttpApiRouteDefinition> {
  packageName: string;
  scope: "internal" | "external";
  routing: {
    description?: string;
    roots: Readonly<Record<string, { description?: string }>>;
    routes: Readonly<Record<string, R & { rootPath: string }>>;
  };
}

export interface HttpApiRegisteredRoute extends HttpApiRouteDefinition {
  id: string;
  rootPath: string;
  packageName: string;
}
