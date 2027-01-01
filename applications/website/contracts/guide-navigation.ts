import type { UiSurfaceMenuGroup, UiSurfaceMenuItem } from '@voyzu/runtime/contracts/ui-surface';
import { guideIndex, type GuideItem } from '../../../libraries/docs/index.ts';

function items(entries: Record<string, GuideItem>): UiSurfaceMenuItem[] {
  return Object.values(entries).map(({ document, children, ...item }) => ({
      ...item,
      ...(document ? { routeId: 'website.guides.page.' + document } : {}),
      ...(children ? { children: items(children) } : {}),
  }));
}

export const guideGroups: UiSurfaceMenuGroup[] = guideIndex.groups.map(group => ({
  label: group.label, items: items(group.items),
}));
