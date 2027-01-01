'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import styles from './copy-code.module.css';

export default function CopyCode({ text, children, disabled = false, label }: { text?: string; children: ReactNode; disabled?: boolean; label?: string }) {
  const content = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [status, setStatus] = useState('');
  useEffect(() => {
    setStatus('');
    return () => clearTimeout(timer.current);
  }, [text]);
  async function copy() {
    const value = text ?? content.current?.textContent ?? '';
    try {
      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(value);
      else {
        // Support development over a local-network HTTP address too.
        const previous = document.activeElement;
        const input = document.createElement('textarea');
        input.value = value;
        input.style.position = 'fixed';
        input.style.opacity = '0';
        document.body.appendChild(input);
        try {
          input.select();
          if (!document.execCommand('copy')) throw new Error('Copy failed');
        } finally {
          input.remove();
          if (previous instanceof HTMLElement) previous.focus();
        }
      }
      setStatus('Copied');
    } catch { setStatus('Unable to copy. Select and copy the text manually.'); }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus(''), 3000);
  }
  return <div className={styles.window}>
    <div className={styles.toolbar}>
      {label && <span className={styles.label}>{label}</span>}
      <span role="status" aria-live="polite">{status}</span>
      <button type="button" disabled={disabled} onClick={() => void copy()} aria-label="Copy code to clipboard">Copy</button>
    </div>
    <div ref={content}>{children}</div>
  </div>;
}
