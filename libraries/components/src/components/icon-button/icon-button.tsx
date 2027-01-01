import { cloneElement, isValidElement, type ButtonHTMLAttributes, type HTMLAttributes, type ReactElement } from 'react';
import styles from './icon-button.module.css';

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  tone?: 'default' | 'inverse';
  /** Apply appearance to a supplied link/control instead of rendering a button. */
  asChild?: boolean;
}

export function IconButton({ label, tone = 'default', asChild = false, className = '', children, ...props }: IconButtonProps) {
  const attributes = { ...props, 'aria-label': label, title: props.title ?? label, className: `${styles.button} ${tone === 'inverse' ? styles.inverse : ''} ${className}` };
  if (asChild) {
    if (!isValidElement(children)) throw new Error('IconButton asChild requires one React element.');
    const child = children as ReactElement<HTMLAttributes<HTMLElement>>;
    return cloneElement(child, { ...attributes, className: `${attributes.className} ${child.props.className ?? ''}` });
  }
  return <button type="button" {...attributes}>{children}</button>;
}
