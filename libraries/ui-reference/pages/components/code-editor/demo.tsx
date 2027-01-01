"use client";

import { useId, useState } from "react";
import { CodeEditor, CodePreviewer } from "@voyzu/components/code-editor";
import styles from "./demo.module.css";

export default function CodeEditorDemo() {
  const [value, setValue] = useState('const greeting: string = "Hello";\nconsole.log(greeting);');
  const [format, setFormat] = useState<"typescript" | "json">("typescript");
  const id = useId();
  return <div className={styles.examples}>
    <CodeEditor title="TypeScript" label="Editable TypeScript example" language="typescript" value={value} onChange={setValue} height="200px" />
    <CodePreviewer title="Preview" label="Read-only copy of the editor" language="typescript" value={value} height="200px" />
    <CodePreviewer
      label="Custom toolbar preview"
      toolbar={<label className={styles.selector} htmlFor={id}>Format
        <select id={id} value={format} onChange={event => setFormat(event.target.value as typeof format)}>
          <option value="typescript">TypeScript</option><option value="json">JSON</option>
        </select>
      </label>}
      language={format}
      value={format === "typescript" ? value : JSON.stringify({ source: value }, null, 2)}
      height="200px"
    />
  </div>;
}
