import { CodeViewer } from "@voyzu/components/code-viewer";
import type { ReactNode } from "react";
import frame from "@voyzu/layout/css-modules/application-frame.layout.module.css";
import list from "@voyzu/layout/css-modules/list.layout.module.css";
import detail from "@voyzu/layout/css-modules/detail.layout.module.css";
import create from "@voyzu/layout/css-modules/create.layout.module.css";
import entry from "@voyzu/layout/css-modules/document-entry.layout.module.css";
import report from "@voyzu/layout/css-modules/report.layout.module.css";
import page from "../page.module.css";
import styles from "./page.module.css";

const layoutCode: Record<string, string> = {
  list: `<div className={layout.listView}>
  <div className={layout.listHeader}>
    <div className={layout.slotBreadcrumb}>Breadcrumb</div>
    <div className={layout.slotActions}>Actions</div>
    <div className={layout.slotTitle}>Title</div>
    <div className={layout.slotSearch}>Search</div>
  </div>
  <div className={layout.slotBody}>Content</div>
</div>`,
  detail: `<div className={layout.detailView}>
  <div className={layout.detailHeader}>
    <div className={layout.slotBreadcrumb}>Breadcrumb</div>
    <div className={layout.slotTitle}>Title</div>
    <div className={layout.slotActions}>Actions</div>
  </div>
  <div className={layout.mainSection}>Main content</div>
  <div className={layout.detailsSection}>Sidebar</div>
</div>`,
  create: `<div className={layout.createView}>
  <div className={layout.createHeader}>
    <div className={layout.slotBreadcrumb}>Breadcrumb</div>
    <div className={layout.slotTitle}>Title</div>
    <div className={layout.slotActions}>Actions</div>
  </div>
  <div className={layout.slotMain}>
    <div className={layout.slotMainCardsFx}>
      <div>Fields</div>
      <div>Fields</div>
    </div>
  </div>
  <div className={layout.slotSidebar}>Supporting content</div>
  <div className={layout.slotLines}>Additional content</div>
</div>`,
  "document-entry": `<div className={layout.documentEntryView}>
  <div className={layout.documentEntryHeader}>
    <div className={layout.slotBreadcrumb}>Breadcrumb</div>
    <div className={layout.slotTitle}>Title</div>
    <div className={layout.slotActions}>Actions</div>
  </div>
  <div className={layout.slotMain}>Main fields</div>
  <div className={layout.slotDocument}>Document fields</div>
  <div className={layout.slotLines}>Lines</div>
</div>`,
  report: `<div className={layout.reportView}>
  <div className={layout.reportHeader}>
    <div className={layout.slotBreadcrumb}>Breadcrumb</div>
    <div className={layout.slotTitle}>Title</div>
    <div className={layout.slotToolbarLeft}>Filters</div>
    <div className={layout.slotToolbarRight}>Actions</div>
  </div>
  <div className={layout.slotDocument}>
    <div className={layout.document}>Document content</div>
  </div>
</div>`,
};

function Placeholder({ label, className = "", lines = false }: { label: string; className?: string; lines?: boolean }) {
  return <div className={`${className} ${styles.placeholder}`}>
    <span>{label}</span>
    {lines && <div className={styles.lines} aria-hidden="true"><span /><span /><span /></div>}
  </div>;
}

function Example({ title, name, description, children }: { title: string; name: string; description: string; children: ReactNode }) {
  return <section className={page.section} id={name}>
    <h2 className={page.sectionTitle}>{title}</h2>
    <p className={page.description}>{description}</p>
    <div className={styles.preview}>{children}</div>
    <CodeViewer code={`import layout from "@voyzu/layout/css-modules/${name}.layout.module.css";

export default function ExamplePage() {
  return (
${layoutCode[name].split("\n").map((line) => `    ${line}`).join("\n")}
  );
}`} />
  </section>;
}

export default function LayoutPage() {
  return <article className={`${page.page} ${styles.page}`}>
    <header className={page.header}>
      <p className={page.eyebrow}>Layout</p>
      <h1 className={page.title}>Layout</h1>
      <p className={page.description}>Page arrangements from @voyzu/layout, shown with neutral placeholders. Each example uses the actual layout CSS module. Resize the browser to see its responsive behaviour.</p>
      <p className={page.description}>The code below each preview shows its complete layout structure. Load @voyzu/style/tokens.css and @voyzu/layout/css/layout-grid.css once in your application. Placeholder borders and shaded bars are only visual guides.</p>
      <nav className={styles.links} aria-label="Layout examples">
        <a href="#list">List</a><a href="#detail">Detail</a><a href="#create">Create</a><a href="#document-entry">Document entry</a><a href="#report">Report</a>
      </nav>
    </header>

    <section className={page.section} id="application-frame">
      <h2 className={page.sectionTitle}>Application frame</h2>
      <p className={page.description}>An outer header, optional sidebar and independently scrolling main area. This module needs no Voyzu theme, runtime or navigation components. Supply your own contents and styling. Below 768px the desktop sidebar is hidden; mobile navigation behaviour belongs to your application.</p>
      <div className={styles.frameDemo}>
        <div className={frame.frame}>
          <div className={frame.top}><Placeholder label="Header" /></div>
          <div className={frame.sidebar}><div className={frame.desktopOnly}><Placeholder label="Navigation" /></div></div>
          <div className={frame.main}><Placeholder label="Page content" lines /></div>
        </div>
      </div>
      <CodeViewer code={'import frame from "@voyzu/layout/css-modules/application-frame.layout.module.css";\n\n<div className={frame.frame}>\n  <header className={frame.top}>Header</header>\n  <aside className={frame.sidebar}>\n    <nav className={frame.desktopOnly}>Navigation</nav>\n  </aside>\n  <main className={frame.main}>Page content</main>\n</div>'} />
      <p className={page.description}>Defaults to viewport height and a 3.5rem header. Set --frame-height, --frame-header-height and --frame-sidebar-width to customise dimensions. Add frame.withoutSidebar to the outer container for a full-width main area. The preview above uses a fixed height of 240px.</p>
    </section>

    <Example title="List" name="list" description="A title and search area above a full-width content area. Useful for lists and tables.">
      <div className={list.listView}>
        <div className={list.listHeader}>
          <Placeholder className={list.slotBreadcrumb} label="Breadcrumb" />
          <Placeholder className={list.slotActions} label="Actions" />
          <Placeholder className={list.slotTitle} label="Title" />
          <Placeholder className={list.slotSearch} label="Search" />
        </div>
        <Placeholder className={list.slotBody} label="Content" lines />
      </div>
    </Example>

    <Example title="Detail" name="detail" description="A header followed by a wide main area and a narrower information sidebar.">
      <div className={detail.detailView}>
        <div className={detail.detailHeader}>
          <Placeholder className={detail.slotBreadcrumb} label="Breadcrumb" />
          <Placeholder className={detail.slotTitle} label="Title" />
          <Placeholder className={detail.slotActions} label="Actions" />
        </div>
        <Placeholder className={detail.mainSection} label="Main content" lines />
        <Placeholder className={detail.detailsSection} label="Sidebar" lines />
      </div>
    </Example>

    <Example title="Create" name="create" description="A main form area beside supporting content, with an optional full-width section below.">
      <div className={create.createView}>
        <div className={create.createHeader}>
          <Placeholder className={create.slotBreadcrumb} label="Breadcrumb" />
          <Placeholder className={create.slotTitle} label="Title" />
          <Placeholder className={create.slotActions} label="Actions" />
        </div>
        <div className={create.slotMain}>
          <div className={create.slotMainCardsFx}>
            <Placeholder label="Fields" lines /><Placeholder label="Fields" lines />
          </div>
        </div>
        <Placeholder className={create.slotSidebar} label="Supporting content" lines />
        <Placeholder className={create.slotLines} label="Additional content" lines />
      </div>
    </Example>

    <Example title="Document entry" name="document-entry" description="A main entry area alongside document information, followed by full-width lines.">
      <div className={entry.documentEntryView}>
        <div className={entry.documentEntryHeader}>
          <Placeholder className={entry.slotBreadcrumb} label="Breadcrumb" />
          <Placeholder className={entry.slotTitle} label="Title" />
          <Placeholder className={entry.slotActions} label="Actions" />
        </div>
        <Placeholder className={entry.slotMain} label="Main fields" lines />
        <Placeholder className={entry.slotDocument} label="Document fields" lines />
        <Placeholder className={entry.slotLines} label="Lines" lines />
      </div>
    </Example>

    <Example title="Report" name="report" description="A title, filters and actions above a full-width document preview.">
      <div className={report.reportView}>
        <div className={report.reportHeader}>
          <Placeholder className={report.slotBreadcrumb} label="Breadcrumb" />
          <Placeholder className={report.slotTitle} label="Title" />
          <Placeholder className={report.slotToolbarLeft} label="Filters" />
          <Placeholder className={report.slotToolbarRight} label="Actions" />
        </div>
        <div className={report.slotDocument}>
          <div className={report.document}><Placeholder label="Document content" lines /></div>
        </div>
      </div>
    </Example>
  </article>;
}
