"use client";

import { lazy, Suspense, useEffect, useState, type HTMLAttributes, type ReactNode } from "react";
import type { ReactCodeMirrorProps } from "@uiw/react-codemirror";
import { json } from "@codemirror/lang-json";
import { javascript } from "@codemirror/lang-javascript";
import { PostgreSQL, sql } from "@codemirror/lang-sql";
import { CopyButton } from "../code-viewer/copy-button";
import styles from "./code-editor.module.css";

const CodeMirror = lazy(() => import("@uiw/react-codemirror"));
const languages = {
  text: [],
  json: [json()],
  javascript: [javascript()],
  typescript: [javascript({ typescript: true })],
  sql: [sql({ dialect: PostgreSQL })],
};

type CodeBar = { title: string; toolbar?: never } | { title?: never; toolbar: ReactNode };
export type CodeEditorProps = CodeBar & {
  value: string;
  onChange: NonNullable<ReactCodeMirrorProps["onChange"]>;
  /** Accessible name for the editor and its containing region. */
  label?: string;
  language?: keyof typeof languages;
  extensions?: ReactCodeMirrorProps["extensions"];
  height?: string;
  minHeight?: string;
  placeholder?: string;
  readOnly?: boolean;
  copy?: boolean;
  copyDisabled?: boolean;
  className?: string;
  /** Attributes for a custom toolbar's associated content panel. */
  panelProps?: Pick<HTMLAttributes<HTMLDivElement>, "id" | "role" | "aria-labelledby">;
};
export type CodePreviewerProps = CodeBar & Omit<CodeEditorProps, "onChange" | "readOnly" | "title" | "toolbar">;

type CodePaneProps = Omit<CodeEditorProps, "onChange"> & { onChange?: CodeEditorProps["onChange"] };

function CodePane({ value, onChange, title, toolbar, label = title ?? "Code", language = "text", extensions = [], height = "400px", minHeight, placeholder, readOnly = false, copy = true, copyDisabled = false, className = "", panelProps }: CodePaneProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const loading = <div className={styles.loading} style={{ height, minHeight }} role="status">Loading editor…</div>;
  return <section className={`${styles.pane} ${className}`} aria-label={label}>
    <div className={styles.bar}>
      <div className={styles.barContent}>{toolbar ?? <span className={styles.title}>{title}</span>}</div>
      {copy && <div className={styles.copy}><CopyButton key={value} code={value} inline disabled={copyDisabled} /></div>}
    </div>
    <div {...panelProps}>
      {mounted ? <Suspense fallback={loading}><CodeMirror
        aria-label={label}
        value={value}
        onChange={onChange}
        readOnly={readOnly}
        height={height}
        minHeight={minHeight}
        placeholder={placeholder}
        theme="light"
        extensions={[...languages[language], ...extensions]}
        indentWithTab={false}
        basicSetup={{ lineNumbers: true, foldGutter: true, autocompletion: false }}
      /></Suspense> : loading}
    </div>
  </section>;
}

export function CodeEditor(props: CodeEditorProps) {
  return <CodePane {...props} />;
}

export function CodePreviewer(props: CodePreviewerProps) {
  return <CodePane {...props} readOnly />;
}
