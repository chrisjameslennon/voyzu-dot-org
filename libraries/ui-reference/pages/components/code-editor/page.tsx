import { CodeViewer } from "@voyzu/components/code-viewer";
import Demo from "./demo";
import styles from "../../page.module.css";

const simple = `"use client";
import { useState } from "react";
import { CodeEditor, CodePreviewer } from "@voyzu/components/code-editor";

export function Example() {
  const [source, setSource] = useState('const message = "Hello";');
  return <>
    <CodeEditor title="TypeScript" language="typescript"
      value={source} onChange={setSource} height="240px" />
    <CodePreviewer title="Preview" language="typescript"
      value={source} height="240px" />
  </>;
}`;
const custom = `<CodePreviewer
  label="Compilation output"
  toolbar={<OutputTabs value={format} onChange={setFormat} />}
  language={format}
  value={output}
/>`;
const props = [
  ["value", "string", "Required. Code to edit or preview."],
  ["onChange", "(value, viewUpdate) => void", "Required for CodeEditor. Store the edited value in your state."],
  ["title / toolbar", "string / ReactNode", "Provide a title for the simple bar, or a React control for a custom bar. Copy stays on the right."],
  ["language", '"text" | "json" | "javascript" | "typescript" | "sql"', "Defaults to text. SQL uses the PostgreSQL dialect."],
  ["extensions", "Extension[]", "Additional CodeMirror extensions, including other language support."],
  ["height / minHeight", "string", "CSS dimensions. Height defaults to 400px."],
  ["copy / copyDisabled", "boolean", "Copy defaults to true. Success animates to a tick for two seconds. Disable it while loading."],
  ["readOnly", "boolean", "Temporarily prevent edits in CodeEditor. CodePreviewer is always read-only."],
  ["label / placeholder", "string", "Accessible name and empty-content hint. Label defaults to the title, or Code."],
  ["panelProps", "{ id, role, 'aria-labelledby' }", "Connect a custom tab bar to its content panel."],
  ["className", "string", "Additional class for the entire control."],
];

export default function CodeEditorPage() {
  return <article className={styles.page}>
    <header className={styles.header}>
      <p className={styles.eyebrow}>Components</p>
      <h1 className={styles.title}>Code Editor & Previewer</h1>
      <p className={styles.description}>Two CodeMirror controls with a shared top bar, line numbers, folding and an animated copy button. Use CodeEditor for editing and CodePreviewer for selectable, read-only output. Tab moves focus out of the editor.</p>
      <CodeViewer code={'import { CodeEditor, CodePreviewer } from "@voyzu/components/code-editor";'} />
    </header>
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>Interactive examples</h2>
      <p>Edit the first control to update the previews. The third control demonstrates a custom toolbar.</p>
      <Demo />
    </section>
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>Simple top bar</h2>
      <CodeViewer code={simple} />
    </section>
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>Custom top bar</h2>
      <p>Pass your own React control through toolbar. Your application owns its state and behaviour; the copy button always copies the current value.</p>
      <CodeViewer code={custom} />
    </section>
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>Props</h2>
      <div className={styles.tableWrap}><table className={styles.propsTable}>
        <thead><tr><th>Prop</th><th>Type</th><th>Description</th></tr></thead>
        <tbody>{props.map(([name, type, description]) => <tr key={name}><td><code>{name}</code></td><td><code>{type}</code></td><td>{description}</td></tr>)}</tbody>
      </table></div>
    </section>
  </article>;
}
