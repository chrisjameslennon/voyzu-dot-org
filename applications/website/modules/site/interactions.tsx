'use client';

import { createContext, useContext, useState, type HTMLAttributes, type ReactNode } from 'react';

const State = createContext({ filter: 'all', os: 'windows', setFilter: (_: string) => {}, setOs: (_: string) => {} });

export function PrototypeState({ children }: { children: ReactNode }) {
  const [filter, setFilter] = useState('all');
  const [os, setOs] = useState('windows');
  return <State.Provider value={{ filter, setFilter, os, setOs }}>{children}</State.Provider>;
}

export function FilterButton({ value, children }: { value: string; children: ReactNode }) {
  const state = useContext(State);
  return <button className="filter-btn" type="button" aria-pressed={state.filter === value} onClick={() => state.setFilter(value)}>{children}</button>;
}

export function ApplicationCard({ kind, ...props }: HTMLAttributes<HTMLElement> & { kind: string }) {
  const { filter } = useContext(State);
  return <article {...props} hidden={filter !== 'all' && filter !== kind} />;
}

export function OsTab({ value, children }: { value: string; children: ReactNode }) {
  const state = useContext(State);
  return <button className="os-tab" type="button" role="tab" id={`os-tab-${value}`} aria-controls={`os-panel-${value}`} aria-selected={state.os === value} onClick={() => state.setOs(value)}>{children}</button>;
}

export function OsPanel({ value, children }: { value: string; children: ReactNode }) {
  const { os } = useContext(State);
  return <div role="tabpanel" id={`os-panel-${value}`} aria-labelledby={`os-tab-${value}`} hidden={os !== value}>{children}</div>;
}
