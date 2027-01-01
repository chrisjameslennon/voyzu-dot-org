import { CodeViewer } from "@voyzu/components/code-viewer";
import styles from "../../page.module.css";

const usage = `import { CodeViewer } from "@voyzu/components/code-viewer";

export default function Page() {
  return <CodeViewer code={'const message = "Hello";'} language="typescript" />;
}`;
const clientUsage = `"use client";

import { CodeViewer } from "@voyzu/components/code-viewer/client";

export function JsonPreview({ value }: { value: unknown }) {
  return <CodeViewer code={JSON.stringify(value, null, 2)} language="json" />;
}`;
const props = [
  ["code", "string", "Required. Source text to display; rendered as code, never executed."],
  ["copy", "boolean", "Defaults to true. Shows a copy button in the top right. A successful copy briefly transitions to a tick before reverting."],
  ["language", "string", "Shiki language identifier, such as tsx, typescript, css, sql or json. Defaults to tsx. Unknown languages render as plain text."],
  ["theme", "BundledTheme", "Shiki bundled theme. Defaults to github-light."],
  ["label", "string", "Accessible label for the scrollable code region. Defaults to Code example."],
  ["className", "string", "Optional additional CSS class for the viewer container."],
];

export default function CodeViewerPage() {
  return <article className={styles.page}>
    <header className={styles.header}>
      <p className={styles.eyebrow}>Components</p>
      <h1 className={styles.title}>Code Viewer</h1>
      <p className={styles.description}>Read-only syntax highlighting powered by Shiki, with horizontal scrolling for long lines. All code examples in this reference use this component.</p>
      <CodeViewer code={'import { CodeViewer } from "@voyzu/components/code-viewer";'} />
    </header>
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>Props</h2>
      <div className={styles.tableWrap}><table className={styles.propsTable}>
        <thead><tr><th>Prop</th><th>Type</th><th>Description</th></tr></thead>
        <tbody>{props.map(([name, type, description]) => <tr key={name}><td><code>{name}</code></td><td><code>{type}</code></td><td>{description}</td></tr>)}</tbody>
      </table></div>
    </section>
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>Server-rendered examples</h2>
      <p className={styles.description}>Use the async server entry point in React Server Components. Highlighting runs on the server, so static documentation does not ship Shiki to the browser.</p>
      <CodeViewer code={usage} />
    </section>
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>Client-rendered examples</h2>
      <p className={styles.description}>Use the client entry point in browser-rendered React or for changing values. It loads Shiki on demand and shows plain text while highlighting. The main @voyzu/components export also provides this client version.</p>
      <CodeViewer code={clientUsage} />
    </section>
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>JSON</h2>
      <CodeViewer code={'{\n  "name": "Example",\n  "enabled": true\n}'} language="json" />
    </section>
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>Without a copy button</h2>
      <CodeViewer code={'<CodeViewer code={source} copy={false} />'} copy={false} />
    </section>
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>CSS with a dark theme</h2>
      <CodeViewer code={'.example {\n  display: grid;\n  gap: 1rem;\n}'} language="css" theme="github-dark" />
      <CodeViewer code={'<CodeViewer code={css} language="css" theme="github-dark" />'} />
    </section>
  </article>;
}
