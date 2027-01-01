"use client";

import { useEffect, useState } from "react";
import type { CodeViewerProps } from "./highlight";
import { ViewerFrame } from "./viewer-frame";

export type { CodeViewerProps } from "./highlight";

export function CodeViewer({ code, copy = true, language = "tsx", theme = "github-light", className = "", label = "Code example" }: CodeViewerProps) {
  const [result, setResult] = useState<{ code: string; language: string; theme: string; html: string }>();
  useEffect(() => {
    let active = true;
    import("./highlight").then(({ highlightCode }) => highlightCode(code, language, theme))
      .then((html) => { if (active) setResult({ code, language, theme, html }); })
      .catch(() => { if (active) setResult(undefined); });
    return () => { active = false; };
  }, [code, language, theme]);
  const html = result?.code === code && result.language === language && result.theme === theme ? result.html : undefined;
  return <ViewerFrame code={code} copy={copy} className={className} label={label}>
    {html === undefined ? <pre><code>{code}</code></pre> : <div dangerouslySetInnerHTML={{ __html: html }} />}
  </ViewerFrame>;
}
