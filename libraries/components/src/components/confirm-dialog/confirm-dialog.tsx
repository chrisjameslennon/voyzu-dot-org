"use client";

import type { ReactNode } from "react";

import { Modal } from "../modal/modal";
import styles from "./confirm-dialog.module.css";

export interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: ReactNode;
  icon?: string;
  size?: "default" | "wide";
  confirmLabel?: string;
  confirmVariant?: "danger" | "primary";
  onClose: () => void;
  onConfirm: () => void;
}

export function ConfirmDialog({
  isOpen,
  title,
  message,
  icon,
  size = "default",
  confirmLabel = "Confirm",
  confirmVariant = "danger",
  onClose,
  onConfirm,
}: ConfirmDialogProps) {
  return <Modal open={isOpen} onClose={onClose} size={size === "wide" ? "default" : "small"}
    title={<>{icon && <span className={`material-symbols-outlined ${styles.icon}`} aria-hidden="true">{icon} </span>}{title}</>}
    footer={<>
      <button type="button" autoFocus onClick={onClose} className={styles.btnCancel}>Cancel</button>
      <button type="button" onClick={onConfirm} className={confirmVariant === "danger" ? styles.btnConfirmDanger : styles.btnConfirmPrimary}>{confirmLabel}</button>
    </>}>
    <div className={styles.message}>{message}</div>
  </Modal>;
}
