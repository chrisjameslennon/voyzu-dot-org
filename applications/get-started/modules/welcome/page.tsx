import 'server-only';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { resolveProjectRoot } from '@voyzu/runtime/project/root';
import { CodeViewer } from '@voyzu/components/code-viewer';
import typography from '@voyzu/style/typography.module.css';
import styles from './welcome.module.css';

export default function WelcomePage() {
  const projectRoot = resolveProjectRoot();
  const { version } = JSON.parse(readFileSync(join(projectRoot, 'package.json'), 'utf8')) as { version: string };
  // Do not disclose the server filesystem on a deployed page.
  const showProjectRoot = process.env.NODE_ENV === 'development';
  return <main className={styles.page}>
    <header className={styles.intro}>
      <h1 className={typography.pageTitle}>Welcome to Voyzu :)</h1>
      <p className={typography.bodyText}>The Voyzu Framework version <code>{version}</code> is up and running{showProjectRoot ? <> in your directory (<code className={styles.path}>{projectRoot}</code>)</> : null}.</p>
      <p className={typography.bodyText}>The page you are viewing is served by the <code>get-started</code> application — specifically <code className={styles.path}>applications/get-started/modules/welcome/page.tsx</code>.</p>
      <p className={typography.bodyText}>Below are some things you may want to try.</p>
    </header>
    <div className={styles.options}>
      <section className={`${styles.option} ${styles.fullRow}`}>
        <h2 className={typography.subsectionHeading}><span className="material-symbols-outlined" aria-hidden="true">download</span>Install a sample data application</h2>
        <p className={typography.bodyText}>First ensure you have PostgreSQL installed, create a blank database and then set <code>VOYZU_DATABASE_URL</code> in your project's root <code>.env</code> file to the connection string for this new database. Then run:</p>
        <CodeViewer code="voyzu add-app widgets" language="bash" theme="github-dark" />
        <p className={typography.bodyText}>For detailed instructions, see <a className={typography.link} href="/guides/getting-started/install-an-example-data-application">Install an example data application</a>.</p>
      </section>
      <section className={styles.option}>
        <h2 className={typography.subsectionHeading}><span className="material-symbols-outlined" aria-hidden="true">menu_book</span>Browse the docs</h2>
        <p className={typography.bodyText}>Open the code menu (<span className={`material-symbols-outlined ${styles.inlineIcon}`} aria-hidden="true">code</span>) at the top right of the screen and select Developer Guide, or browse the documentation <a className={typography.link} href="/guides">here</a>.</p>
      </section>
      <section className={styles.option}>
        <h2 className={typography.subsectionHeading}><span className="material-symbols-outlined" aria-hidden="true">widgets</span>Explore how to build user interfaces with Voyzu</h2>
        <p className={typography.bodyText}>Open the code menu (<span className={`material-symbols-outlined ${styles.inlineIcon}`} aria-hidden="true">code</span>) at the top right of the screen and select UI Reference, or explore the Voyzu React component library <a className={typography.link} href="/implementer-tools/ui-reference">here</a>.</p>
      </section>
      <section className={styles.option}>
        <h2 className={typography.subsectionHeading}><span className="material-symbols-outlined" aria-hidden="true">terminal</span>Create your first application</h2>
        <p className={typography.bodyText}>From your project root, run:</p>
        <CodeViewer code="voyzu create-app my-application" language="bash" theme="github-dark" />
        <p className={typography.bodyText}>For a detailed guide on creating an application, see <a className={typography.link} href="/guides/getting-started/create-an-application">Create an application</a>.</p>
      </section>
      <section className={styles.option}>
        <h2 className={typography.subsectionHeading}><span className="material-symbols-outlined" aria-hidden="true">delete_outline</span>Uninstall this Getting Started application</h2>
        <p className={typography.bodyText}>When you no longer need this Getting Started page, you can remove it by uninstalling the <code>get-started</code> application. To do this, run:</p>
        <CodeViewer code="voyzu uninstall get-started --purge" language="bash" theme="github-dark" />
        <p className={typography.bodyText}>This will remove the Get Started application from this project, meaning it will no longer appear on the top menu.</p>
      </section>
    </div>
  </main>;
}
