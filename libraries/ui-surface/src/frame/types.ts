import type { ReactNode } from 'react';
import type { UiSurfaceHelpProps } from '@voyzu/runtime/contracts/ui-surface';
import type { RegisteredPageRoute } from '@voyzu/runtime/contracts/page-routing';

export interface SurfaceFrameProps {
  activeRoute?: RegisteredPageRoute;
  help?: UiSurfaceHelpProps;
  children: ReactNode;
}
