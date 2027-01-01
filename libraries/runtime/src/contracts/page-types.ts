import type { ReactNode } from "react";
import type { Static, TSchema } from "typebox";
import type { AuthenticatedUser } from "./authentication";
import type { RouteAccess, RouteAuthorization } from "./access";

import type { UrlParameterSchema, UrlParameter, UrlParameters, RawUrlParameters, UrlParameterValue } from '@voyzu/toolkit/http-api/types';
export type PageParameterSchema = UrlParameterSchema;
export type PageParameter = UrlParameter;
export type PageParameters = UrlParameters;
export type RawPageParameters = RawUrlParameters;
export type PageParameterValue = UrlParameterValue;
type SchemaValue<S> = S extends { enum: readonly (infer E)[] } ? E
  : S extends { const: infer C } ? C
  : S extends { type: "string" } ? string
  : S extends { type: "number" | "integer" } ? number
  : S extends { type: "boolean" } ? boolean
  : S extends { type: "array"; items: infer I } ? SchemaValue<I>[] : unknown;
type ParameterValue<P> = P extends { schema: infer S extends TSchema } ? Static<S> : SchemaValue<P>;
export type ParsedPageParameters<P extends PageParameters> = string extends keyof P
  ? Record<string, PageParameterValue | undefined>
  : { [K in keyof P]: ParameterValue<P[K]> };
export type ParsedPageQuery<P extends PageParameters> = string extends keyof P
  ? Record<string, PageParameterValue | undefined>
  : {
  [K in keyof P as P[K] extends { default: unknown } | { required: true } ? K : never]: ParameterValue<P[K]>
} & { [K in keyof P as P[K] extends { default: unknown } | { required: true } ? never : K]?: ParameterValue<P[K]> };

/** Defaults for the application's standard Help menu. */
export interface ApplicationHelpConfig {
  baseUrl?: string;
  defaultCaption: string;
  defaultPath?: string;
}

export interface PageHelpContext {
  path: string;
  pathParams: Record<string, PageParameterValue | undefined>;
  queryParams: Record<string, PageParameterValue | undefined>;
}
/** Optional overrides of the owning application's help defaults. */
export interface PageHelpConfig {
  caption?: string;
  path?: string;
  pathResolver?: (context: PageHelpContext) => string | undefined;
}
export type PageUserAccess = AuthenticatedUser;
export type PageAccessResult = "allow" | "denied" | "unauthenticated";
export interface PageAccessContext { user: AuthenticatedUser | null; route: RegisteredPageRoute; path: string }
export interface PageRouteProperties {
  path: string;
  pageTitle: string;
  pathParams?: PageParameters;
  queryParams?: PageParameters;
  loadPage: () => Promise<PageComponent>;
  help?: PageHelpConfig;
  unframed?: boolean;
}
export type PageRouteDefinition = PageRouteProperties & RouteAuthorization;
export type RegisteredPageRoute = PageRouteDefinition & {
  id: string;
  rootPath: string;
  packageName?: string;
  applicationHelp?: ApplicationHelpConfig;
};
export interface PageRouting {
  access?: RouteAccess;
  help?: ApplicationHelpConfig;
  /** Default framing for this application's pages. */
  unframed?: boolean;
  roots: Readonly<Record<string, {
    access?: RouteAccess;
    routes: Readonly<Record<string, PageRouteDefinition>>;
  }>>;
}
export interface PageContext<P extends PageParameters = PageParameters, Q extends PageParameters = PageParameters> {
  path: string;
  pathParams: ParsedPageParameters<P> | RawPageParameters;
  queryParams: ParsedPageQuery<Q> | RawPageParameters;
  routeDefinition: RegisteredPageRoute;
}
export interface PageProps<P extends PageParameters = PageParameters, Q extends PageParameters = PageParameters> {
  context: PageContext<P, Q>;
}

/** Like React component types, accepts pages with a more specific declared context. */
export type PageComponent = {
  render(props: PageProps): ReactNode | Promise<ReactNode>;
}["render"];

type UnionToIntersection<U> = (U extends unknown ? (value: U) => void : never) extends (value: infer I) => void ? I : never;

/** Merge module declarations without silently overwriting route identities. */
export function mergePageRoutes<const R extends readonly Readonly<Record<string, PageRouteDefinition>>[]>(...maps: R): UnionToIntersection<R[number]> {
  const routes: Record<string, PageRouteDefinition> = Object.create(null);
  for (const map of maps) for (const [id, route] of Object.entries(map)) {
    if (Object.hasOwn(routes, id)) throw new Error(`Duplicate page route ID: ${id}`);
    routes[id] = route;
  }
  return routes as UnionToIntersection<R[number]>;
}

/** Pages consuming textual filters explicitly ignore repeated/non-text values. */
export function pageStringParameters(values: Record<string, unknown>): Record<string, string | undefined> {
  return Object.fromEntries(Object.entries(values).filter(([, value]) => typeof value === "string")) as Record<string, string>;
}
