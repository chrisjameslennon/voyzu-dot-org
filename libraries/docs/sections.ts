export type DocumentSection =
  | { type: 'markdown'; source: string }
  | { type: 'tabs'; tabs: { label: string; source: string }[] };

// Keep tabbed content readable as ordinary Markdown. A tabs block contains
// third-level headings marked with an HTML comment, followed by each panel's Markdown.
export function documentSections(source: string): DocumentSection[] {
  const sections: DocumentSection[] = [];
  const appendMarkdown = (value: string) => {
    if (value.trim()) sections.push({ type: 'markdown', source: value });
  };
  const pattern = /^<!-- docs:tabs -->[ \t]*\r?\n([\s\S]*?)^<!-- \/docs:tabs -->[ \t]*\r?$/gm;
  let end = 0;
  for (const match of source.matchAll(pattern)) {
    const start = match.index!;
    appendMarkdown(source.slice(end, start));
    const parts = match[1].split(/^### ([^\r\n]+?) <!-- docs:tab -->[ \t]*\r?$/m);
    if (parts[0].trim() || parts.length < 3) {
      appendMarkdown(match[0]);
    } else {
      const tabs: { label: string; source: string }[] = [];
      for (let i = 1; i < parts.length; i += 2) {
        tabs.push({ label: parts[i].trim(), source: parts[i + 1].trim() });
      }
      sections.push({ type: 'tabs', tabs });
    }
    end = start + match[0].length;
  }
  appendMarkdown(source.slice(end));
  return sections;
}
