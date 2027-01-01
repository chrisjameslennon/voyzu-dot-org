"use client";

import { Button, Input, Textarea } from "@voyzu/components";
import typography from "@voyzu/style/typography.module.css";
import styles from "../forms.module.css";

export function StylingDemo() {
  return <form className={styles.form} onSubmit={(event) => event.preventDefault()}>
    <div className={styles.fields}>
      <div className={styles.field}>
        <label className={typography.fieldLabel} htmlFor="style-name">Name</label>
        <Input id="style-name" name="name" placeholder="Example name" aria-describedby="style-name-help" />
        <p id="style-name-help" className={typography.fieldHelp}>A short description of the field.</p>
      </div>
      <div className={styles.field}>
        <label className={typography.fieldLabel} htmlFor="style-code">Code</label>
        <Input id="style-code" name="code" placeholder="EXAMPLE" />
      </div>
      <div className={`${styles.field} ${styles.wide}`}>
        <label className={typography.fieldLabel} htmlFor="style-notes">Notes (optional)</label>
        <Textarea id="style-notes" name="notes" rows={3} placeholder="Additional information" />
      </div>
    </div>
    <div className={styles.actions}>
      <Button variant="primary" type="submit">Save</Button>
      <Button variant="secondary" type="reset">Reset</Button>
    </div>
    <p className={typography.fieldHelp}>Styling example only. Save does not send data.</p>
  </form>;
}
