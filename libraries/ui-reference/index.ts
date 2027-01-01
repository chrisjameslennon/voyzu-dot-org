import raw from './index.json' with { type: 'json' };

export interface ReferenceItem { label: string; icon: string; page: string }
export interface ReferenceGroup { label: string; items: Record<string, ReferenceItem> }
interface ReferenceIndex {
  home: string;
  pages: Record<string, { path: string; title: string }>;
  groups: ReferenceGroup[];
}

export const referenceIndex = raw as unknown as ReferenceIndex;
