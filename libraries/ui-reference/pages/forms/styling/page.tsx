import { CodeViewer } from "@voyzu/components/code-viewer";
import { StylingDemo } from "./styling-demo";
import page from "../../page.module.css";
import styles from "../forms.module.css";

const example = `import { Button, Input, Textarea } from "@voyzu/components";
import typography from "@voyzu/style/typography.module.css";
import styles from "./form.module.css";

export function ExampleForm() {
  return (
    <form className={styles.form}>
      <div className={styles.fields}>
        <div className={styles.field}>
          <label className={typography.fieldLabel} htmlFor="name">Name</label>
          <Input id="name" name="name" aria-describedby="name-help" />
          <p id="name-help" className={typography.fieldHelp}>A short description.</p>
        </div>
        <div className={styles.field}>
          <label className={typography.fieldLabel} htmlFor="code">Code</label>
          <Input id="code" name="code" />
        </div>
        <div className={styles.wide}>
          <label className={typography.fieldLabel} htmlFor="notes">Notes (optional)</label>
          <Textarea id="notes" name="notes" rows={3} />
        </div>
      </div>
      <div className={styles.actions}>
        <Button variant="primary" type="submit">Save</Button>
        <Button variant="secondary" type="reset">Reset</Button>
      </div>
    </form>
  );
}`;
const css = `.form { display: grid; gap: 1.25rem; max-width: 38rem; }
.fields { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1.25rem; }
.field, .wide { display: flex; flex-direction: column; gap: 0.375rem; min-width: 0; }
.field p { margin: 0; }
.wide { grid-column: 1 / -1; }
.actions { display: flex; flex-wrap: wrap; gap: 0.75rem; }
@media (max-width: 767px) { .fields { grid-template-columns: 1fr; } }`;

export default function FormStylingPage({ referenceRoot }: { referenceRoot: string }) {
  return <article className={page.page}>
    <header className={page.header}>
      <p className={page.eyebrow}>Forms</p><h1 className={page.title}>Form styling</h1>
      <p className={page.description}>Combine controls from @voyzu/components with labels and help text from @voyzu/style. Use local CSS for field grouping and spacing inside a form; page arrangements belong to @voyzu/layout.</p>
    </header>
    <section className={page.section}>
      <h2 className={page.sectionTitle}>Labels, help text and field groups</h2>
      <p className={page.description}>Associate every label with its control using htmlFor and id. Connect help text with aria-describedby. Keep optional fields explicit, and use placeholders only as examples.</p>
      <div className={styles.preview}><StylingDemo /></div>
      <CodeViewer code={example} />
      <CodeViewer code={css} language="css" />
    </section>
    <section className={page.section}>
      <h2 className={page.sectionTitle}>Control states</h2>
      <p className={page.description}>Let the control style its own invalid, disabled and read-only states. Use the validation hook to drive invalid rather than setting border colours manually.</p>
      <CodeViewer code={`<Input invalid={validation.hasError("name")} value={name} onChange={handleChange} />
<Input disabled value="Unavailable" />
<Input readOnly value="Read-only value" />`} />
      <p><a className={page.link} href={referenceRoot + '/forms/validation'}>Validation examples</a> · <a className={page.link} href={referenceRoot + '/css-modules/typography'}>Typography reference</a></p>
    </section>
  </article>;
}
