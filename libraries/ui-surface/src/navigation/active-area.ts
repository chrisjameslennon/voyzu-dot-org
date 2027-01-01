import type { RegisteredPageRoute } from '@voyzu/runtime/contracts/page-routing';
import type { VoyzuComposedSurfaceDomain } from '@voyzu/runtime/composition/navigation-types';

/** Explicit route ownership wins; unlisted detail routes fall back to the longest matching root. */
export function activeNavigationArea(
  areas: readonly VoyzuComposedSurfaceDomain[],
  activeRoute?: Pick<RegisteredPageRoute, 'id' | 'path'>,
): VoyzuComposedSurfaceDomain | undefined {
  if (!activeRoute) return undefined;
  const owned = areas.find(area => area.ownedRouteIds?.includes(activeRoute.id));
  if (owned) return owned;
  const matchingRootLength = (area: VoyzuComposedSurfaceDomain): number => Math.max(-1,
    ...(area.rootPaths ?? [area.rootPath])
      .filter(root => activeRoute.path === root ||
        activeRoute.path.startsWith(root === '/' ? '/' : root + '/'))
      .map(root => root.length));
  return areas.map(area => ({ area, length: matchingRootLength(area) }))
    .filter(match => match.length >= 0)
    .sort((a, b) => b.length - a.length)[0]?.area;
}
