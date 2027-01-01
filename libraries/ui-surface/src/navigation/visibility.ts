import type { AuthenticatedUser } from '@voyzu/runtime/contracts/authentication';
import type { VoyzuComposedSurfaceDomain, VoyzuSurfaceNavItem, VoyzuSurfaceNavGroup, VoyzuTopNavigationItem } from '@voyzu/runtime/composition/navigation-types';

type Policy = NonNullable<VoyzuComposedSurfaceDomain['routePolicies']>[string];

/** Visibility is a UI hint only; Page Routing/API Routing must enforce access independently. */
export function canShowRoute(policy: Policy | undefined, user: AuthenticatedUser | null): boolean {
  // Composed metadata records only the presence of a custom policy. Do not run
  // request-dependent authorization just to build a menu; Proxy enforces it.
  if (policy?.custom) return user !== null;
  if (policy?.access === 'public') return true;
  if (!user) return false;
  if (!policy?.access || policy.access === 'authenticated') return true;
  return policy.access.every(permission => user.permissions.includes(permission));
}
export function visibleItems(
  items: VoyzuSurfaceNavItem[],
  policies: VoyzuComposedSurfaceDomain['routePolicies'],
  user: AuthenticatedUser | null,
): VoyzuSurfaceNavItem[] {
  return items.flatMap(item => {
    // Groups survive only if a descendant survives, avoiding empty submenus.
    if (item.children) {
      const children = visibleItems(item.children, policies, user);
      return children.length ? [{ ...item, children }] : [];
    }
    return item.routeId ? (canShowRoute(policies?.[item.routeId], user) ? [item] : [])
      : (user ? [item] : []);
  });
}
export function visibleGroups(
  groups: VoyzuSurfaceNavGroup[],
  policies: VoyzuComposedSurfaceDomain['routePolicies'],
  user: AuthenticatedUser | null,
): VoyzuSurfaceNavGroup[] {
  return groups.flatMap(group => {
    const items = visibleItems(group.items, policies, user);
    return items.length ? [{ ...group, items }] : [];
  });
}
export function visibleNavigation(
  areas: VoyzuComposedSurfaceDomain[],
  topNavigation: VoyzuTopNavigationItem[],
  developerNavigation: VoyzuTopNavigationItem[],
  user: AuthenticatedUser | null,
  customNavigation = false,
) {
  const visibleAreas = areas.map(area => ({
    ...area,
    leftNav: visibleGroups(area.leftNav, area.routePolicies, user),
  }));
  const areaVisible = (id: string) => {
    const original = areas.find(area => area.id === id);
    const filtered = visibleAreas.find(area => area.id === id);
    if (!original || !filtered) return false;
    if (original.leftNav.length) return filtered.leftNav.some(group => group.items.length);
    return !!original.ownedRouteIds?.some(routeId => canShowRoute(original.routePolicies?.[routeId], user));
  };
  function firstVisiblePath(items: VoyzuSurfaceNavItem[], links: VoyzuComposedSurfaceDomain['linkPaths']): string | undefined {
    for (const item of items) {
      if (item.children) {
        const nested = firstVisiblePath(item.children, links);
        if (nested) return nested;
      } else if (item.routeId) {
        const path = links.find(link => link.id === item.routeId)?.path;
        if (path) return path;
      } else if (item.path) {
        return item.path;
      }
    }
    return undefined;
  }
  function availableNavigation(entries: VoyzuTopNavigationItem[]): VoyzuTopNavigationItem[] {
    return entries.flatMap(entry => {
      if (!areaVisible(entry.id)) return [];
      const area = visibleAreas.find(item => item.id === entry.id);
      if (!area) return [];
      // A child may be authorised even when the primary destination isn't.
      // Preserve the primary entry but direct it to the first visible child.
      const primaryAllowed = entry.routeId
        ? canShowRoute(area.routePolicies?.[entry.routeId], user)
        : false;
      if (primaryAllowed) return [entry];
      const fallbackPath = firstVisiblePath(area.leftNav.flatMap(group => group.items), area.linkPaths);
      return fallbackPath ? [{ ...entry, defaultPath: fallbackPath }] : [];
    });
  }
  const top = availableNavigation(topNavigation);
  const developer = availableNavigation(developerNavigation);
  const settings = visibleAreas.find(area => area.slot === 'settings');
  const hasSettings = !!settings?.leftNav.some(group => group.items.length);
  const settingsHome = settings?.linkPaths.find(link => link.path === '/settings');
  const settingsHomeAllowed = settingsHome && canShowRoute(settings?.routePolicies?.[settingsHome.id], user);
  const settingsPath = hasSettings && settings
    ? (settingsHomeAllowed ? '/settings' :
      firstVisiblePath(settings.leftNav.flatMap(group => group.items), settings.linkPaths))
    : undefined;
  return {
    visibleAreas, top, developer, hasSettings, settingsPath,
    noNavigation: !!user && !customNavigation && !top.length && !developer.length && !hasSettings,
  };
}
