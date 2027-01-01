import { Fragment } from "react";
import styles from "./breadcrumbs.module.css";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface BreadcrumbsProps {
  items: readonly BreadcrumbItem[];
  className?: string;
}

export function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  if (items.length === 0) return null;

  return (
    <nav
      aria-label="Breadcrumb"
      className={`${styles.breadcrumb}${className ? ` ${className}` : ""}`}
    >
      {items.map((item, i) => (
        <Fragment key={i}>
          {item.href ? (
            <a href={item.href} className={styles.link}>{item.label}</a>
          ) : (
            <span className={styles.text}>{item.label}</span>
          )}
          <span className={styles.sep}>/</span>
        </Fragment>
      ))}
    </nav>
  );
}
