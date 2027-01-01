import type { ReactNode } from 'react';
import type { NavSection } from '../lib/types/nav-types';
import { IconButton } from '../icon-button/icon-button';
import layout from '@voyzu/layout/css-modules/top-bar.layout.module.css';
import styles from './top-menu-bar.module.css';

export interface TopMenuBarProps {
  sections?: NavSection[];
  activeItem?: string;
  onSelect?: (item: string) => void;
  navigation?: ReactNode;
  customNavigation?: boolean;
  navigationLabel?: string;
  brand?: ReactNode;
  mobileTitle?: ReactNode;
  actions?: ReactNode;
  className?: string;
  logoSrc?: string;
  settingsActive?: boolean;
  onSettingsSelect?: () => void;
}

export default function TopMenuBar({ sections = [], activeItem, onSelect, navigation, customNavigation = false, navigationLabel = 'Primary navigation', brand, mobileTitle, actions, className = '', logoSrc, settingsActive = false, onSettingsSelect }: TopMenuBarProps) {
  return <header className={layout.bar + ' ' + styles.bar + ' ' + className}>
    {(brand || logoSrc) && <div className={layout.brand + ' ' + styles.brand}>{brand ?? <img src={logoSrc} alt="Logo" className={styles.logo} />}</div>}
    {mobileTitle && <span className={layout.mobileTitle + ' ' + styles.mobileTitle}>{mobileTitle}</span>}
    <nav aria-label={navigationLabel} className={layout.navigation + ' ' + styles.navigation + (customNavigation ? ' ' + layout.customNavigation : '')}>
      {navigation ?? sections.map(section => <button type="button" key={section.label} aria-current={activeItem === section.label ? 'page' : undefined} onClick={() => onSelect?.(section.label)}>{section.label}</button>)}
    </nav>
    <div className={layout.actions}>
      {onSettingsSelect && <IconButton label="Settings" tone="inverse" aria-pressed={settingsActive} onClick={onSettingsSelect}><span className="material-symbols-outlined" aria-hidden="true">settings</span></IconButton>}
      {actions}
    </div>
  </header>;
}
