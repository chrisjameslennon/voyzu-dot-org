import type { ReactNode } from "react";
import { CopyButton } from "./copy-button";
import styles from "./code-viewer.module.css";

export function ViewerFrame({ code, copy, className, label, children }: {
  code: string; copy: boolean; className: string; label: string; children: ReactNode;
}) {
  return <div className={`${styles.viewer} ${className}`} data-copy={copy}>
    <div className={styles.content} role="region" aria-label={label} tabIndex={0}>{children}</div>
    {copy && <CopyButton key={code} code={code} />}
  </div>;
}
