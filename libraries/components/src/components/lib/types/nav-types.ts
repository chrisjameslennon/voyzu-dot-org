import type { ReactNode } from "react";

export interface NavItem {
  id?: string;
  label: string;
  icon: string;
  path: string;
  exactMatch?: boolean;
  endContent?: ReactNode;
  children?: NavItem[];
}

export interface NavSection {
  label: string;
  landingPath: string;
  items: NavItem[];
}

export interface NavGroup {
  label?: string;
  items: NavItem[];
}
