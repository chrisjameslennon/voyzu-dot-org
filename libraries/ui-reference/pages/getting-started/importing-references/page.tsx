import layout from '@voyzu/layout/css-modules/list.layout.module.css';
import listStyles from '@voyzu/layout/css-modules/list.module.css';
import typography from '@voyzu/style/typography.module.css';
import { Alert } from '@voyzu/components';

import { CodeViewer } from '@voyzu/components/code-viewer';
import styles from '../../page.module.css';
import quickStartStyles from './page.module.css';

const exampleCode = "import layout from '@voyzu/layout/css-modules/list.layout.module.css';\nimport listStyles from '@voyzu/layout/css-modules/list.module.css';\nimport typography from '@voyzu/style/typography.module.css';\nimport { Alert } from '@voyzu/components';\n\nexport default function WidgetsPage() {\n  return (\n    <div className={`${layout.listView} vz-grid-12`}>\n      <header className={layout.listHeader}>\n        <div className={layout.slotTitle}>\n          <div className={listStyles.titleIcon}>\n            <span\n              className={`material-symbols-outlined ${listStyles.titleIconSymbol}`}\n              aria-hidden=\"true\"\n            >\n              widget_menu\n            </span>\n          </div>\n\n          <h1 className={typography.pageTitle}>\n            Widgets\n          </h1>\n        </div>\n      </header>\n\n      <div className={layout.slotBody} style={{ display: 'grid', gap: 'var(--voyzu-space-inline)' }}>\n        <h2 className={typography.contentTitle}>\n          About widgets\n        </h2>\n\n        <p className={typography.bodyText}>\n          Widgets are available in a range of colours and sizes.\n        </p>\n\n        <Alert\n          variant=\"soft\"\n          color=\"success\"\n          title=\"Widgets are cool!\"\n          text=\"You can never have too many widgets.\"\n          style={{ marginTop: 'var(--voyzu-space-inline)' }}\n        />\n      </div>\n    </div>\n  );\n}";
const snippets = {
  "layout": "import layout from '@voyzu/layout/css-modules/list.layout.module.css';\n\n<div className={`${layout.listView} vz-grid-12`}>\n  <header className={layout.listHeader}>\n    <div className={layout.slotTitle}>\n      {/* Page heading and icon */}\n    </div>\n  </header>\n  <div className={layout.slotBody} style={{ display: 'grid', gap: 'var(--voyzu-space-inline)' }}>\n    {/* Page content */}\n  </div>\n</div>",
  "typography": "import typography from '@voyzu/style/typography.module.css';\n\n<h1 className={typography.pageTitle}>Widgets</h1>\n\n<h2 className={typography.contentTitle}>About widgets</h2>\n\n<p className={typography.bodyText}>\n  Widgets are available in a range of colours and sizes.\n</p>",
  "icon": "import listStyles from '@voyzu/layout/css-modules/list.module.css';\n\n<div className={listStyles.titleIcon}>\n  <span\n    className={`material-symbols-outlined ${listStyles.titleIconSymbol}`}\n    aria-hidden=\"true\"\n  >\n    widget_menu\n  </span>\n</div>",
  "alert": "import { Alert } from '@voyzu/components';\n\n<Alert\n  variant=\"soft\"\n  color=\"success\"\n  title=\"Widgets are cool!\"\n  text=\"You can never have too many widgets.\"\n  style={{ marginTop: 'var(--voyzu-space-inline)' }}\n/>",
  "css": ".panel {\n  background: var(--voyzu-color-surface);\n  color: var(--voyzu-color-text);\n  border-radius: var(--voyzu-radius-surface);\n}"
};

function WidgetsPage() {
  return (
    <div className={`${layout.listView} vz-grid-12`}>
      <header className={layout.listHeader}>
        <div className={layout.slotTitle}>
          <div className={listStyles.titleIcon}>
            <span
              className={`material-symbols-outlined ${listStyles.titleIconSymbol}`}
              aria-hidden="true"
            >
              widget_menu
            </span>
          </div>

          <h1 className={typography.pageTitle}>
            Widgets
          </h1>
        </div>
      </header>

      <div className={layout.slotBody} style={{ display: 'grid', gap: 'var(--voyzu-space-inline)' }}>
        <h2 className={typography.contentTitle}>
          About widgets
        </h2>

        <p className={typography.bodyText}>
          Widgets are available in a range of colours and sizes.
        </p>

        <Alert
          variant="soft"
          color="success"
          title="Widgets are cool!"
          text="You can never have too many widgets."
          style={{ marginTop: 'var(--voyzu-space-inline)' }}
        />
      </div>
    </div>
  );
}

export default function GettingStartedWithStylingPage({ referenceRoot }: { referenceRoot: string }) {
  return (
    <article className={`${styles.page} ${quickStartStyles.page}`}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>Getting Started</p>
        <h1 className={styles.title}>Getting started with Voyzu styling</h1>
        <p className={styles.description}>
          The Voyzu Framework includes three libraries that help you build applications with a consistent look and feel.
        </p>
        <div className={styles.tableWrap}>
          <table className={styles.propsTable}>
            <thead><tr><th scope="col">Library</th><th scope="col">Purpose</th></tr></thead>
            <tbody>
              <tr><td><code>@voyzu/style</code></td><td>Colors, typography, spacing and other design tokens.</td></tr>
              <tr><td><code>@voyzu/layout</code></td><td>Responsive page layouts and content positioning.</td></tr>
              <tr><td><code>@voyzu/components</code></td><td>Ready-to-use React components such as buttons, forms, dialogs and data tables.</td></tr>
            </tbody>
          </table>
        </div>
        <p className={styles.description} style={{ marginTop: '1.25rem' }}>
          These libraries are included in every Voyzu project and are ready to use. There is nothing additional to install.
        </p>
        <p className={styles.description}>
          The Voyzu Framework already loads the global styles, theme and icon font. You simply import the CSS modules and React components you need in your application.
        </p>
      </header>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Quick start</h2>
        <p className={styles.description}>
          Let's create a simple page using the standard Voyzu layout, typography, icons and React components.
        </p>
        <div className={quickStartStyles.samplePreview}>
          <WidgetsPage />
        </div>
        <div className={styles.story}>
          <CodeViewer code={exampleCode} language="tsx" />
        </div>
        <p className={styles.description} style={{ marginTop: '1.25rem' }}>No custom CSS stylesheet is required for this example.</p>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Layout</h2>
        <p className={styles.description}>This example uses the standard list page layout from <code>@voyzu/layout</code>.</p>
        <div className={styles.story}><CodeViewer code={snippets.layout} language="tsx" /></div>
        <p className={styles.description} style={{ marginTop: '1.25rem' }}>
          The layout provides CSS classes such as <code>listView</code>, <code>slotTitle</code> and <code>slotBody</code> that position the elements on the page.
        </p>
        <p className={styles.description}>
          The <code>@voyzu/layout</code> library provides several standard responsive page layouts, including list, detail, create, document entry and report layouts.
        </p>
        <p className={styles.description}>See <a className={styles.link} href={referenceRoot + '/layout'}>Layout</a> in the left-hand menu for examples of each layout.</p>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Typography</h2>
        <p className={styles.description}>This example uses three typography classes from <code>@voyzu/style</code> to style the page heading, subheading and paragraph text.</p>
        <div className={styles.story}><CodeViewer code={snippets.typography} language="tsx" /></div>
        <p className={styles.description} style={{ marginTop: '1.25rem' }}>See <a className={styles.link} href={referenceRoot + '/css-modules/typography'}>Typography</a> in the left-hand menu for the available classes and examples.</p>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Icons</h2>
        <p className={styles.description}>This example uses the <code>widget_menu</code> icon from Google's Material Symbols Outlined icon library, together with Voyzu's standard page heading icon styles.</p>
        <div className={styles.story}><CodeViewer code={snippets.icon} language="tsx" /></div>
        <p className={styles.description} style={{ marginTop: '1.25rem' }}>See <a className={styles.link} href={referenceRoot + '/patterns/icons'}>Icons</a> in the left-hand menu for examples of icon sizing, coloring and positioning.</p>
        <p className={styles.description}>Browse the full icon library at <a className={styles.link} href="https://fonts.google.com/icons">Google Material Symbols</a>.</p>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>React components</h2>
        <p className={styles.description}>This example uses the <code>Alert</code> component from <code>@voyzu/components</code> to display a success message.</p>
        <div className={styles.story}><CodeViewer code={snippets.alert} language="tsx" /></div>
        <p className={styles.description} style={{ marginTop: '1.25rem' }}>The Voyzu React component library contains many other useful controls, including buttons, dropdown menus, date pickers, searchable selects, data tables and dialogs.</p>
        <p className={styles.description}>These are available in the <strong>Components</strong> section of the left-hand menu, along with working examples and code snippets.</p>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Custom styling</h2>
        <p className={styles.description}>When writing your own CSS, use Voyzu design tokens rather than hard-coded colors, fonts and spacing values wherever possible.</p>
        <div className={styles.story}><CodeViewer code={snippets.css} language="css" /></div>
        <p className={styles.description} style={{ marginTop: '1.25rem' }}>This ensures that your application remains visually consistent with other applications and responds to changes in the project's theme.</p>
        <p className={styles.description}>See the <a className={styles.link} href="/guides/developing-an-application/styling">Styling guide</a> for information on customizing your project's theme.</p>
      </section>
    </article>
  );
}
