import { resolveRouteAuthorization, validateRouteAuthorization } from '../contracts/access';
import type { HttpApiRouting } from '../contracts/http-api';
import type { PackageContracts } from '../contracts/application';
import type { HttpApiRegistration } from '../contracts/http-api';
import { validateRoutePath, validateRouteRoot } from '../contracts/route-structure';

/** Flatten authored root maps once; preserve each declared root and its description. */
function effectiveRouting(routing: HttpApiRouting): HttpApiRegistration['routing'] {
  if (!routing || !routing.roots || typeof routing.roots !== 'object' || Array.isArray(routing.roots) || 'routes' in routing || 'rootAccess' in routing) throw new Error('HTTP API routing requires a roots object containing route maps.');
  validateRouteAuthorization(routing, 'HTTP API routing');
  const roots: Record<string, { description?: string }> = Object.create(null);
  const routes: Record<string, HttpApiRegistration['routing']['routes'][string]> = Object.create(null);
  for (const [rootPath, root] of Object.entries(routing.roots)) {
    validateRouteRoot('HTTP API', rootPath);
    if (!root || !root.routes || typeof root.routes !== 'object' || Array.isArray(root.routes)) throw new Error('HTTP API root ' + rootPath + ' requires a routes object.');
    validateRouteAuthorization(root, rootPath);
    roots[rootPath] = { description: root.description };
    for (const [id, route] of Object.entries(root.routes)) {
      validateRouteAuthorization(route, id);
      if (Object.hasOwn(routes, id)) throw new Error('Duplicate HTTP API route ID ' + id);
      validateRoutePath(id, rootPath, route.path, route.request?.path, 'request.path');
      routes[id] = { ...resolveRouteAuthorization(route, root.access, routing.access), rootPath };
    }
  }
  return { description: routing.description, roots, routes };
}
/** Preserve both route sets for dispatch; publish external routes automatically. */
export function registerHttpApis(packageName: string, contracts: PackageContracts): HttpApiRegistration[] {
  if ('httpApiRouting' in contracts || 'httpApiDocumentation' in contracts) {
    throw new Error(packageName + ': use internalApi/externalApi contracts');
  }
  const registrations: HttpApiRegistration[] = [];
  for (const scope of ['internal', 'external'] as const) {
    const contract = scope === 'internal' ? contracts.internalApi : contracts.externalApi;
    if (!contract) continue;
    if ('httpApiDocumentation' in contract) throw new Error(packageName + ': documentation is generated from httpApiRouting');
    registrations.push({ packageName, scope, routing: effectiveRouting(contract.httpApiRouting) });
  }
  return registrations;
}
