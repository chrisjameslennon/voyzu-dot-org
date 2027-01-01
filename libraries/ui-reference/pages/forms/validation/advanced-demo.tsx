"use client";

import { useState } from "react";
import { Button, Checkbox, Input, ValidationAlert, minLength, required, useFormValidation } from "@voyzu/components";
import typography from "@voyzu/style/typography.module.css";
import styles from "../forms.module.css";

const initial = { code: "", confirmation: "", quantity: "", reference: "", includeReason: false, reason: "" };

export function AdvancedValidationDemo() {
  const [form, setForm] = useState(initial);
  const [saved, setSaved] = useState(false);
  const validation = useFormValidation(() => ({
    code: { label: "code", value: form.code, rules: [required()] },
    confirmation: { label: "matching confirmation", value: form.confirmation, rules: [required(), {
      kind: "format", test: (value) => value === form.code, message: "Confirmation must match the code.",
    }] },
    quantity: { label: "quantity", value: form.quantity, rules: [required(), {
      kind: "format", test: (value) => Number.isInteger(Number(value)) && Number(value) >= 1 && Number(value) <= 10,
      message: "Quantity must be a whole number between 1 and 10.",
    }] },
    reference: { label: "reference", value: form.reference, enabled: form.reference.trim() !== "", rules: [minLength(3, "Reference must contain at least 3 characters.")] },
    reason: { label: "reason", value: form.reason, enabled: form.includeReason, rules: [required()] },
  }));
  function change<K extends keyof typeof initial>(key: K, value: (typeof initial)[K]) {
    setSaved(false);
    setForm((previous) => ({ ...previous, [key]: value }));
  }
  return <form className={styles.form} noValidate onSubmit={(event) => { event.preventDefault(); setSaved(validation.attempt()); }} onReset={() => { setForm(initial); setSaved(false); validation.reset(); }}>
    <ValidationAlert errors={validation.errors} visible={validation.showErrors} onDismiss={validation.dismiss} />
    <div className={styles.fields}>
      {([
        ["code", "Code", "Enter a value to match."],
        ["confirmation", "Confirm code", "Must match Code exactly."],
        ["quantity", "Quantity", "Whole number from 1 to 10."],
        ["reference", "Reference (optional)", "Leave blank, or enter at least 3 characters."],
      ] as const).map(([key, label, help]) => <div className={styles.field} key={key}>
        <label className={typography.fieldLabel} htmlFor={`advanced-${key}`}>{label}</label>
        <Input id={`advanced-${key}`} value={form[key]} onChange={(event) => change(key, event.target.value)} invalid={validation.hasError(key)} aria-describedby={`advanced-${key}-help`} inputMode={key === "quantity" ? "numeric" : undefined} />
        <p className={typography.fieldHelp} id={`advanced-${key}-help`}>{help}</p>
      </div>)}
    </div>
    <label className={styles.checkbox}><Checkbox checked={form.includeReason} onChange={(value) => change("includeReason", value)} />Require a reason</label>
    {form.includeReason && <div className={styles.field}>
      <label className={typography.fieldLabel} htmlFor="advanced-reason">Reason</label>
      <Input id="advanced-reason" value={form.reason} onChange={(event) => change("reason", event.target.value)} invalid={validation.hasError("reason")} />
    </div>}
    <div className={styles.actions}><Button variant="primary" type="submit">Validate</Button><Button variant="secondary" type="reset">Reset</Button></div>
    {saved && <p className={styles.status} role="status">All rules passed. No data was sent.</p>}
  </form>;
}
