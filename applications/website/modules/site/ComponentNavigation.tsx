'use client';

import website from '@voyzu/layout/css-modules/website.layout.module.css';


import { useRouter } from 'next/navigation';
import { LeftNav, useLeftNavState, type NavItem } from '@voyzu/components';
import type { UiSurfaceMenuGroup, UiSurfaceMenuItem } from '@voyzu/runtime/contracts/ui-surface';

export function Navigation({ groups, paths, currentPath }: {
  groups: readonly UiSurfaceMenuGroup[]; paths: Record<string, string>; currentPath: string;
}) {
  const router = useRouter();
  const persistKey = 'website.documentation.collapsed';
  const [isCollapsed, setIsCollapsed] = useLeftNavState(persistKey);
  function items(entries: readonly UiSurfaceMenuItem[], prefix: string): NavItem[] {
    return entries.map((item, index) => {
      const id = prefix + ":" + index;
      const children = item.children ? items(item.children, id) : undefined;
      return {
        id, label: item.label, icon: item.icon ?? '', exactMatch: item.exactMatch,
        path: (item.routeId ? paths[item.routeId] : item.path) ?? children?.[0]?.path ?? '/guides',
        children,
      };
    });
  }
  return <div className={website.websiteSidebar}>
    <LeftNav groups={groups.map((group, index) => ({ label: group.label, items: items(group.items, String(index)) }))}
      currentPath={currentPath} onNavigate={path => router.push(path)}
      isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} persistKey={persistKey}
      preserveScrollKey={`website.nav.${currentPath.startsWith('/guides') ? 'docs' : 'ui-reference'}`}
      expandedWidth="16rem" wrapLabels iconSize={16} expandIndicatorSize={16} showChildGuide />
  </div>;
}
