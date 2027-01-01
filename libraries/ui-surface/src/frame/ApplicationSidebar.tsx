'use client';
import type { ComponentType } from 'react';
import type { UiSurfaceHeaderProps } from '@voyzu/runtime/contracts/ui-surface';
import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { LeftNav, MobileNavDrawer, IconButton, useLeftNavState, type NavItem } from '@voyzu/components';
import { useIsTablet, useIsTabletUp } from '@voyzu/layout/responsive';
import type { VoyzuTopNavigationItem, VoyzuComposedSurfaceDomain, VoyzuSurfaceNavItem } from '@voyzu/runtime/composition/navigation-types';
import frame from '@voyzu/layout/css-modules/application-frame.layout.module.css';
export function ApplicationSidebar({ area, navigationAreas, Header, brand }: { brand?: string; area?: VoyzuComposedSurfaceDomain; navigationAreas: VoyzuTopNavigationItem[]; Header?: ComponentType<UiSurfaceHeaderProps & { areaId: string }> }) {
  const [collapsed, setCollapsed] = useLeftNavState('voyzu.sidebar.collapsed');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const isTablet = useIsTablet();
  const isTabletUp = useIsTabletUp();
  // Tablet forces a rail without overwriting the user's persisted desktop choice.
  const effectiveCollapsed = isTablet || collapsed;
  const router = useRouter();
  const pathname = usePathname();
  const paths = new Map((area?.linkPaths ?? []).map(route => [route.id, route.path]));
  const mapItems = (items: VoyzuSurfaceNavItem[]): NavItem[] => items.map(item => ({
    id: item.id, label: item.label, icon: item.icon ?? '', exactMatch: item.exactMatch,
    path: item.routeId ? paths.get(item.routeId)! : item.path ?? area?.rootPath ?? '/',
    children: item.children ? mapItems(item.children) : undefined,
  }));
  const groups = (area?.leftNav ?? []).map(group => ({label: group.label, items: mapItems(group.items)}));
  return <>
    {(area || navigationAreas.length > 0) && <IconButton className={frame.mobileTrigger} label="Open navigation" tone="inverse" aria-expanded={drawerOpen && !isTabletUp} onClick={() => setDrawerOpen(true)}>
      <span className="material-symbols-outlined" aria-hidden="true">menu</span>
    </IconButton>}
    {area && <div className={frame.desktopOnly}><LeftNav groups={groups}
      persistKey="voyzu.sidebar.collapsed"
      currentPath={pathname} onNavigate={path => router.push(path)} isCollapsed={effectiveCollapsed} setIsCollapsed={setCollapsed} isCollapseLocked={isTablet}
      headerSlot={Header ? <Header areaId={area.id} presentation={effectiveCollapsed ? 'collapsed' : 'expanded'} /> : undefined}
      preserveScrollKey={'voyzu-nav:' + area.id} /></div>}
    <MobileNavDrawer isOpen={drawerOpen && !isTabletUp} onClose={() => setDrawerOpen(false)}
      domains={navigationAreas.map(item => item.label)} activeDomain={area?.label ?? ''}
      onSelectDomain={label => {const selected = navigationAreas.find(item => item.label === label); if(selected?.defaultPath) router.push(selected.defaultPath);}}
      navSections={groups.map(group => ({sectionLabel: group.label === "Settings" ? "Settings Menu" : group.label, items: group.items}))}
      currentPath={pathname} onNavigate={path => router.push(path)} showCompanySelector={false} logoSrc={brand}
      // Mount the mobile replacement only while visible: headers may fetch data
      // or own interactive state, so avoid a second hidden instance on desktop.
      headerSlot={drawerOpen && !isTabletUp && area && Header ? <Header areaId={area.id} presentation="mobile" /> : undefined} />
  </>;
}
