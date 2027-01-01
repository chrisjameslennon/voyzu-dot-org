"use client";

import React, { useState, useRef, useEffect } from "react";
import styles from "./user-menu.module.css";

interface UserMenuProps {
  code?: string;
  email?: string | null;
  displayName?: string;
  children?: React.ReactNode;
  onProfile?: () => void;
  onPreferences?: () => void;
  onLogout?: () => void | Promise<void>;
}

function initials(value: string): string {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

const UserMenu: React.FC<UserMenuProps> = ({
  code,
  email,
  displayName,
  children,
  onProfile,
  onPreferences,
  onLogout,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  if (!code) return null;

  const label = displayName || code;
  const avatarLabel = initials(label) || code.slice(0, 2).toUpperCase();

  const openProfile = () => {
    setIsOpen(false);
    onProfile?.();
  };

  const logout = async () => {
    setIsLoggingOut(true);
    try {
      await onLogout?.();
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <div className={styles.wrapper} ref={menuRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={styles.triggerButton}
        aria-label="Open user menu"
      >
        {avatarLabel}
      </button>

      {isOpen && (
        <div className={styles.menu}>
          <div className={styles.userInfo}>
            <p className={styles.userName}>{label}</p>
            {email && <p className={styles.userEmail}>{email}</p>}
            {children && <div className={styles.extraContent} onClick={() => setIsOpen(false)}>{children}</div>}
          </div>
          {onProfile && <button
            type="button"
            className={styles.menuItem}
            onClick={openProfile}
          >
            Profile
          </button>}
          {onPreferences && <button
            type="button"
            className={styles.menuItem}
            onClick={() => { setIsOpen(false); onPreferences(); }}
          >Preferences</button>}
          {onLogout && <button
            type="button"
            className={styles.menuItem}
            disabled={isLoggingOut}
            onClick={() => {
              void logout();
            }}
          >
            {isLoggingOut ? "Logging out..." : "Log out"}
          </button>}
        </div>
      )}
    </div>
  );
};

export default UserMenu;
