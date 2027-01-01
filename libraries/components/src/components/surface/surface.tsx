import type { HTMLAttributes } from 'react';
import styles from './surface.module.css';

export interface SurfaceProps extends HTMLAttributes<HTMLElement> {
  as?: 'div' | 'main' | 'aside' | 'section';
  tone?: 'default' | 'muted';
  borderEnd?: boolean;
}

/** Themed container; positioning and dimensions are supplied by the caller. */
export function Surface({ as: Tag = 'div', tone = 'default', borderEnd = false, className = '', ...props }: SurfaceProps) {
  return <Tag {...props} className={`${styles.surface} ${tone === 'muted' ? styles.muted : ''} ${borderEnd ? styles.borderEnd : ''} ${className}`} />;
}
