import { CodeViewer } from "@voyzu/components/code-viewer";
import { TopMenuBarBasicPreview } from "./top-menu-bar-previews";
import pageStyles from "../../page.module.css";


const PROP_TABLE = [
  { name: "brand", type: "ReactNode", required: "", description: "Your brand content or link. Overrides logoSrc." },
  { name: "navigation", type: "ReactNode", required: "", description: "Your links or controls, instead of sections. Set aria-current=page on the active link." },
  { name: "navigationLabel", type: "string", required: "", description: "Accessible name for the navigation region." },
  { name: "mobileTitle", type: "ReactNode", required: "", description: "Title displayed below 768px in place of desktop branding and navigation." },
  { name: "actions", type: "ReactNode", required: "", description: "Your action controls or user menu. Nothing is added implicitly." },
  { name: "className", type: "string", required: "", description: "Additional layout class for placing the bar in an application frame." },
  { name: "sections",    type: "NavSection[]",           required: "", description: "Navigation sections shown as tabs. Each section has a label, landingPath, and items array." },
  { name: "onSelect",    type: "(item: string) => void", required: "", description: "Called with the section label when the user clicks a tab. Navigate to section.landingPath in your handler." },
  { name: "activeItem",  type: "string",                 required: "",  description: "Label of the currently active section. That tab renders with an underline accent." },
  { name: "logoSrc",     type: "string",                 required: "",  description: "URL of the logo image shown on the left. Omit to render no logo — useful when the URL is not available in the current environment." },
];

const STORIES = [
  {
    name: "Basic",
    description: "Click a section tab to make it active. The orange underline tracks the activeItem prop.",
    preview: <TopMenuBarBasicPreview />,
    code: `import { TopMenuBar } from "@voyzu/components";
import type { NavSection } from "@voyzu/components";

const NAV_SECTIONS: NavSection[] = [
  { label: "Finance",      landingPath: "/finance",      items: [] },
  { label: "Organization", landingPath: "/organization", items: [] },
  { label: "Accounts",     landingPath: "/accounts",     items: [] },
  { label: "Security",     landingPath: "/security",     items: [] },
];

const [activeItem, setActiveItem] = useState("Finance");

<TopMenuBar
  sections={NAV_SECTIONS}
  activeItem={activeItem}
  onSelect={(label) => {
    setActiveItem(label);
    const section = NAV_SECTIONS.find((s) => s.label === label);
    if (section) router.push(section.landingPath);
  }}
  logoSrc="/@voyzu/voyzu-logo/voyzu_logo.svg"
/>`,
  },
];

export default async function Page() {

  return (
    <article className={pageStyles.page}>
      <div className={pageStyles.header}>
        <p className={pageStyles.eyebrow}>Components</p>
        <h1 className={pageStyles.title}>Top Menu Bar</h1>
        <p className={pageStyles.description}>
          The horizontal application header rendered at the top on tablet and desktop viewports.
          Accepts navigation tabs or your own links, branding and action controls.
          On mobile the title and actions remain visible. Your application supplies the navigation trigger and{" "}
          <a className={pageStyles.link} href="/components/mobile-nav-drawer">Mobile Drawer</a>.
        </p>
        <CodeViewer code={"import { TopMenuBar } from \"@voyzu/components\""} />
      </div>

      <section className={pageStyles.section}>
        <h2 className={pageStyles.sectionTitle}>Props</h2>
        <div className={pageStyles.tableWrap}>
          <table className={pageStyles.propsTable}>
            <thead>
              <tr><th>Prop</th><th>Type</th><th>Required</th><th>Description</th></tr>
            </thead>
            <tbody>
              {PROP_TABLE.map((p) => (
                <tr key={p.name}>
                  <td><code className={pageStyles.propName}>{p.name}</code></td>
                  <td><code className={pageStyles.propType}>{p.type}</code></td>
                  <td className={pageStyles.propRequired}>{p.required}</td>
                  <td>{p.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {STORIES.map((story, i) => (
        <section key={story.name} className={pageStyles.section}>
          <h2 className={pageStyles.sectionTitle}>{story.name}</h2>
          <p style={{ fontSize: "0.875rem", color: "var(--voyzu-color-text-secondary)", marginBottom: "0.875rem", lineHeight: 1.6 }}>
            {story.description}
          </p>
          <div style={{ marginBottom: "1.25rem" }}>
            {story.preview}
          </div>
          <div className={pageStyles.story}>
            <CodeViewer code={STORIES[i].code} />
          </div>
        </section>
      ))}
    </article>
  );
}
