import Link from 'next/link';
import typography from '@voyzu/style/typography.module.css';
import styles from './website.module.css';

const libraries = [
  ['@voyzu/cli', 'Command-line tools for project composition, application installation and removal, data-model compilation and local library development.'],
  ['@voyzu/style', 'Design tokens and typography for consistent colours, spacing and text. Provides the default visual theme.'],
  ['@voyzu/layout', 'Responsive page and application-frame layouts. Arranges content without requiring the Voyzu application host.'],
  ['@voyzu/components', 'Reusable React controls, including forms, navigation, tables and code editors. Use them in any React application.'],
  ['@voyzu/toolkit', 'General-purpose TypeScript and Node.js functionality for validation, HTTP, databases, exports and more. Independent of Runtime and UI Surface.'],
  ['@voyzu/runtime', 'Composes Voyzu applications, validates their contracts and registers routes, navigation and other contributions.'],
  ['@voyzu/ui-surface', 'Connects the application contracts to Next.js pages and the shared application frame, including top navigation and sidebars.'],
  ['@voyzu/simple-cdl-parser', 'Compiles Simple CDL data models into CSN, SQL, TypeScript, TypeBox contracts and flow-diagram data.'],
] as const;

export default function Libraries() {
  return <article className={styles.page}>
    <header className={styles.intro}>
      <h1 className={typography.pageTitle}>Voyzu libraries</h1>
      <p className={typography.headingByline}>Voyzu brings together reusable developer libraries and a host for modular applications.</p>
      <p className={typography.bodyText}>The platform libraries are included as source in each Voyzu project. The CLI and Simple CDL Parser are distributed separately as npm packages.</p>
    </header>
    <section aria-labelledby="libraries-heading">
      <h2 id="libraries-heading" className={typography.contentTitle}>The libraries</h2>
      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead><tr><th scope="col">Library</th><th scope="col">What it does</th></tr></thead>
          <tbody>{libraries.map(([name, description]) => <tr key={name}>
            <th scope="row"><code>{name}</code></th><td>{description}</td>
          </tr>)}</tbody>
        </table>
      </div>
    </section>
    <p className={typography.bodyText}>Explore <Link className={typography.link} href="/implementer-tools/ui-reference">UI</Link> for component examples, styling and layouts.</p>
  </article>;
}
