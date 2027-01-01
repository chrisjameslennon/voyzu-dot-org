import type { ReactNode } from 'react';

export interface ReferencePageProps { referenceRoot: string }
export type ReferencePage = (props: ReferencePageProps) => ReactNode | Promise<ReactNode>;

const loaders: Record<string, () => Promise<ReferencePage>> = {
  'markdown': () => import('./pages/patterns/markdown/page').then(module => module.default),
  'code-editor': () => import('./pages/components/code-editor/page').then(module => module.default),
  'form-styling': () => import('./pages/forms/styling/page').then(module => module.default),
  'code-viewer': () => import('./pages/components/code-viewer/page').then(module => module.default),
  'layout': () => import('./pages/layout/page').then(module => module.default),
  'importing-references': () => import('./pages/getting-started/importing-references/page').then(module => module.default),
  'rich-text-editor': () => import('./pages/components/rich-text-editor/page').then(module => module.default),
  'textarea': () => import('./pages/components/textarea/page').then(module => module.default),
  'context-switcher': () => import('./pages/components/context-switcher/page').then(module => module.default),
  'alert': () => import('./pages/components/alert/page').then(module => module.default),
  'badge': () => import('./pages/components/badge/page').then(module => module.default),
  'breadcrumbs': () => import('./pages/components/breadcrumbs/page').then(module => module.default),
  'button': () => import('./pages/components/button/page').then(module => module.default),
  'checkbox': () => import('./pages/components/checkbox/page').then(module => module.default),
  'modal': () => import('./pages/components/modal/page').then(module => module.default),
  'confirm-dialog': () => import('./pages/components/confirm-dialog/page').then(module => module.default),
  'data-table': () => import('./pages/components/data-table/page').then(module => module.default),
  'date-picker': () => import('./pages/components/date-picker/page').then(module => module.default),
  'dropdown-menu': () => import('./pages/components/dropdown-menu/page').then(module => module.default),
  'editable-grid': () => import('./pages/components/editable-grid/page').then(module => module.default),
  'filter-panel': () => import('./pages/components/filter-panel/page').then(module => module.default),
  'input': () => import('./pages/components/input/page').then(module => module.default),
  'left-nav': () => import('./pages/components/left-nav/page').then(module => module.default),
  'mobile-nav-drawer': () => import('./pages/components/mobile-nav-drawer/page').then(module => module.default),
  'radio': () => import('./pages/components/radio/page').then(module => module.default),
  'searchable-select': () => import('./pages/components/searchable-select/page').then(module => module.default),
  'split-button': () => import('./pages/components/split-button/page').then(module => module.default),
  'toast': () => import('./pages/components/toast/page').then(module => module.default),
  'toggle-switch': () => import('./pages/components/toggle-switch/page').then(module => module.default),
  'top-menu-bar': () => import('./pages/components/top-menu-bar/page').then(module => module.default),
  'typeahead': () => import('./pages/components/typeahead/page').then(module => module.default),
  'validation-alert': () => import('./pages/components/validation-alert/page').then(module => module.default),
  'typography': () => import('./pages/css-modules/typography/page').then(module => module.default),
  'colors': () => import('./pages/css-variables/colors/page').then(module => module.default),
  'icons': () => import('./pages/patterns/icons/page').then(module => module.default),
  'validation': () => import('./pages/forms/validation/page').then(module => module.default),
  'responsive': () => import('./pages/patterns/responsive/page').then(module => module.default),
};

export function loadReferencePage(name: string): Promise<ReferencePage> {
  if (!Object.hasOwn(loaders, name)) throw new Error('Unknown UI Reference page: ' + name);
  return loaders[name]();
}
