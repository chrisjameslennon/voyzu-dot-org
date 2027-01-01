import { resolveRouteAuthorization } from '../contracts/access';
import type { RegisteredPageRoute } from '../contracts/page-routing';
import type { PageAccessRoot } from '../routing/router';
import {registerHttpApis} from './http-api-registration';
import type { VoyzuApplicationDefinition } from '../contracts/application';
import { validatePageRouting, pagePattern, comparePageRoutes } from '../contracts/page-routing';
import { composeUiSurfaces, type SurfaceConfiguration } from './navigation';
import { resolveHttpApiContracts } from './resolve-http-api';

export interface ApplicationRegistration {
  name: string;
  configurationOrder?: number;
  definition: VoyzuApplicationDefinition<any>;
}

/** Build metadata registries without invoking loadPage or loadHandler. */
export function composeApplications(applications: readonly ApplicationRegistration[], surfaceConfiguration: SurfaceConfiguration = {}) {
  const names = new Set<string>();
  const ids = new Set<string>();
  const paths = new Set<string>();
  const roots = new Map<string, string>();
  const pageRoutes: RegisteredPageRoute[] = [];
  const pageAccessRoots: PageAccessRoot[] = [];
  for (const application of applications) {
    const { name, definition } = application;
    if (!name || names.has(name)) throw new Error('Duplicate or empty application name: ' + name);
    names.add(name);
    if (!definition || typeof definition !== 'object') throw new Error(name + ' requires an application definition');
    if ('contracts' in definition) throw new Error(name + ': use top-level application entries');
    const routing = definition.pageRouting;
    validatePageRouting(name, routing);
    for (const [rootPath, root] of Object.entries(routing?.roots ?? {})) {
      for (const [other, owner] of roots) {
        if (owner !== name && !(rootPath === '/settings' && other === '/settings') && (rootPath === other || rootPath.startsWith(other + '/') || other.startsWith(rootPath + '/'))) {
          throw new Error('Page root conflict: ' + rootPath + ' (' + name + ') and ' + other + ' (' + owner + ')');
        }
      }
      roots.set(rootPath, name);
      const rootAccess = root.access ?? routing?.access ?? 'authenticated';
      // Unmatched paths have no route context: never run a custom access function or treat it as public.
      pageAccessRoots.push({ path: rootPath, access: typeof rootAccess === 'function' ? 'authenticated' : rootAccess });
      for (const [id, route] of Object.entries(root.routes)) {
        const pattern = pagePattern(route.path);
        if (ids.has(id) || paths.has(pattern)) throw new Error('Duplicate page route: ' + id + ' ' + route.path);
        ids.add(id); paths.add(pattern);
        pageRoutes.push({ ...resolveRouteAuthorization(route, root.access, routing?.access), unframed: route.unframed ?? routing?.unframed ?? false, id, rootPath, packageName: name, applicationHelp: routing?.help });
      }
    }
  }
  const httpApiRegistrations = applications.flatMap(({name, definition}) => registerHttpApis(name, definition));
  const http = resolveHttpApiContracts(httpApiRegistrations);
  const surfaces = [...applications].sort((a, b) => (a.configurationOrder ?? 0) - (b.configurationOrder ?? 0)).map(({ name, definition }) => ({
    packageName: name, roots: Object.keys(definition.pageRouting?.roots ?? {}), surface: definition.uiSurface ?? {},
  }));
  const navigation = composeUiSurfaces(surfaces, pageRoutes, surfaceConfiguration);
  return {
    applications: applications.map(({ name }) => ({ name })),
    pageRoutes: pageRoutes.sort(comparePageRoutes),
    pageAccessRoots,
    httpApiRoutes: [...http.routes.values()].sort(comparePageRoutes),
    httpApiRegistrations, surfaces, navigation,
    developerAreas: navigation.areas.filter(area => area.slot === 'developerNav'),
    primaryAreas: navigation.areas.filter(area => area.slot === 'topNav'),
  };
}
