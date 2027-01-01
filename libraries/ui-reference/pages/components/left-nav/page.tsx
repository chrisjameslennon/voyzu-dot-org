import { CodeViewer } from "@voyzu/components/code-viewer";
import styles from "../../page.module.css";
import { LeftNavDemo } from "./left-nav-demo";


const PROPS = [
  { name: "groups",        type: "NavGroup[]",                       required: true,  description: "The navigation groups to render. Each group has an optional label and a list of items." },
  { name: "currentPath",   type: "string",                           required: true,  description: "The active URL path. Used to highlight the current item and auto-expand its parent." },
  { name: "onNavigate",    type: "(path: string) => void",           required: true,  description: "Called when the user clicks a nav item." },
  { name: "isCollapsed",   type: "boolean",                          required: true,  description: "Whether the nav is in collapsed (icon-rail) mode." },
  { name: "setIsCollapsed","type": "(collapsed: boolean) => void",   required: true,  description: "Called when the user toggles the rail or a saved preference is restored." },
  { name: "persistKey", type: "string", required: false, description: "Optional localStorage key, e.g. my-app.sidebar.collapsed. Remembers user toggles across navigation and reloads; restores after mounting. Uses memory if storage is blocked. Forced collapse is never saved. Omit for controlled behaviour without persistence." },
  { name: "headerSlot",    type: "React.ReactNode",                  required: false, description: "Optional content rendered above the nav items — used in the main app for the company selector." },
  { name: "expandedWidth", type: "string", required: false, description: "Expanded sidebar width as a CSS length, e.g. 16rem. Defaults to 24rem; collapsed width is unchanged." },
  { name: "wrapLabels", type: "boolean", required: false, description: "Wrap long labels onto multiple lines, including in collapsed-mode floating menus. Defaults to false (ellipsis)." },
  { name: "iconSize", type: "React.CSSProperties['fontSize']", required: false, description: "Menu icon size. Numbers are pixels; CSS lengths such as 1rem are also accepted. Omit to retain the default sizes." },
  { name: "expandIndicatorSize", type: "React.CSSProperties['fontSize']", required: false, description: "Sub-menu expand indicator size, including rail and floating-menu indicators. Numbers are pixels. Omit to retain the default sizes; does not resize the sidebar collapse toggle." },
  { name: "showChildGuide", type: "boolean", required: false, description: "Show a vertical guide beside expanded child groups, at each nesting level. Defaults to false. Applies to the expanded sidebar, not floating menus." },
];

const TYPE_CODE = `interface NavItem {
  label: string;
  icon: string;         // Material Symbol name
  path: string;
  exactMatch?: boolean; // Match only the exact path (not prefix)
  children?: NavItem[]; // Renders as expandable sub-menu
}

interface NavGroup {
  label?: string;  // Section heading shown in expanded mode
  items: NavItem[];
}`;

const GROUPS_CODE = `const NAV_GROUPS: NavGroup[] = [
  {
    label: "Components",
    items: [
      { label: "Button",   path: "/",                   icon: "smart_button", exactMatch: true },
      { label: "Checkbox", path: "/components/checkbox", icon: "check_box" },
      // …
    ],
  },
];`;

const CHILDREN_CODE = `// Items with children render as expandable sections.
// Clicking the parent toggles the sub-menu; clicking a leaf navigates.
// Children can themselves have children — nesting is unlimited.
const NAV_GROUPS: NavGroup[] = [
  {
    items: [
      {
        label: "Finance",
        icon: "account_balance",
        path: "/finance",
        children: [
          { label: "Journals", path: "/finance/journals", icon: "menu_book" },
          {
            label: "Subledgers",
            path: "/finance/subledgers",
            icon: "layers",
            children: [
              { label: "Receivable", path: "/finance/subledgers/ar", icon: "call_received" },
              { label: "Payable",    path: "/finance/subledgers/ap", icon: "call_made" },
              {
                label: "Inventory",
                path: "/finance/subledgers/inventory",
                icon: "inventory_2",
                children: [
                  { label: "Items",     path: "/finance/subledgers/inventory/items",     icon: "category" },
                  { label: "Movements", path: "/finance/subledgers/inventory/movements", icon: "swap_horiz" },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
];`;

const LAYOUT_CODE = `"use client";

import { usePathname, useRouter } from "next/navigation";
import { LeftNav, useLeftNavState } from "@voyzu/components";
import type { NavGroup } from "@voyzu/components";

// Define once outside the component — stable reference
const NAV_GROUPS: NavGroup[] = [ /* … */ ];

export function SurfaceLeftNav({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router  = useRouter();
  // The shared client state is available immediately on navigation remounts.
  const [isCollapsed, setIsCollapsed] = useLeftNavState("my-app.sidebar.collapsed");

  return (
    <div style={{ display: "flex", height: "100vh", overflow: "hidden" }}>
      <LeftNav
        groups={NAV_GROUPS}
        currentPath={pathname ?? "/"}
        onNavigate={(path) => router.push(path)}
        isCollapsed={isCollapsed}
        setIsCollapsed={setIsCollapsed}
        expandedWidth="16rem"
        wrapLabels
        iconSize={16}
        expandIndicatorSize={16}
        showChildGuide
      />
      <main style={{ flex: 1, overflowY: "auto" }}>
        {children}
      </main>
    </div>
  );
}`;

const HEADER_SLOT_CODE = `// Pass any React node as headerSlot — rendered above the nav items
// with a separator line below it. The main app passes a company selector.
<LeftNav
  groups={navGroups}
  currentPath={pathname}
  onNavigate={handleNavigate}
  isCollapsed={isCollapsed}
  setIsCollapsed={setIsCollapsed}
  headerSlot={
    <CompanySelector
      isCollapsed={isCollapsed}
      selectedCompany={selectedCompany}
      companies={companies}
      onSelectCompany={setSelectedCompany}
    />
  }
/>`;

export default async function Page() {

  return (
    <article className={styles.page}>
      <div className={styles.header}>
        <p className={styles.eyebrow}>Components</p>
        <h1 className={styles.title}>Left Nav</h1>
        <p className={styles.description}>
          Collapsible sidebar navigation. Supports multiple groups, section labels, expandable sub-menus,
          and an optional header slot. The panel on the left of this page is a live example.
        </p>
        <CodeViewer code={"import { LeftNav } from \"@voyzu/components\""} />
      </div>

      {/* Live example callout */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Live example</h2>
        <div className={styles.story}>
          <div className={styles.preview} style={{ flexDirection: "column", gap: "0.5rem", alignItems: "flex-start" }}>
            <p style={{ margin: 0, fontSize: "0.875rem", color: "var(--voyzu-color-text-secondary)", lineHeight: 1.6 }}>
              The navigation panel on the left <strong>is</strong> this component. Try collapsing it with the
              toggle button on its right edge. Items without a built reference page are listed but navigate to a 404 for now.
            </p>
          </div>
        </div>
      </section>

      {/* Props */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Props</h2>
        <div className={styles.tableWrap}>
          <table className={styles.propsTable}>
            <thead>
              <tr>
                <th>Prop</th>
                <th>Type</th>
                <th>Required</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              {PROPS.map((p) => (
                <tr key={p.name}>
                  <td><code className={styles.propName}>{p.name}</code></td>
                  <td><code className={styles.propType}>{p.type}</code></td>
                  <td className={styles.propRequired}>{p.required ? "Yes" : "—"}</td>
                  <td>{p.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Types */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Data types</h2>
        <p style={{ fontSize: "0.875rem", color: "var(--voyzu-color-text-secondary)", marginBottom: "0.875rem", lineHeight: 1.6 }}>
          Import from <code style={{ fontFamily: "ui-monospace, monospace", fontSize: "0.8125rem" }}>@voyzu/components</code>.
          Both types are also re-exported from the package root index.
        </p>
        <div className={styles.story}>
          <CodeViewer code={TYPE_CODE} language="typescript" />
        </div>
      </section>

      {/* Defining nav groups */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Defining nav groups</h2>
        <p style={{ fontSize: "0.875rem", color: "var(--voyzu-color-text-secondary)", marginBottom: "0.875rem", lineHeight: 1.6 }}>
          Define <code style={{ fontFamily: "ui-monospace, monospace", fontSize: "0.8125rem" }}>NAV_GROUPS</code> as
          a constant outside the component so the reference is stable and avoids unnecessary re-renders.
          Use <code style={{ fontFamily: "ui-monospace, monospace", fontSize: "0.8125rem" }}>exactMatch: true</code> on
          items whose path is a prefix of other routes (e.g. <code style={{ fontFamily: "ui-monospace, monospace", fontSize: "0.8125rem" }}>/</code>).
        </p>
        <div className={styles.story}>
          <CodeViewer code={GROUPS_CODE} language="tsx" />
        </div>
      </section>

      {/* Children / sub-menus */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Sub-menus (multi-level)</h2>
        <p style={{ fontSize: "0.875rem", color: "var(--voyzu-color-text-secondary)", marginBottom: "0.875rem", lineHeight: 1.6 }}>
          Nest items to any depth using <code style={{ fontFamily: "ui-monospace, monospace", fontSize: "0.8125rem" }}>children</code> —
          each child can itself have <code style={{ fontFamily: "ui-monospace, monospace", fontSize: "0.8125rem" }}>children</code>.
          Each level is indented progressively in expanded mode, and the entire ancestor chain auto-expands when a descendant route is active.
          In collapsed mode, top-level items with children open a floating panel where nested children can be expanded in place.
        </p>
        <div className={styles.story}>
          <CodeViewer code={CHILDREN_CODE} language="tsx" />
        </div>

        <p style={{ fontSize: "0.875rem", color: "var(--voyzu-color-text-secondary)", margin: "1.5rem 0 0.875rem", lineHeight: 1.6 }}>
          The interactive demo below renders the structure above in a self-contained nav. Drill into
          <strong> Finance &rarr; Subledgers &rarr; Inventory</strong> to see three levels of nesting,
          and try collapsing the rail.
        </p>
        <LeftNavDemo />
      </section>

      {/* Wiring to Next.js */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Wiring to Next.js router</h2>
        <p style={{ fontSize: "0.875rem", color: "var(--voyzu-color-text-secondary)", marginBottom: "0.875rem", lineHeight: 1.6 }}>
          Wrap <code style={{ fontFamily: "ui-monospace, monospace", fontSize: "0.8125rem" }}>LeftNav</code> in
          a <code style={{ fontFamily: "ui-monospace, monospace", fontSize: "0.8125rem" }}>&quot;use client&quot;</code> layout
          component that reads <code style={{ fontFamily: "ui-monospace, monospace", fontSize: "0.8125rem" }}>usePathname</code> and
          delegates navigation to <code style={{ fontFamily: "ui-monospace, monospace", fontSize: "0.8125rem" }}>useRouter</code>.
          This is exactly how the left nav on this page is set up.
        </p>
        <div className={styles.story}>
          <CodeViewer code={LAYOUT_CODE} language="tsx" />
        </div>
      </section>

      {/* Header slot */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Header slot</h2>
        <p style={{ fontSize: "0.875rem", color: "var(--voyzu-color-text-secondary)", marginBottom: "0.875rem", lineHeight: 1.6 }}>
          Pass any React node as <code style={{ fontFamily: "ui-monospace, monospace", fontSize: "0.8125rem" }}>headerSlot</code> to
          render content above the nav items with a separator below. The main Voyzu app uses this for the company selector.
          Omit the prop entirely (as this reference app does) to render no header.
        </p>
        <div className={styles.story}>
          <CodeViewer code={HEADER_SLOT_CODE} language="tsx" />
        </div>
      </section>
    </article>
  );
}
