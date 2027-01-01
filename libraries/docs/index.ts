import raw from './menu.json' with { type: 'json' };

export interface GuideItem {
  label: string;
  icon?: string;
  exactMatch?: boolean;
  document?: string;
  children?: Record<string, GuideItem>;
}
export interface GuideGroup { label: string; items: Record<string, GuideItem> }
interface GuideIndex {
  home: string;
  pages: Record<string, { path: string; title: string }>;
  groups: GuideGroup[];
}
export const guideIndex = raw as unknown as GuideIndex;

export function documentGroup(name: string): string | undefined {
  function contains(items: Record<string, GuideItem>): boolean {
    return Object.values(items).some(item => item.document === name || (item.children && contains(item.children)));
  }
  return guideIndex.groups.find(group => contains(group.items))?.label;
}
