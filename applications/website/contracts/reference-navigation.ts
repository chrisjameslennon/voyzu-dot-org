import type { UiSurfaceMenuGroup } from '@voyzu/runtime/contracts/ui-surface';
import { referenceIndex } from '../../../libraries/ui-reference/index.ts';

export const referenceGroups: UiSurfaceMenuGroup[] = referenceIndex.groups.map(group => ({
  label: group.label,
  items: Object.values(group.items).map(({ page, ...item }) => ({ ...item, routeId: 'website.ui-reference.page.' + page })),
}));
