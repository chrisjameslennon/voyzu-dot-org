import { validateRouteAuthorization } from "./access";
import { validateApplicationHelp, validatePageHelp } from "./help";
export { resolvePageHelp } from "./help";
import type { PageParameterValue, PageRouting, RawPageParameters, RegisteredPageRoute } from "./page-types";
import { parseUrlParameters, validateUrlParameters } from "./url-parameters";
import { pagePattern, validateRouteRoot, validateRoutePath } from "./route-structure";
export { pagePattern, comparePageRoutes, matchRoutePath } from "./route-structure";

export function validatePageRouting(packageName: string, routing: PageRouting | undefined): void {
  if (routing === undefined) return;
  if (!routing || !routing.roots || typeof routing.roots !== "object" || Array.isArray(routing.roots) || "routes" in routing) {
    throw new Error(`${packageName}: pageRouting requires a roots object containing route maps.`);
  }
  if (routing.unframed !== undefined && typeof routing.unframed !== 'boolean') throw new Error(`${packageName}: invalid pageRouting.unframed flag.`);
  validateRouteAuthorization({ access: routing.access }, packageName + ".pageRouting");
  validateApplicationHelp(routing.help, packageName + ".pageRouting");
  if ("authorize" in routing) throw new Error(packageName + ": authorize is no longer supported; declare a function in access instead.");
  const ids = new Set<string>();
  const patterns = new Set<string>();
  for (const [root, definition] of Object.entries(routing.roots)) {
    validateRouteRoot(packageName, root);
    if (!definition || !definition.routes || typeof definition.routes !== "object" || Array.isArray(definition.routes)) throw new Error(`${packageName}: root ${root} requires a routes object.`);
    validateRouteAuthorization({ access: definition.access }, packageName + ": " + root);
    if ("authorize" in definition) throw new Error(packageName + ": authorize is no longer supported; declare a function in access instead.");
    if ("help" in definition) throw new Error(`${packageName}: help belongs on pageRouting or individual routes, not root ${root}.`);
    for (const [id, route] of Object.entries(definition.routes)) {
      if (!id.trim() || !route || typeof route !== "object" || "id" in route) throw new Error(`${packageName}: route IDs belong in object keys.`);
      if (ids.has(id)) throw new Error(`${packageName}: duplicate page route ID ${id}.`);
      ids.add(id);
      validateRoutePath(id, root, route.path, route.pathParams);
      if (typeof route.pageTitle !== "string" || !route.pageTitle.trim() || typeof route.loadPage !== "function") throw new Error(`${id}: pageTitle and lazy loadPage are required.`);
      if ("helpPath" in route || "helpPathResolver" in route) throw new Error(`${id}: declare help using the help object.`);
      validatePageHelp(route.help, id);
      if (route.unframed !== undefined && typeof route.unframed !== "boolean") throw new Error(`${id}: invalid unframed flag.`);
      if ("breadcrumbBase" in route) throw new Error(`${id}: breadcrumbBase is no longer supported. Pass items to the Breadcrumbs component on the page instead.`);
      validateRouteAuthorization(route, id);
      validateUrlParameters(id, route.pathParams, false);
      validateUrlParameters(id, route.queryParams, true);
      const pattern = pagePattern(route.path);
      if (patterns.has(pattern)) throw new Error(`${id}: duplicate page path pattern ${pattern}.`);
      patterns.add(pattern);
    }
  }
}

export function parsePageParameters(route: RegisteredPageRoute, kind: "pathParams" | "queryParams", raw: RawPageParameters): Record<string, PageParameterValue | undefined> {
  const { values, supplied, errors } = parseUrlParameters(route.id, kind, route[kind] ?? {}, raw, kind === "queryParams");
  if (errors.length) {
    const error = new Error(`Invalid page parameters: ${errors.join("; ")}`);
    if (process.env.NODE_ENV !== "production") throw error;
    console.error(error);
    return supplied;
  }
  return values;
}

export * from "./page-types";
export { resolveRouteAuthorization } from './access';
