import type { UiSurfaceMenuGroup, UiSurfaceMenuItem } from '@voyzu/runtime/contracts/ui-surface';

export function Navigation({ groups, paths, currentPath }: {
  groups: readonly UiSurfaceMenuGroup[]; paths: Record<string, string>; currentPath: string;
}) {
  const href = (item: UiSurfaceMenuItem) => item.routeId ? paths[item.routeId] : item.path;
  const active = (item: UiSurfaceMenuItem): boolean => href(item) === currentPath || Object.values(item.children ?? {}).some(active);
  function items(entries: readonly UiSurfaceMenuItem[], prefix: string) {
    return entries.map((item, index) => { const id = prefix + ":" + index; return item.children ?
      <details key={id} open={active(item)} className="sidebar-group">
        <summary className={`side-item${active(item) ? ' is-parent-active' : ''}`}>
          {item.icon && <span className="material-symbols-outlined" aria-hidden="true">{item.icon}</span>}{item.label}
        </summary>
        <div className="side-sub">{items(item.children, id)}</div>
      </details> :
      <a key={id} href={href(item)} className={`side-item${active(item) ? ' is-active' : ''}`} aria-current={active(item) ? 'page' : undefined}>
        {item.icon && <span className="material-symbols-outlined" aria-hidden="true">{item.icon}</span>}{item.label}
      </a>; });
  }
  return <aside className="sidebar" aria-label="Documentation navigation">{groups.map((group, i) =>
    <div className="side-group" key={group.label ?? i}>
      {group.label && <div className="side-label">{group.label}</div>}{items(group.items, String(i))}
    </div>)}</aside>;
}
