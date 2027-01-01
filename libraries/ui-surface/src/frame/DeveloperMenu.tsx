'use client';
import { useRouter } from 'next/navigation';
import { DropdownMenu, IconButton } from '@voyzu/components';
const developerIcons: Record<string, string> = {
  'website.guides': 'menu_book',
  'http-api-reference': 'api',
  'data-model-visualizer': 'schema',
  'ui-reference': 'widgets',
  'system-info.settings': 'info',
};

export function DeveloperMenu({ applications, active = false }: { active?: boolean; applications: { id: string; label: string; defaultPath: string }[] }) {
  const router = useRouter();
  if (!applications.length) return null;
  return <DropdownMenu heading="Developer tools" alignment="right" width={280}
    trigger={<IconButton label="Developer tools" tone="inverse" aria-current={active ? 'true' : undefined}><span className="material-symbols-outlined" aria-hidden="true">code</span></IconButton>}
    items={applications.map(app => ({ value: app.id, label: app.label, icon: developerIcons[app.id] ?? 'extension', onSelect: () => router.push(app.defaultPath) }))} />;
}
