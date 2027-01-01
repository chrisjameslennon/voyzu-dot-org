import 'server-only';
import type { UiSurfaceHeaderProps } from '@voyzu/runtime/contracts/ui-surface';
import type { ComponentType, ReactNode } from 'react';
import { ApplicationSidebar } from './ApplicationSidebar';
import { activeNavigationArea } from '../navigation/active-area';
import Link from 'next/link';
import type { SurfaceFrameProps } from './types';
import type { VoyzuComposedSurfaceDomain, VoyzuTopNavigationItem } from '@voyzu/runtime/composition/navigation-types';
import { Surface } from '@voyzu/components/surface';
import TopMenuBar from '@voyzu/components/top-menu-bar';
import frame from '@voyzu/layout/css-modules/application-frame.layout.module.css';
export function PublicFrame({ children, activeRoute, areas, topNavigation = [], topNavigationOverride, developerTools, Header, headerKeys = [], brand }: SurfaceFrameProps & { areas: VoyzuComposedSurfaceDomain[]; topNavigation?: VoyzuTopNavigationItem[]; developerTools?: ReactNode; topNavigationOverride?: ReactNode; Header?: ComponentType<UiSurfaceHeaderProps & { areaId: string }>; headerKeys?: readonly string[]; brand?: string }) {
  const activeArea = activeNavigationArea(areas, activeRoute);
  const hasHeader = !!activeArea && headerKeys.includes(activeArea.id);
  const hasSidebar = !!activeArea?.leftNav.length || hasHeader;
  return <Surface className={[frame.frame, !hasSidebar ? frame.withoutSidebar : ""].join(" ")}>
    <TopMenuBar className={frame.top}
      brand={<Link href="/">{brand ? <img src={brand} alt="Home" style={{ maxHeight: 30, maxWidth: 150 }} /> : 'VOYZU'}</Link>}
      mobileTitle={topNavigationOverride === undefined ? activeArea?.label ?? "VOYZU" : undefined}
      customNavigation={topNavigationOverride !== undefined}
      navigationLabel="Applications"
      navigation={topNavigationOverride ?? topNavigation.map(item => item.defaultPath ? <Link key={item.id} href={item.defaultPath} aria-current={activeArea?.id === item.id ? 'page' : undefined}>{item.label}</Link> : <span key={item.id}>{item.label}</span>)}
      actions={developerTools}
    />
    <Surface as="aside" tone="muted" borderEnd className={frame.sidebar}><ApplicationSidebar brand={brand} area={hasSidebar ? activeArea : undefined} navigationAreas={topNavigation} Header={hasHeader ? Header : undefined} /></Surface>
    <Surface as="main" className={frame.main}>{children}</Surface>
  </Surface>;
}
