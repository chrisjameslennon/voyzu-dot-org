import 'server-only';
import type { ComponentProps, ReactNode } from 'react';
import Link from 'next/link';
import { IconButton } from '@voyzu/components/icon-button';
import type { UiSurfaceHelpProps, UiSurfaceUserMenuProps } from '@voyzu/runtime/contracts/ui-surface';
import type { AuthenticatedUser } from '@voyzu/runtime/contracts/authentication';
import type { VoyzuTopNavigationItem } from '@voyzu/runtime/composition/navigation-types';
import { visibleNavigation } from '../navigation/visibility';
import { activeNavigationArea } from '../navigation/active-area';
import { ApplicationHelpMenu } from './ApplicationHelpMenu';
import { ApplicationUserMenu } from './ApplicationUserMenu';
import { userMenuProps } from './user-menu-props';
import { DeveloperMenu } from './DeveloperMenu';
import { PublicFrame } from './PublicFrame';
import type { SurfaceFrameProps } from './types';

type FrameOptions = Omit<ComponentProps<typeof PublicFrame>, keyof SurfaceFrameProps | 'developerTools'> & {
  developerNavigation?: VoyzuTopNavigationItem[];
  TopNav?: () => ReactNode;
  DeveloperNav?: () => ReactNode;
  Settings?: () => ReactNode;
  User?: (user: UiSurfaceUserMenuProps) => ReactNode;
  Help?: (props: UiSurfaceHelpProps) => ReactNode;
};
/** UI visibility never substitutes for server-side route authorization. */
export function createApplicationFrame({
  developerNavigation = [], TopNav, DeveloperNav, Settings, User, Help, areas, topNavigation = [], ...other
}: FrameOptions) {
  return function ApplicationFrame({ user, ...props }: SurfaceFrameProps & { user: AuthenticatedUser | null }) {
    const { visibleAreas, top, developer, hasSettings, settingsPath, noNavigation } =
      visibleNavigation(areas, topNavigation, developerNavigation, user, !!(TopNav || DeveloperNav || Settings));
    const menuUser = user ? userMenuProps(user) : null;
    const help = props.help ?? {};
    const activeArea = activeNavigationArea(visibleAreas, props.activeRoute);
    const tools = <>
      {DeveloperNav ? <DeveloperNav /> : developer.length > 0 && <DeveloperMenu active={activeArea?.slot === 'developerNav'} applications={developer.filter(item => !!item.defaultPath).map(item => ({
        id: item.id, label: item.label, defaultPath: item.defaultPath!,
      }))} />}
      {Help ? <Help {...help} /> : help.caption ? <ApplicationHelpMenu {...help} /> : null}
      {Settings ? <Settings /> : hasSettings && <IconButton label="Settings" tone="inverse" aria-current={activeArea?.slot === 'settings' ? 'true' : undefined} asChild><Link href={settingsPath ?? "/settings"}><span className="material-symbols-outlined" aria-hidden="true">settings</span></Link></IconButton>}
      {menuUser && (User ? <User {...menuUser} /> : <ApplicationUserMenu {...menuUser} />)}
    </>;
    // Directly authorized pages are still shown even when there are no navigation entries.
    // Only the application landing page uses the empty-navigation fallback.
    // Valid direct links to other authorised/public pages retain their content.
    const onLanding = !props.activeRoute || props.activeRoute.path === '/';
    const children = noNavigation && onLanding
      ? <><h1>No authorised pages</h1><p>Your account has no accessible application pages.</p></>
      : props.children;
    return <PublicFrame {...other} {...props} children={children} areas={visibleAreas} topNavigation={top} developerTools={tools} topNavigationOverride={TopNav ? <TopNav /> : undefined} />;
  };
}
