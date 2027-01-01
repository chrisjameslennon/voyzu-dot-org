'use client';
import { DropdownMenu, IconButton } from '@voyzu/components';
import type { UiSurfaceHelpProps } from '@voyzu/runtime/contracts/ui-surface';

export function ApplicationHelpMenu({ caption, url }: UiSurfaceHelpProps) {
  if (!caption) return null;
  const openHelp = () => { if (url) window.open(url, '_blank', 'noopener,noreferrer'); };
  return <DropdownMenu heading="Help" alignment="right" width="content"
    trigger={<IconButton label="Help" tone="inverse"><span className="material-symbols-outlined" aria-hidden="true">help</span></IconButton>}
    items={[
      { value: 'help', label: caption, icon: 'menu_book', disabled: !url, onSelect: openHelp },
    ]} />;
}
