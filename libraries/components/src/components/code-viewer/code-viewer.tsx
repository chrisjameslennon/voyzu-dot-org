import { highlightCode, type CodeViewerProps } from "./highlight";
import { ViewerFrame } from "./viewer-frame";

export type { CodeViewerProps } from "./highlight";

/** Async server component. Use code-viewer/client for browser-rendered React. */
export async function CodeViewer({ code, copy = true, language = "tsx", theme = "github-light", className = "", label = "Code example" }: CodeViewerProps) {
  const html = await highlightCode(code, language, theme);
  return <ViewerFrame code={code} copy={copy} className={className} label={label}><div dangerouslySetInnerHTML={{ __html: html }} /></ViewerFrame>;
}
