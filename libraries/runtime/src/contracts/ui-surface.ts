import type { ComponentType } from 'react';
import type { AuthenticatedUser } from './authentication';

export type PrimaryNavSlot = 'topNav' | 'developerNav' | 'settings';
export type UiSurfaceOverrideSlot = PrimaryNavSlot | 'help' | 'user';
export type ComponentLoader<P = {}> = () => Promise<ComponentType<P>>;

export interface UiSurfaceMenuItem {
  label: string;
  icon?: string;
  routeId?: string;
  /** Placeholder URL within an application-owned page root. */
  path?: string;
  exactMatch?: boolean;
  children?: readonly UiSurfaceMenuItem[];
}
export interface UiSurfaceMenuGroup {
  label?: string;
  items: readonly UiSurfaceMenuItem[];
}
export type UiSurfaceMenuEntry = UiSurfaceMenuItem | UiSurfaceMenuGroup;
export interface UiSurfaceHeaderProps {
  presentation: 'expanded' | 'collapsed' | 'mobile';
}
export interface SettingsNav {
  label: string;
  order?: number;
  routeId?: string;
  leftNavMenuItems?: readonly UiSurfaceMenuEntry[];
}
export interface PrimaryNav extends SettingsNav {
  routeId: string;
  roots?: readonly string[];
  leftNavHeader?: ComponentLoader<UiSurfaceHeaderProps>;
}
/** Serializable help context resolved for the current page. */
export interface UiSurfaceHelpProps {
  applicationName?: string;
  routeId?: string;
  pageTitle?: string;
  path?: string;
  caption?: string;
  url?: string;
}
export type UiSurfaceUserMenuProps = Pick<AuthenticatedUser, 'code' | 'displayName' | 'email'> & {
  permissions: string[];
};
export interface UiSurfaceOverrides {
  topNav?: ComponentLoader;
  developerNav?: ComponentLoader;
  settings?: ComponentLoader;
  help?: ComponentLoader<UiSurfaceHelpProps>;
  user?: ComponentLoader<UiSurfaceUserMenuProps>;
}
/** Applications contribute to named slots. Only the project provider may override slots. */
export interface UiSurface {
  navigation?: {
    topNav?: readonly PrimaryNav[];
    developerNav?: readonly PrimaryNav[];
    settings?: readonly SettingsNav[];
  };
  overrides?: UiSurfaceOverrides;
}
