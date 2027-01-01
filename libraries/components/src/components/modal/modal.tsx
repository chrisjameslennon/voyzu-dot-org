"use client";

import { useEffect, useId, useRef, type ReactNode, type Ref } from "react";
import styles from "./modal.module.css";

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  size?: "small" | "default" | "wide";
  closeOnBackdrop?: boolean;
  dismissible?: boolean;
  bodyRef?: Ref<HTMLDivElement>;
}

export function Modal({ open, onClose, title, children, footer, size = "default", closeOnBackdrop = false, dismissible = true, bodyRef }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const backdropPress = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;
    // showModal supplies the top layer, inert background, focus containment and restoration.
    dialog.showModal();
    const previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.documentElement.style.overflow = previousOverflow;
    };
  }, [open]);

  return <dialog ref={dialogRef} className={styles.dialog} data-size={size} aria-labelledby={titleId}
    onCancel={event => { event.preventDefault(); if (dismissible) onClose(); }}
    onClose={event => { if (open && !event.currentTarget.open) onClose(); }}
    onPointerDown={event => { backdropPress.current = event.target === event.currentTarget; }}
    onClick={event => {
      if (backdropPress.current && event.target === event.currentTarget && closeOnBackdrop && dismissible) onClose();
      backdropPress.current = false;
    }}>
    {open && <>
      <header className={styles.header}>
        <h2 id={titleId} className={styles.title}>{title}</h2>
        {dismissible && <button type="button" className={styles.close} aria-label="Close dialog" onClick={onClose}>×</button>}
      </header>
      <div className={styles.body} ref={bodyRef}>{children}</div>
      {footer != null && <footer className={styles.footer}>{footer}</footer>}
    </>}
  </dialog>;
}
