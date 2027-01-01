import typography from '@voyzu/style/typography.module.css';
import styles from './website.module.css';

const modules = [
  ['db', 'PostgreSQL database access, connection pools, transactions, connection validation and database error handling.'],
  ['environment', 'Environment flags for detecting development and production execution, exported as runtime.'],
  ['errors', 'Shared application error classes and structured error schemas for validation, business rules, permissions and data failures.'],
  ['export', 'CSV generation and HTTP export responses, with configurable columns.'],
  ['http', 'Request body parsing and standard success and error responses using the web Request and Response APIs.'],
  ['http-api', 'Generic HTTP route and documentation definitions, strict object schemas and cookie-writing helpers. Voyzu application registration belongs to Runtime.'],
  ['params', 'Schemas and types for filtering, sorting, pagination, list options and export requests.'],
  ['pdf', 'HTML-to-PDF rendering using Puppeteer and Chromium, with options for page format, margins and browser deployment.'],
  ['validation', 'TypeBox schema compilation and validation, including standard date, time, date-time and UUID formats.'],
] as const;

export default function Toolkit() {
  return <article className={styles.page}>
    <header className={styles.intro}>
      <h1 className={typography.pageTitle}>Toolkit</h1>
      <p className={typography.headingByline}>voyzu-toolkit (<code>@voyzu/toolkit</code>) is a standalone TypeScript and Node.js library.</p>
      <p className={typography.bodyText}>Use it in your own projects without Voyzu Runtime or UI Surface. It has no React or Next.js dependency. Import the modules you need; database, validation and PDF capabilities use their respective third-party dependencies.</p>
    </header>
    <section aria-labelledby="modules-heading">
      <h2 id="modules-heading" className={typography.contentTitle}>Modules</h2>
      <div className={styles.moduleGrid}>
        {modules.map(([name, description]) => <section key={name} className={styles.moduleCard}>
          <h3 className={typography.subsectionHeading}>{name}</h3>
          <code className={styles.moduleImport}>@voyzu/toolkit/{name}</code>
          <p className={typography.bodyText}>{description}</p>
        </section>)}
      </div>
    </section>
  </article>;
}
