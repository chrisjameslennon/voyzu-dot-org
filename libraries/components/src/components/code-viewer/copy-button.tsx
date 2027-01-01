"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./code-viewer.module.css";

export function CopyButton({ code, inline = false, disabled = false }: { code: string; inline?: boolean; disabled?: boolean }) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; clearTimeout(timer.current); };
  }, []);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      if (!mounted.current) return;
      setStatus("copied");
    } catch {
      if (!mounted.current) return;
      setStatus("error");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus("idle"), 2000);
  }

  const label = status === "copied" ? "Copied!" : status === "error" ? "Unable to copy. Try again." : "Copy code";
  return <>
    <button type="button" className={styles.copyButton} data-inline={inline} disabled={disabled} data-copied={status === "copied"} onClick={() => void copyCode()} aria-label={label} title={label}>
      <svg className={styles.copyIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
        <rect x="8" y="8" width="12" height="13" rx="2" />
        <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
      </svg>
      <svg className={styles.checkIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m5 12 4 4L19 6" />
      </svg>
    </button>
    <span className={styles.status} role="status">{status === "idle" ? "" : label}</span>
  </>;
}
