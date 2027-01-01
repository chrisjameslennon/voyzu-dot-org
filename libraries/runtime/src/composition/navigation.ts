import type { UiSurface, UiSurfaceMenuEntry, UiSurfaceMenuItem, PrimaryNav, SettingsNav, PrimaryNavSlot, UiSurfaceOverrideSlot } from '../contracts/ui-surface';
import type { RegisteredPageRoute } from '../contracts/page-types';
import type { VoyzuTopNavigationItem, VoyzuComposedSurfaceDomain, VoyzuSurfaceNavGroup, VoyzuSurfaceNavItem } from './navigation-types';

export interface SurfaceRegistration {
  packageName: string;
  roots: readonly string[];
  surface: UiSurface;
}
export interface SurfaceConfiguration {
  uiSurfaceProvider?: string;
  logo?: string;
}

const slots = ['topNav', 'developerNav', 'settings'] as const;
export const overrideSlots = [...slots, 'help', 'user'] as const;
const within = (path: string, root: string) => path === root || path.startsWith(root === '/' ? '/' : root + '/');
const fail = (message: string): never => { throw new Error('UI Surface: ' + message); };
const nonempty = (value: unknown, context: string) => {
  if (typeof value !== 'string' || !value.trim()) fail(context + ' must be a nonempty string.');
};
const object = (value: unknown) => value !== null && typeof value === 'object' && !Array.isArray(value);

export function primaryNavigationId(packageName: string, slot: PrimaryNavSlot, nav: SettingsNav, index: number) {
  return packageName + ':' + slot + ':' + (nav.routeId ?? index);
}

/** Convert ordered menu entries to the groups consumed by the frame. */
export function surfaceMenuGroups(entries: readonly UiSurfaceMenuEntry[], primaryId = ''): VoyzuSurfaceNavGroup[] {
  const groups: VoyzuSurfaceNavGroup[] = [];
  let ungrouped: VoyzuSurfaceNavItem[] = [];
  const flush = () => { if (ungrouped.length) { groups.push({ items: ungrouped }); ungrouped = []; } };
  const item = (entry: UiSurfaceMenuItem, id: string): VoyzuSurfaceNavItem => ({
    id, label: entry.label, icon: entry.icon, routeId: entry.routeId, path: entry.path, exactMatch: entry.exactMatch,
    children: entry.children?.map((child, i) => item(child, id + ':' + i)),
  });
  entries.forEach((entry, i) => {
    const id = primaryId + ':' + i;
    if ('items' in entry) {
      flush();
      groups.push({ label: entry.label, items: entry.items.map((child, j) => item(child, id + ':' + j)) });
    } else ungrouped.push(item(entry, id));
  });
  flush();
  return groups;
}

function visitMenu(primaryId: string, entries: readonly UiSurfaceMenuEntry[], routeById: Map<string, RegisteredPageRoute>, owners: Map<string,string>, appRoots: readonly string[]) {
  if (!Array.isArray(entries)) fail(primaryId + ': leftNavMenuItems must be an array.');
  const visit = (item: UiSurfaceMenuItem) => {
    if (!object(item)) fail(primaryId + ': invalid menu item.');
    nonempty(item.label, primaryId + ' menu item label');
    for (const key of Object.keys(item)) if (!['label','icon','routeId','path','exactMatch','children'].includes(key)) fail(primaryId + ': unsupported menu item property ' + key);
    if ([item.routeId, item.path, item.children].filter(v => v !== undefined).length !== 1) fail(primaryId + ': choose routeId, path or children.');
    if (item.exactMatch !== undefined && typeof item.exactMatch !== 'boolean') fail(primaryId + ': invalid exactMatch.');
    if (item.icon !== undefined) nonempty(item.icon, primaryId + ' icon');
    if (item.routeId !== undefined) {
      nonempty(item.routeId, primaryId + ' routeId');
      if (!routeById.has(item.routeId)) fail(primaryId + ': unknown route ' + item.routeId);
      const other = owners.get(item.routeId);
      if (other && other !== primaryId) fail('route ' + item.routeId + ' belongs to both ' + other + ' and ' + primaryId);
      owners.set(item.routeId, primaryId);
    }
    if (item.path !== undefined && (typeof item.path !== 'string' || !item.path.startsWith('/') || /[?#\\\\]/.test(item.path) ||
      item.path.split('/').some(p => p === '..' || p === '.') || !appRoots.some(root => within(item.path!, root)))) {
      fail(primaryId + ': placeholder path must remain inside an application-owned page root.');
    }
    if (item.children !== undefined) {
      if (!Array.isArray(item.children) || !item.children.length) fail(primaryId + ': children must be a nonempty array.');
      item.children.forEach(visit);
    }
  };
  for (const entry of entries) {
    if (!object(entry)) fail(primaryId + ': invalid menu entry.');
    if ('items' in entry) {
      for (const key of Object.keys(entry)) if (!['label','items'].includes(key)) fail(primaryId + ': unsupported group property ' + key);
      if (entry.label !== undefined) nonempty(entry.label, primaryId + ' group label');
      if (!Array.isArray(entry.items)) fail(primaryId + ': group items must be an array.');
      entry.items.forEach(visit);
    } else visit(entry);
  }
}

export function composeUiSurfaces(registrations: readonly SurfaceRegistration[], routes: readonly RegisteredPageRoute[], { uiSurfaceProvider, logo }: SurfaceConfiguration = {}) {
  const routeById = new Map(routes.map(route => [route.id, route]));
  const owners = new Map<string, string>();
  const ids = new Set<string>();
  const rootOwners = new Map<string, string>();
  const active: Array<{ id: string; packageName: string; slot: PrimaryNavSlot; nav: SettingsNav; roots: string[]; ordinal: number }> = [];
  const replacements: Partial<Record<UiSurfaceOverrideSlot, string>> = {};
  if (uiSurfaceProvider && !registrations.some(registration => registration.packageName === uiSurfaceProvider)) fail('provider must be an enabled application: ' + uiSurfaceProvider);
  for (const { packageName, surface } of registrations) {
    if (!object(surface)) fail(packageName + ': invalid uiSurface.');
    if ('help' in surface) fail(packageName + ': uiSurface.help is no longer supported; declare defaults in pageRouting.help.');
    for (const key of Object.keys(surface)) if (!['navigation','overrides'].includes(key)) fail(packageName + ': unsupported contribution ' + key);
    if (surface.overrides === undefined) continue;
    if (!object(surface.overrides)) fail(packageName + ': overrides must be an object.');
    if (packageName !== uiSurfaceProvider) fail(packageName + ': only the designated UI Surface provider can override slots.');
    for (const [key, loader] of Object.entries(surface.overrides)) {
      if (!overrideSlots.includes(key as UiSurfaceOverrideSlot)) fail(packageName + ': unknown override slot ' + key);
      if (typeof loader !== 'function') fail(packageName + ': ' + key + ' override must be a loader.');
      replacements[key as UiSurfaceOverrideSlot] = packageName;
    }
  }
  let ordinal = 0;
  for (const { packageName, surface, roots: appRoots } of registrations) {
    if (surface.navigation === undefined) continue;
    if (!object(surface.navigation)) fail(packageName + ': navigation must be an object.');
    for (const key of Object.keys(surface.navigation)) if (!slots.includes(key as PrimaryNavSlot)) fail(packageName + ': unknown navigation slot ' + key);
    for (const slot of slots) {
      const entries = surface.navigation[slot];
      if (entries === undefined) continue;
      if (!Array.isArray(entries)) fail(packageName + ': ' + slot + ' must be an array.');
      if (entries.length && replacements[slot]) fail(packageName + ': cannot contribute to overridden slot ' + slot);
      entries.forEach((nav: SettingsNav | PrimaryNav, index: number) => {
        if (!object(nav)) fail(packageName + ': invalid navigation entry.');
        const id = primaryNavigationId(packageName, slot, nav, index);
        if (ids.has(id)) fail('duplicate primary navigation destination ' + id);
        ids.add(id);
        const permitted = ['label','order','routeId','leftNavMenuItems', ...(slot === 'settings' ? [] : ['roots','leftNavHeader'])];
        for (const key of Object.keys(nav)) if (!permitted.includes(key)) fail(id + ': unsupported navigation property ' + key);
        nonempty(nav.label, id + ' label');
        if (nav.order !== undefined && !Number.isFinite(nav.order)) fail(id + ': invalid order.');
        if (slot !== 'settings' || nav.routeId !== undefined) nonempty(nav.routeId, id + ' routeId');
        if (nav.routeId && !routeById.has(nav.routeId)) fail(id + ': unknown primary route ' + nav.routeId);
        const owner = nav.routeId && owners.get(nav.routeId);
        if (owner && owner !== id) fail('route ' + nav.routeId + ' belongs to both ' + owner + ' and ' + id);
        if (nav.routeId) owners.set(nav.routeId, id);
        visitMenu(id, nav.leftNavMenuItems ?? [], routeById, owners, appRoots);
        const primary = nav as PrimaryNav;
        if (primary.leftNavHeader !== undefined && typeof primary.leftNavHeader !== 'function') fail(id + ': leftNavHeader must be a loader.');
        if (primary.roots !== undefined && !Array.isArray(primary.roots)) fail(id + ': roots must be an array.');
        const destinationRoot = nav.routeId ? routeById.get(nav.routeId)!.rootPath : '/settings';
        const navRoots = [...new Set([destinationRoot, ...(primary.roots ?? [])])];
        for (const root of navRoots) {
          if (typeof root !== 'string' || !root.startsWith('/') || /[?#\\\\]/.test(root)) fail(id + ': invalid page root ' + root);
          if (root !== '/settings' && !routes.some(route => route.rootPath === root)) fail(id + ': unknown page root ' + root);
          if (slot !== 'settings') {
            const other = rootOwners.get(root);
            if (other && other !== id) fail('page root ' + root + ' belongs to both ' + other + ' and ' + id);
            rootOwners.set(root,id);
          }
        }
        active.push({ id, packageName, slot, nav, roots: navRoots, ordinal: ordinal++ });
      });
    }
  }
  active.sort((a,b) => (a.nav.order ?? Number.POSITIVE_INFINITY) - (b.nav.order ?? Number.POSITIVE_INFINITY) || a.ordinal - b.ordinal);
  const policies = Object.fromEntries(routes.map(route => [route.id, { access: typeof route.access === 'function' ? undefined : route.access, custom: typeof route.access === 'function' }]));
  const links = routes.map(({ id, path }) => ({ id, path }));
  const areas: VoyzuComposedSurfaceDomain[] = [];
  const topNavigation: VoyzuTopNavigationItem[] = [];
  const developerNavigation: VoyzuTopNavigationItem[] = [];
  const settingsMenus: { rootPath: string; packageName: string; groups: VoyzuSurfaceNavGroup[] }[] = [];
  for (const { id, packageName, slot, nav, roots } of active) {
    const destination = nav.routeId ? routeById.get(nav.routeId) : undefined;
    const groups = surfaceMenuGroups(nav.leftNavMenuItems ?? [], id);
    const routeIds = [...owners.entries()].filter(([, owner]) => owner === id).map(([routeId]) => routeId);
    const defaultPath = destination?.path ?? links.find(link => routeIds.includes(link.id))?.path ?? '/settings';
    if (slot === 'settings') {
      settingsMenus.push({ rootPath: '/settings', packageName, groups: groups.map(group => ({ ...group, label: group.label ?? nav.label })) });
      continue;
    }
    const item: VoyzuTopNavigationItem = { id, label: nav.label, packageName, defaultPath, rootPath: roots[0], routeId: nav.routeId, slot };
    (slot === 'topNav' ? topNavigation : developerNavigation).push(item);
    const routePaths = links.filter(link => roots.some(root => within(routeById.get(link.id)!.rootPath, root)));
    areas.push({
      id, rootPath: roots[0], rootPaths: roots, ownedRouteIds: routeIds,
      packageName, label: nav.label, defaultPath, routePaths, linkPaths: links,
      routePolicies: policies, leftNav: groups, slot, topNavigationVisible: slot === 'topNav',
    });
  }
  if (settingsMenus.length) {
    const groups = settingsMenus.flatMap(menu => menu.groups);
    areas.push({
      id: 'settings', rootPath: '/settings', rootPaths: ['/settings'],
      ownedRouteIds: [...owners.entries()].filter(([, primary]) => active.some(x => x.id === primary && x.slot === 'settings')).map(([id]) => id),
      packageName: settingsMenus[0].packageName, label: 'Settings', defaultPath: '/settings',
      routePaths: links, linkPaths: links, routePolicies: policies,
      leftNav: groups, slot: 'settings', topNavigationVisible: false,
    });
  }
  return { areas, settingsMenus, topNavigation, developerNavigation, logo: logo ?? null, replacements };
}
