import 'server-only';
import type { AuthenticatedUser } from '@voyzu/runtime/contracts/authentication';
import type { PageContext, RegisteredPageRoute } from '@voyzu/runtime/contracts/page-routing';
import { resolvePageHelp } from '@voyzu/runtime/contracts/page-routing';
import type { SurfaceFrameProps } from '../frame/types';
import type { ReactNode } from 'react';
export { rootLandingDecision } from './landing';

/** Only rendering belongs to UI Surface. The Runtime has already authorized this page. */
export function createVoyzuPageRenderer(Frame: (props: SurfaceFrameProps & { user: AuthenticatedUser | null }) => ReactNode) {
  return {
    async render(route: RegisteredPageRoute, context: PageContext, user: AuthenticatedUser | null) {
      const Page = await route.loadPage();
      const page = <Page context={context} />;
      if (route.unframed) return page;
      return <Frame activeRoute={route} help={resolvePageHelp(route, context)} user={user}>{page}</Frame>;
    },
    landing(user: AuthenticatedUser) {
      return <Frame user={user}>{null}</Frame>;
    },
  };
}
