"use client";

import { useCallback, useSyncExternalStore } from "react";

const preferences = new Map<string, boolean>();
const listeners = new Set<() => void>();

export function readCollapsedPreference(key: string): boolean | undefined {
  if (typeof window === "undefined") return undefined;
  // The client cache also survives remounts when localStorage is unavailable.
  if (preferences.has(key)) return preferences.get(key);
  try {
    const stored = window.localStorage.getItem(key);
    if (stored === "true" || stored === "false") {
      const value = stored === "true";
      preferences.set(key, value);
      return value;
    }
  } catch { /* Browser storage is optional. */ }
  return undefined;
}

export function writeCollapsedPreference(key: string, value: boolean) {
  preferences.set(key, value);
  try { window.localStorage.setItem(key, String(value)); }
  catch { /* Keep the in-memory preference. */ }
  listeners.forEach(listener => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  function storageChanged(event: StorageEvent) {
    if (event.key === null) preferences.clear();
    else preferences.delete(event.key);
    listener();
  }
  window.addEventListener("storage", storageChanged);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", storageChanged);
  };
}

/** Use in a controlled nav's parent to retain its state on the first client render. */
export function useLeftNavState(persistKey: string, initialCollapsed = false) {
  const collapsed = useSyncExternalStore(
    subscribe,
    () => readCollapsedPreference(persistKey) ?? initialCollapsed,
    () => initialCollapsed,
  );
  const setCollapsed = useCallback((value: boolean) => {
    writeCollapsedPreference(persistKey, value);
  }, [persistKey]);
  return [collapsed, setCollapsed] as const;
}
