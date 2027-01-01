'use client';

import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import type { NavGroup, NavItem } from '../lib/types/nav-types';
import styles from './left-nav.module.css';
import { createPortal } from 'react-dom';
import { readCollapsedPreference, writeCollapsedPreference } from './left-nav-state';

export interface LeftNavProps {
  groups: NavGroup[];
  currentPath: string;
  onNavigate: (path: string) => void;
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
  isCollapseLocked?: boolean;
  autoClose?: boolean;
  headerSlot?: React.ReactNode;
  preserveScrollKey?: string;
  /** Optional localStorage key for the user's collapse/expand preference. */
  persistKey?: string;
  expandedWidth?: string;
  autoScrollActive?: boolean;
  /** Wrap long labels instead of truncating them with an ellipsis. */
  wrapLabels?: boolean;
  /** CSS font size for menu icons; numbers are pixels. */
  iconSize?: React.CSSProperties['fontSize'];
  /** CSS font size for submenu expand indicators; numbers are pixels. */
  expandIndicatorSize?: React.CSSProperties['fontSize'];
  /** Draw a vertical guide beside expanded children. */
  showChildGuide?: boolean;
}

function isNavItemActive(item: NavItem, currentPath: string): boolean {
  // Expandable groups toggle their children; their fallback paths are not page links.
  if (item.children?.length) return false;
  return currentPath === item.path || (!item.exactMatch && currentPath.startsWith(item.path + '/'));
}

function findActiveBranch(groups: NavGroup[], currentPath: string): Set<NavItem> {
  let activeBranch: NavItem[] = [];
  let longestPath = -1;

  const collectMatches = (items: NavItem[], parents: NavItem[] = []) => {
    for (const item of items) {
      const branch = [...parents, item];
      if (isNavItemActive(item, currentPath) && item.path.length > longestPath) {
        activeBranch = branch;
        longestPath = item.path.length;
      }
      if (item.children?.length) collectMatches(item.children, branch);
    }
  };

  groups.forEach(group => collectMatches(group.items));
  // Highlight the selected page and its actual ancestors, not groups sharing a fallback URL.
  return new Set(activeBranch);
}

function collectActiveAncestors(items: NavItem[], currentPath: string, parents: string[] = []): string[] {
  for (const item of items) {
    if (isNavItemActive(item, currentPath)) {
      return item.children?.length ? [...parents, item.path] : parents;
    }
    if (item.children?.length) {
      const found = collectActiveAncestors(item.children, currentPath, [...parents, item.path]);
      if (found.length || item.children.some(c => isNavItemActive(c, currentPath))) {
        return found.length ? found : [...parents, item.path];
      }
    }
  }
  return [];
}

function hasActiveDescendant(children: NavItem[] | undefined, currentPath: string): boolean {
  if (!children) return false;
  return children.some(c =>
    isNavItemActive(c, currentPath) ||
    hasActiveDescendant(c.children, currentPath)
  );
}

const LeftNav: React.FC<LeftNavProps> = ({
  groups,
  currentPath,
  onNavigate,
  isCollapsed,
  setIsCollapsed,
  isCollapseLocked = false,
  autoClose = false,
  headerSlot,
  preserveScrollKey,
  persistKey,
  expandedWidth,
  autoScrollActive = false,
  wrapLabels = false,
  iconSize,
  expandIndicatorSize,
  showChildGuide = false,
}) => {
  const activeBranch = findActiveBranch(groups, currentPath);
  const [expandedItems, setExpandedItems] = useState<string[]>(() =>
    groups.flatMap(group => collectActiveAncestors(group.items, currentPath))
  );
  const [openCollapsedMenu, setOpenCollapsedMenu] = useState<string | null>(null);
  const [tooltip, setTooltip] = useState<{ path: string; top: number; left: number } | null>(null);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });
  const navContainerRef = useRef<HTMLDivElement>(null);
  const lastAutoScrolledPathRef = useRef<string | null>(null);
  const restoredKey = useRef<string | undefined>(undefined);
  const animateCollapse = useRef(false);

  useLayoutEffect(() => {
    if (!persistKey) { restoredKey.current = undefined; return; }
    if (restoredKey.current === persistKey) return;
    restoredKey.current = persistKey;
    const saved = readCollapsedPreference(persistKey);
    if (saved !== undefined) {
      setIsCollapsed(saved);
    }
  }, [persistKey, setIsCollapsed]);

  function toggleCollapsed() {
    if (isCollapseLocked) return;
    animateCollapse.current = true;
    const next = !isCollapsed;
    // Only user toggles are persisted, never responsive or parent-forced collapse.
    if (persistKey) {
      writeCollapsedPreference(persistKey, next);
    }
    setIsCollapsed(next);
  }

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as HTMLElement;
      if (openCollapsedMenu && (!target.closest || !target.closest(`.${styles.navItemWrapper}`) && !target.closest(`.${styles.floatingMenu}`))) {
        setOpenCollapsedMenu(null);
      }
    }
    if (openCollapsedMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [openCollapsedMenu]);

  useEffect(() => {
    if (!preserveScrollKey) return;
    const savedScrollTop = window.sessionStorage.getItem(preserveScrollKey);
    if (!savedScrollTop) return;
    const scrollTop = Number(savedScrollTop);
    if (!Number.isFinite(scrollTop)) return;
    requestAnimationFrame(() => {
      if (navContainerRef.current) {
        navContainerRef.current.scrollTop = scrollTop;
      }
    });
  }, [preserveScrollKey]);

  useEffect(() => {
    if (!autoScrollActive || !navContainerRef.current) return;
    if (lastAutoScrolledPathRef.current === currentPath) return;
    requestAnimationFrame(() => {
      const navContainer = navContainerRef.current;
      if (!navContainer) return;
      const pathItems = Array.from(navContainer.querySelectorAll('[data-nav-path]'));
      const currentPathItem = pathItems.find(
        item => item instanceof HTMLElement && item.dataset.navPath === currentPath
      );
      const activeItems = navContainer.querySelectorAll(`.${styles.navButtonActive}`);
      const activeItem = currentPathItem ?? activeItems[activeItems.length - 1];
      if (activeItem instanceof HTMLElement) {
        activeItem.scrollIntoView({ block: 'center' });
        lastAutoScrolledPathRef.current = currentPath;
      }
    });
  }, [autoScrollActive, currentPath, expandedItems]);

  const persistScrollTop = () => {
    if (!preserveScrollKey || !navContainerRef.current) return;
    window.sessionStorage.setItem(preserveScrollKey, String(navContainerRef.current.scrollTop));
  };

  // Auto-expand all ancestor parents when a descendant path is active
  useEffect(() => {
    const ancestors = groups.flatMap(g => collectActiveAncestors(g.items, currentPath));
    if (ancestors.length === 0) return;
    setExpandedItems(prev => {
      if (autoClose) return ancestors;
      const next = new Set(prev);
      ancestors.forEach(a => next.add(a));
      return Array.from(next);
    });
  }, [autoClose, currentPath, groups]);

  const toggleExpand = (label: string, depth: number) => {
    if (isCollapsed) {
      setOpenCollapsedMenu(prev => prev === label ? null : label);
      return;
    }
    setExpandedItems(prev =>
      prev.includes(label)
        ? prev.filter(i => i !== label)
        : autoClose && depth === 0
          ? [label]
          : [...prev, label]
    );
  };

  const handleNavItemClick = (item: NavItem, depth: number) => {
    if (item.children && item.children.length > 0) {
      toggleExpand(item.path, depth);
    } else {
      persistScrollTop();
      onNavigate(item.path);
      if (isCollapsed) setOpenCollapsedMenu(null);
    }
  };

  const renderNavItem = (item: NavItem, depth = 0) => {
    const hasChildren = !!item.children && item.children.length > 0;
    const hasActiveChild = hasActiveDescendant(item.children, currentPath);
    const isExpanded = expandedItems.includes(item.path) || (!autoClose && hasActiveChild);
    const isActive = activeBranch.has(item);
    const childIndentStyle = !isCollapsed && depth > 0
      ? { paddingLeft: `${0.75 + depth * 1.25}rem` }
      : undefined;

    const itemKey = item.id ?? `${depth}:${item.label}:${item.path}`;

    return (
      <div key={itemKey} className={`${styles.navItemWrapper} group`} onMouseLeave={() => setTooltip(null)}>
        <button
          data-nav-path={item.path}
          aria-label={isCollapsed ? item.label : undefined}
          onMouseEnter={event => {
            if (!isCollapsed) return;
            const rect = event.currentTarget.getBoundingClientRect();
            setTooltip({ path: item.path, top: rect.top + rect.height / 2, left: rect.right });
          }}
          onFocus={event => {
            if (!isCollapsed) return;
            const rect = event.currentTarget.getBoundingClientRect();
            setTooltip({ path: item.path, top: rect.top + rect.height / 2, left: rect.right });
          }}
          onBlur={() => setTooltip(null)}
          onClick={event => {
            const rect = event.currentTarget.getBoundingClientRect();
            setMenuPosition({ top: Math.min(rect.top, window.innerHeight - 120), left: rect.right });
            setTooltip(null);
            handleNavItemClick(item, depth);
          }}
          className={`${styles.navButton} ${isCollapsed ? styles.navButtonCollapsed : ''} ${
            isActive ? styles.navButtonActive : ''
          } ${depth > 0 ? styles.childNavItem : ''}`}
          style={childIndentStyle}
        >
          {item.icon && (
            <div className={styles.navIconBox}>
              <span className={`material-symbols-outlined ${styles.navIcon}`} style={{ fontSize: iconSize }}>{item.icon}</span>
            </div>
          )}
          {!isCollapsed && <span className={`${styles.navLabel} ${wrapLabels ? styles.wrapLabel : ''}`}>{item.label}</span>}

          {!isCollapsed && item.endContent && (
            <span className={styles.navEndContent}>{item.endContent}</span>
          )}

          {!isCollapsed && hasChildren && (
            <span style={{ fontSize: expandIndicatorSize }} className={`material-symbols-outlined ${styles.chevron} ${isExpanded ? styles.chevronExpanded : ''}`}>
              expand_more
            </span>
          )}

          {isCollapsed && hasChildren && (
            <span className={styles.chevronCollapsed}>
              <span style={{ fontSize: expandIndicatorSize }} className="material-symbols-outlined text-[14px]">expand_more</span>
            </span>
          )}
        </button>

        {isCollapsed && depth === 0 && tooltip?.path === item.path && openCollapsedMenu !== item.path && createPortal(
          <div className={styles.navTooltip} style={{ top: tooltip.top, left: tooltip.left }}>
            <div className={styles.navTooltipContent}>{item.label}</div>
          </div>, document.body
        )}

        {!isCollapsed && hasChildren && isExpanded && (
          <div className={`${styles.children} ${showChildGuide ? styles.childGuide : ''}`}
            style={{ '--left-nav-guide-offset': `${1.4 + depth * 1.25}rem` } as React.CSSProperties}>
            {item.children?.map(child => renderNavItem(child, depth + 1))}
          </div>
        )}

        {isCollapsed && depth === 0 && hasChildren && openCollapsedMenu === item.path && createPortal(
          <div className={styles.floatingMenu} style={{ top: menuPosition.top, left: menuPosition.left, maxHeight: `calc(100dvh - ${menuPosition.top + 12}px)` }}>
            <div className={styles.floatingHeader}>
              <span className={styles.floatingTitle}>{item.label}</span>
              <button
                onClick={e => { e.stopPropagation(); setOpenCollapsedMenu(null); }}
                className={styles.closeButton}
              >
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            </div>
            {item.children?.map(child => renderFloatingItem(child, 0))}
          </div>, document.body
        )}
      </div>
    );
  };

  const renderFloatingItem = (item: NavItem, depth: number): React.ReactNode => {
    const hasChildren = !!item.children && item.children.length > 0;
    const floatingKey = `__floating__${item.path}`;
    const isFloatingExpanded = expandedItems.includes(floatingKey) || hasActiveDescendant(item.children, currentPath);
    const isChildActive = activeBranch.has(item);

    return (
      <React.Fragment key={item.id ?? item.path}>
        <button
          onClick={e => {
            e.stopPropagation();
            if (hasChildren) {
              setExpandedItems(prev =>
                prev.includes(floatingKey)
                  ? prev.filter(i => i !== floatingKey)
                  : autoClose
                    ? [floatingKey]
                    : [...prev, floatingKey]
              );
            } else {
              persistScrollTop();
              onNavigate(item.path);
              setOpenCollapsedMenu(null);
            }
          }}
          className={`${styles.floatingItem} ${isChildActive ? styles.floatingItemActive : ''}`}
          style={{ paddingLeft: `${1 + depth * 1}rem` }}
        >
          {item.icon && <span style={{ fontSize: iconSize }} className="material-symbols-outlined text-[18px] opacity-70">{item.icon}</span>}
          <span className={`${styles.floatingLabel} ${wrapLabels ? styles.wrapLabel : ''}`}>{item.label}</span>
          {item.endContent && <span className={styles.floatingEndContent}>{item.endContent}</span>}
          {hasChildren && (
            <span style={{ fontSize: expandIndicatorSize }} className={`material-symbols-outlined ${styles.floatingChevron} ${isFloatingExpanded ? styles.chevronExpanded : ''}`}>
              expand_more
            </span>
          )}
        </button>
        {hasChildren && isFloatingExpanded && item.children!.map(child => renderFloatingItem(child, depth + 1))}
      </React.Fragment>
    );
  };

  return (
    <aside
      className={`${styles.leftNav} ${isCollapsed ? styles.collapsed : styles.expanded}`}
      data-animate-collapse={animateCollapse.current}
      style={!isCollapsed && expandedWidth ? { width: expandedWidth, minWidth: expandedWidth } : undefined}
    >

      {!isCollapseLocked && (
        <div className={`${styles.toggleWrapper} group/toggle`}>
          <button onClick={toggleCollapsed} className={styles.toggleButton}>
            <span className="material-symbols-outlined text-[16px] font-bold">
              {isCollapsed ? 'chevron_right' : 'chevron_left'}
            </span>
          </button>
          <div className={styles.tooltip}>
            <div className={styles.tooltipContent}>{isCollapsed ? 'Expand' : 'Collapse'}</div>
          </div>
        </div>
      )}

      {headerSlot}

      {headerSlot && <div className={styles.separator} />}

      <div
        ref={navContainerRef}
        onScroll={() => { persistScrollTop(); setTooltip(null); setOpenCollapsedMenu(null); }}
        className={`${styles.navContainer} ${isCollapsed ? styles.navContainerCollapsed : ''} custom-scrollbar`}
      >
        {groups.map((group, idx) => (
          <React.Fragment key={idx}>
            {isCollapsed
              ? <div className={styles.sectionDivider} />
              : group.label && <div className={styles.sectionHeader}>{group.label}</div>
            }
            {group.items.map(item => renderNavItem(item))}
          </React.Fragment>
        ))}
      </div>
    </aside>
  );
};

export default LeftNav;
