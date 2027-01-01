import type { HttpApiRegistration, HttpApiRegisteredRoute } from "../contracts/http-api";
import { compileSchema } from '@voyzu/toolkit/validation';
import type { TSchema } from "typebox";
import { validateRouteAuthorization } from "../contracts/access";
import { validateUrlParameters } from "../contracts/url-parameters";
import { validateRouteRoot, validateRoutePath, pagePattern } from "../contracts/route-structure";
// Voyzu API Explorer owns this documentation route prefix.
const HTTP_API_REFERENCE_BASE_PATH = "/implementer-tools/http-api-reference";

export const httpApiDocSegment = (id: string) => encodeURIComponent(id);
/** A scoped name contains one slash; ~ is not a legal npm package-name character. */
export function httpApiPackageFolder(packageName: string): string {
  if (!/^(?:@[a-z0-9_-][a-z0-9._-]*\/)?[a-z0-9_-][a-z0-9._-]*$/.test(packageName)) throw new Error("Invalid API package name: " + packageName);
  return packageName.replace("/", "~");
}
/** Use lowercase hex so nested roots, case-sensitive paths and Windows filesystems cannot collide. */
export const httpApiRootFolder = (rootPath: string) => "root-" + Buffer.from(rootPath, "utf8").toString("hex");
export const httpApiRootUrl = (packageName: string, rootPath: string) => `${HTTP_API_REFERENCE_BASE_PATH}/${httpApiPackageFolder(packageName)}/${httpApiRootFolder(rootPath)}`;
export const httpApiFullPath = (path: string) => "/api" + (path === "/" ? "" : path);

export function resolveHttpApiContracts(registrations: readonly HttpApiRegistration[]) {
  const routes = new Map<string, HttpApiRegisteredRoute>();
  const methods = new Set<string>();
  const roots = new Map<string, string>();
  const outputIds = new Set<string>();
  const fail = (message: string): never => {
    throw new Error(`HTTP API contract: ${message}`);
  };
  const record = (value: unknown, label: string) => {
    if (!value || typeof value !== "object" || Array.isArray(value)) fail(`${label} must be an object`);
  };
  const nonempty = (value: unknown, label: string) => {
    if (typeof value !== "string" || !value.trim()) fail(`${label} must be a non-empty string`);
  };
  const identifier = (value: string, kind: string) => {
    if (!/^[a-z][a-z0-9_-]*(?:\.[A-Za-z0-9_-]+)+$/.test(value)) fail(`${kind} ${value} must be a namespaced identifier`);
    const outputKey = `${kind}:${value.toLowerCase()}`;
    if (outputIds.has(outputKey)) fail(`${kind} ${value} collides with another identifier`);
    outputIds.add(outputKey);
  };
  const cookieNames = (value: unknown, label: string) => {
    if (value === undefined) return;
    if (!Array.isArray(value) || value.some(name => typeof name !== "string" || !/^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/.test(name)) || new Set(value).size !== value.length) fail(`${label} must contain unique cookie names`);
  };
  const schema = (value: TSchema, label: string): void => {
    record(value, label);
    try {
      compileSchema(value);
    } catch {
      fail(`${label} is not a compilable DTO schema`);
    }
  };
  for (const registration of registrations) {
    const {
      packageName,
      routing,
      scope
    } = registration;
    nonempty(packageName, "package name");
    record(routing, `${packageName} routing`);
    if (scope !== "internal" && scope !== "external") fail(`${packageName} invalid API scope`);
    if (routing.description !== undefined) nonempty(routing.description, `${packageName} description`);
    record(routing.roots, `${packageName} roots`);
    for (const [root, metadata] of Object.entries(routing.roots)) {
      record(metadata, `${packageName} root ${root}`);
      if (metadata.description !== undefined) nonempty(metadata.description, `${root} description`);
      validateRouteRoot(packageName, root);
      for (const [other, owner] of roots) if (owner !== packageName && (root === other || root === "/" || other === "/" || root.startsWith(other + "/") || other.startsWith(root + "/"))) fail(`${packageName} root ${root} conflicts with ${owner} ${other}`);
      roots.set(root, packageName);
    }
    record(routing.routes, `${packageName} routes`);
    for (const [id, route] of Object.entries(routing.routes)) {
      nonempty(id, "route ID");
      identifier(id, "route");
      record(route, id);
      validateRouteAuthorization(route, id);
      if (routes.has(id)) fail(`duplicate route ID ${id}`);
      if (!["GET", "POST", "PUT", "PATCH", "DELETE"].includes(route.method)) fail(`${id} invalid method`);
      if (!Object.hasOwn(routing.roots, route.rootPath)) fail(`${id} has an unknown declared root`);
      validateRoutePath(id, route.rootPath, route.path, route.request?.path, 'request.path');
      const key = `${route.method} ${pagePattern(route.path)}`;
      if (methods.has(key)) fail(`duplicate method/path ${key}`);
      methods.add(key);
      if ("summary" in route || "tags" in route || "requestCookies" in route) fail(`${id} contains retired route metadata`);
      if (route.caption !== undefined) nonempty(route.caption, `${id} caption`);
      if (route.description !== undefined) nonempty(route.description, `${id} description`);
      if (typeof route.loadHandler !== "function") fail(`${id} requires a lazy loadHandler`);
      validateUrlParameters(id, route.request?.path, false, "request.path");
      validateUrlParameters(id, route.request?.query, true, "request.query");
      cookieNames(route.request?.cookies, `${id} request cookies`);
      if (route.request?.body) schema(route.request.body, `${id} request body`);
      record(route.responses, `${id} responses`);
      if (!Object.keys(route.responses).length) fail(`${id} has no responses`);
      for (const [status, response] of Object.entries(route.responses)) {
        if (!/^[1-5][0-9]{2}$/.test(status)) fail(`${id} invalid response status ${status}`);
        record(response, `${id} ${status}`);
        nonempty(response.description, `${id} ${status} description`);
        if (response.body) schema(response.body, `${id} ${status} body`);
        cookieNames(response.cookies, `${id} ${status} cookies`);
      }
      routes.set(id, {
        ...route,
        id,
        packageName
      });
    }
  }
  return { routes };
}
