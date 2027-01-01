import type { UiSurface } from '@voyzu/runtime/contracts/ui-surface';
import { guideGroups } from './guide-navigation';
import { referenceGroups } from './reference-navigation';

export const uiSurface = {
  overrides: {
    settings: () => import('../modules/website/components/PublicControls').then(m => m.PublicSettings),
    user: () => import('../modules/website/components/PublicControls').then(m => m.PublicUser),
  },
  navigation: {
    topNav: [
      { label: 'Home', routeId: 'website.home', order: 10 },
      { label: 'Libraries', routeId: 'website.libraries', order: 15 },
      { label: 'UI', routeId: 'website.ui-reference.page.importing-references', order: 20, leftNavMenuItems: referenceGroups },
      { label: 'Developer Guide', routeId: 'website.guides.home', order: 50, leftNavMenuItems: guideGroups },
      { label: 'Toolkit', routeId: 'website.toolkit', order: 40 },
      { label: 'Applications', routeId: 'website.applications', order: 60 },
    ],
  },
} as const satisfies UiSurface;
