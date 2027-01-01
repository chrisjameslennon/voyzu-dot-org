import type { DeclarativeRouteAccess } from '../contracts/access';
export interface VoyzuSurfaceNavItem {
  id?: string;
  label: string;
  icon?: string;
  routeId?: string;
  path?: string;
  exactMatch?: boolean;
  children?: VoyzuSurfaceNavItem[];
}
export interface VoyzuSurfaceNavGroup {
  label?: string;
  slotId?: string;
  items: VoyzuSurfaceNavItem[];
}
export interface VoyzuComposedSurfaceDomain {
  id: string;
  rootPath: string;
  rootPaths?: string[];
  ownedRouteIds?: string[];
  packageName: string;
  label: string;
  defaultPath: string;
  routePaths: Array<{ id: string; path: string }>;
  linkPaths: Array<{ id: string; path: string }>;
  routePolicies?: Record<string, { access?: DeclarativeRouteAccess; custom?: boolean }>;
  leftNav: VoyzuSurfaceNavGroup[];
  topNavigationVisible?: boolean;
  slot?: 'topNav' | 'developerNav' | 'settings';
}
export interface VoyzuTopNavigationItem {
  id: string;
  label: string;
  packageName: string;
  defaultPath?: string;
  rootPath?: string;
  slot?: 'topNav' | 'developerNav' | 'settings';
  routeId?: string;
}
