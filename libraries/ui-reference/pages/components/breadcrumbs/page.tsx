import { CodeViewer } from "@voyzu/components/code-viewer";
import { Breadcrumbs } from "@voyzu/components";
import pageStyles from "../../page.module.css";


const PROP_TABLE = [
  { name: "items", type: "readonly BreadcrumbItem[]", required: "Yes", description: "The breadcrumb items, in display order." },
  { name: "className", type: "string", required: "", description: "Extra class applied to the root <nav> element." },
];

const STORIES = [
  {
    name: "Static breadcrumbs",
    description: "Provide the ancestor labels and links directly. Omit href for a non-clickable label.",
    preview: <Breadcrumbs items={[{ label: "Widgets", href: "/widgets" }, { label: "Reports" }]} />,
    code: `<Breadcrumbs items={[
  { label: "Widgets", href: "/widgets" },
  { label: "Reports" },
]} />`,
  },
  {
    name: "Dynamic breadcrumbs",
    description: "Build breadcrumb labels and links from page data in the same way as static items.",
    preview: <Breadcrumbs items={[{ label: "Widgets", href: "/widgets" }, { label: "Blue Widget", href: "/widgets/W001" }]} />,
    code: `<Breadcrumbs items={[
  { label: "Widgets", href: "/widgets" },
  { label: widget.name, href: \`/widgets/\${widget.code}\` },
]} />`,
  },
  {
    name: "In a page header grid",
    description: "Render the component in the standard breadcrumb layout slot.",
    preview: null,
    code: `import layout from "@voyzu/layout/css-modules/detail.layout.module.css";

<div className={layout.slotBreadcrumb}>
  <Breadcrumbs items={[{ label: "Widgets", href: "/widgets" }]} />
</div>`,
  },
];

export default async function Page() {

  return (
    <article className={pageStyles.page}>
      <div className={pageStyles.header}>
        <p className={pageStyles.eyebrow}>Components</p>
        <h1 className={pageStyles.title}>Breadcrumbs</h1>
        <p className={pageStyles.description}>
          A desktop navigation trail rendered above the page heading and hidden on mobile. The page
          provides the items directly. Use the page heading to identify the current page.
        </p>
        <CodeViewer code={"import { Breadcrumbs } from \"@voyzu/components\""} />
      </div>

      <section className={pageStyles.section}>
        <h2 className={pageStyles.sectionTitle}>BreadcrumbItem type</h2>
        <div className={pageStyles.tableWrap}>
          <table className={pageStyles.propsTable}>
            <thead>
              <tr><th>Field</th><th>Type</th><th>Required</th><th>Description</th></tr>
            </thead>
            <tbody>
              <tr>
                <td><code className={pageStyles.propName}>label</code></td>
                <td><code className={pageStyles.propType}>string</code></td>
                <td className={pageStyles.propRequired}>Yes</td>
                <td>The text displayed for this segment.</td>
              </tr>
              <tr>
                <td><code className={pageStyles.propName}>href</code></td>
                <td><code className={pageStyles.propType}>string</code></td>
                <td className={pageStyles.propRequired}></td>
                <td>When provided, the segment renders as a link.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className={pageStyles.section}>
        <h2 className={pageStyles.sectionTitle}>Props</h2>
        <div className={pageStyles.tableWrap}>
          <table className={pageStyles.propsTable}>
            <thead>
              <tr><th>Prop</th><th>Type</th><th>Required</th><th>Description</th></tr>
            </thead>
            <tbody>
              {PROP_TABLE.map((prop) => (
                <tr key={prop.name}>
                  <td><code className={pageStyles.propName}>{prop.name}</code></td>
                  <td><code className={pageStyles.propType}>{prop.type}</code></td>
                  <td className={pageStyles.propRequired}>{prop.required}</td>
                  <td>{prop.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {STORIES.map((story, index) => (
        <section key={story.name} className={pageStyles.section}>
          <h2 className={pageStyles.sectionTitle}>{story.name}</h2>
          <p style={{ fontSize: "0.875rem", color: "var(--voyzu-color-text-secondary)", marginBottom: "0.875rem", lineHeight: 1.6 }}>
            {story.description}
          </p>
          {story.preview && <div style={{ marginBottom: "1.25rem" }}>{story.preview}</div>}
          <div className={pageStyles.story}>
            <CodeViewer code={STORIES[index].code} />
          </div>
        </section>
      ))}
    </article>
  );
}
