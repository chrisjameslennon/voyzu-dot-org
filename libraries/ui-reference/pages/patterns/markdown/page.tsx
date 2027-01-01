import { marked } from 'marked';
import { CodeViewer } from '@voyzu/components/code-viewer';
import markdownStyles from '@voyzu/style/markdown.module.css';
import styles from '../../page.module.css';

const usage = `import { marked } from 'marked';
import markdownStyles from '@voyzu/style/markdown.module.css';

// Load @voyzu/style/tokens.css once in your application's root layout.
// The Voyzu Host already loads it.
export async function MarkdownContent({ source }: { source: string }) {
  // source must be trusted, application-owned Markdown.
  const html = await marked.parse(source, { gfm: true });
  return <article
    className={markdownStyles.markdown}
    dangerouslySetInnerHTML={{ __html: html }}
  />;
}`;

const sample = `## A sample guide

Use **bold text** for emphasis, *italics* for a note, and inline code such as
\`application.ts\` for file names. See the [Getting started page](/) for more.

### Lists

- First item
- Second item
  - A nested item

1. Read the guide.
2. Try the example.

### A note

> Keep the content focused on the task. The wrapper supplies typography and spacing.

### A table

| Element | Presentation |
| --- | --- |
| Headings | A consistent hierarchy |
| Lists | Visible bullets and numbers |
| Tables | Scroll horizontally when needed |

#### Smaller heading

Paragraphs, links and inline code inherit the shared design tokens.

### A code block

\`\`\`typescript
function greet(name: string): string {
  return "Hello, " + name + "!";
}

console.log(greet("Voyzu"));
\`\`\`

---

The surrounding application controls the page width and layout.
`;

export default async function MarkdownStylingPage({ referenceRoot }: { referenceRoot: string }) {
  // Plain Marked output demonstrates the CSS module without syntax highlighting.
  const html = await marked.parse(sample, { gfm: true });
  return <article className={styles.page}>
    <header className={styles.header}>
      <p className={styles.eyebrow}>Patterns</p>
      <h1 className={styles.title}>Markdown styling</h1>
      <p className={styles.description}>
        Apply <code>@voyzu/style/markdown.module.css</code> to rendered Markdown.
        The website guides use this wrapper for headings, paragraphs, lists, links,
        blockquotes, tables, code blocks and images.
      </p>
      <CodeViewer code={"import markdownStyles from '@voyzu/style/markdown.module.css';"} />
    </header>

    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>Render and style</h2>
      <p className={styles.description}>
        Marked converts Markdown to HTML; the CSS module styles that HTML within
        <code> markdownStyles.markdown</code>. It uses Voyzu design tokens and leaves
        page width, positioning and layout to the calling application.
      </p>
      <CodeViewer code={usage} language="tsx" />
      <p className={styles.description}>
        Marked permits inline HTML and does not sanitize it. The website renders trusted,
        source-controlled documents. Sanitize rendered HTML before displaying untrusted content.
      </p>
    </section>

    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>Markdown source</h2>
      <CodeViewer code={sample} language="markdown" />
    </section>

    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>Rendered result</h2>
      <article className={markdownStyles.markdown} dangerouslySetInnerHTML={{ __html: html }} />
    </section>

    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>Code blocks</h2>
      <p className={styles.description}>
        The stylesheet gives Markdown code blocks spacing, a background and horizontal
        scrolling. It does not provide syntax highlighting or a copy button.
        Use <a className={styles.link} href={referenceRoot + '/components/code-viewer'}>Code Viewer</a>{' '}
        for Shiki syntax highlighting and copying. The rendered preview above uses only the Markdown stylesheet.
      </p>
    </section>
  </article>;
}
