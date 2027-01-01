import { CodeViewer } from "@voyzu/components/code-viewer";
import { ValidationDemo } from "./validation-demo";
import { AdvancedValidationDemo } from "./advanced-demo";
import pageStyles from "../../page.module.css";


const RULES_TABLE = [
  { name: "required()",                                         description: "Field value must not be empty (after trimming whitespace). Missing fields are grouped into a single 'You must supply a…' message." },
  { name: "pattern(re, message)",                              description: "Value must match the given RegExp. Format rules also run for empty values unless an earlier required rule fails or the field is disabled." },
  { name: "maxLength(max, message?)",                          description: "Value must be max characters or fewer. Default message: 'Must be N characters or less'." },
  { name: "minLength(min, message?)",                          description: "Value must be at least min characters." },
  { name: "{ kind: \"format\", test: fn, message }",          description: "Custom rule. test receives the current string value; return false to fail. Use this for numeric range checks, date validation, or anything a regex cannot express." },
];

const RETURNS_TABLE = [
  { name: "errors",       type: "string[]",            description: "Computed error messages. Required-field failures are condensed into one message; format errors follow." },
  { name: "showErrors",   type: "boolean",             description: "True when attempt() has been called, there are errors, and the user has not dismissed the alert. Wire to ValidationAlert visible." },
  { name: "attempt()",    type: "() => boolean",       description: "Call on form submit. Marks the form as attempted and returns true if there are no errors." },
  { name: "hasError(key)", type: "(key: string) => boolean", description: "True when attempt() has been called and the named field has a failing rule. Pass the result to the React Input invalid prop." },
  { name: "dismiss()",    type: "() => void",          description: "Hides the alert without resetting state. Wire to ValidationAlert onDismiss." },
  { name: "reset()",      type: "() => void",          description: "Clears the attempted flag. Call when the form is reset to initial values." },
  { name: "isValid",      type: "boolean",             description: "True when there are currently no errors. Does not consider whether attempt() has been called." },
];

const CODE_EXAMPLES = [
  {
    title: "Optional fields",
    description: "Use enabled to skip validation when an optional field is blank. This skips its format rules and field error highlighting; it does not disable the input itself.",
    code: `const validation = useFormValidation(() => ({
  reference: {
    label: "reference",
    value: form.reference,
    enabled: form.reference.trim() !== "",
    rules: [minLength(3, "Reference must contain at least 3 characters.")],
  },
}));`,
  },
  {
    title: "Conditionally required fields",
    description: "Enable the field descriptor only when the field applies. Turning the condition off removes its errors, even if it still contains an invalid value.",
    code: `const validation = useFormValidation(() => ({
  reason: {
    label: "reason",
    value: form.reason,
    enabled: form.includeReason,
    rules: [required()],
  },
}));

<Checkbox checked={form.includeReason}
  onChange={(includeReason) => setForm((form) => ({ ...form, includeReason }))} />
{form.includeReason && <Input value={form.reason}
  invalid={validation.hasError("reason")}
  onChange={(event) => setForm((form) => ({ ...form, reason: event.target.value }))} />`,
  },
  {
    title: "Matching two fields",
    description: "A custom rule can compare a value with another field. The hook recomputes rules each render, so changing either field updates the result.",
    code: `const validation = useFormValidation(() => ({
  code: { label: "code", value: form.code, rules: [required()] },
  confirmation: {
    label: "matching confirmation",
    value: form.confirmation,
    rules: [required(), {
      kind: "format",
      test: (value) => value === form.code,
      message: "Confirmation must match the code.",
    }],
  },
}));`,
  },
  {
    title: "Numeric ranges",
    description: "Field values are strings. Convert to a number inside the rule and check both the allowed range and whether the value is a whole number.",
    code: `const validation = useFormValidation(() => ({
  quantity: {
    label: "quantity",
    value: form.quantity,
    rules: [required(), {
      kind: "format",
      test: (value) => Number.isInteger(Number(value))
        && Number(value) >= 1 && Number(value) <= 10,
      message: "Quantity must be a whole number between 1 and 10.",
    }],
  },
}));`,
  },
  {
    title: "Submit, dismiss and reset",
    description: "Use a real form to support Enter-to-submit. noValidate lets the custom alert handle client errors. Dismiss hides the alert; Reset clears the attempted state as well as your controlled values. Always call attempt again on submit.",
    code: `<form noValidate
  onSubmit={(event) => {
    event.preventDefault();
    if (!validation.attempt()) return;
    // Send the values to your API, which validates them independently.
  }}
  onReset={() => {
    setForm(INITIAL);
    validation.reset();
  }}>
  <ValidationAlert errors={validation.errors}
    visible={validation.showErrors} onDismiss={validation.dismiss} />
  <Input value={form.name} invalid={validation.hasError("name")}
    onChange={(event) => setForm((form) => ({ ...form, name: event.target.value }))} />
  <Button type="submit" variant="primary">Submit</Button>
  <Button type="reset" variant="secondary">Reset</Button>
</form>`,
  },
  {
    title: "Required fields",
    description: "The minimal setup: define fields with required(), call attempt() on submit, wire the alert.",
    code: `import { useFormValidation, required } from "@voyzu/components";
import { ValidationAlert } from "@voyzu/components";

const validation = useFormValidation(() => ({
  name:    { label: "name",    value: form.name,    rules: [required()] },
  date:    { label: "date",    value: form.date,    rules: [required()] },
  account: { label: "account", value: form.account, rules: [required()] },
}));

// On submit — attempt() returns false if errors exist.
const handleSubmit = () => {
  if (!validation.attempt()) return;
  // proceed with submission
};

<ValidationAlert
  errors={validation.errors}
  visible={validation.showErrors}
  onDismiss={validation.dismiss}
/>`,
  },
  {
    title: "Format rules",
    description: "Put required() first so an empty value produces the required-field message. Format rules do not automatically skip empty values. Use a custom format rule for numeric or cross-field logic.",
    code: `import { useFormValidation, required, maxLength, pattern } from "@voyzu/components";

const validation = useFormValidation(() => ({
  amount: {
    label: "amount",
    value: form.amount,
    rules: [
      required(),
      {
        kind: "format" as const,
        test: (v) => /^\\d+(\\.\\d{1,2})?$/.test(v) && parseFloat(v) > 0,
        message: "Amount must be a positive number (e.g. 99.00)",
      },
    ],
  },
  code: {
    label: "code",
    value: form.code,
    rules: [
      required(),
      maxLength(14, "Code must be 14 characters or less"),
      pattern(/^[A-Z0-9_-]+$/, "Code must contain only uppercase letters, numbers, - and _"),
    ],
  },
}));`,
  },
  {
    title: "Field-level error highlighting with hasError()",
    description: "After attempt(), hasError(key) returns true for any field whose rules are failing. Pass it to Input.invalid so the component owns the error appearance and accessibility state.",
    code: `import { Input, SearchableSelect } from "@voyzu/components";

<Input
  invalid={validation.hasError("amount")}
  value={form.amount}
  onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))}
/>

// SearchableSelect uses hasError prop instead:
<SearchableSelect
  options={accounts}
  value={form.account}
  onChange={(v) => setForm((p) => ({ ...p, account: v }))}
  hasError={validation.hasError("account")}
/>`,
  },
  {
    title: "Mandatory checkbox",
    description: "Map the boolean checkbox state to a non-empty string so required() can enforce acceptance. Pass hasError() to aria-invalid for accessibility.",
    code: `import { Checkbox } from "@voyzu/components";

const validation = useFormValidation(() => ({
  name: { label: "name", value: form.name, rules: [required()] },
  acceptTerms: {
    label: "confirmation that you accept the terms and conditions",
    value: form.acceptTerms ? "accepted" : "",
    rules: [required()],
  },
}));

<label>
  <Checkbox
    checked={form.acceptTerms}
    required
    invalid={validation.hasError("acceptTerms")}
    onChange={(checked) => setForm((p) => ({ ...p, acceptTerms: checked }))}
  />
  Accept terms and conditions (required)
</label>
`,
  },
];

export default async function Page() {

  return (
    <article className={pageStyles.page}>
      <div className={pageStyles.header}>
        <p className={pageStyles.eyebrow}>Forms</p>
        <h1 className={pageStyles.title}>Validation</h1>
        <p className={pageStyles.description}>
          Client-side form validation using the <code>useFormValidation</code> hook.
          Define field rules once; the hook computes error messages, tracks submission state,
          and feeds directly into <code>ValidationAlert</code> and the React <code>Input</code> invalid state.
        </p>
        <CodeViewer code={"import { Input, Checkbox, ValidationAlert, useFormValidation, required, pattern, maxLength, minLength } from \"@voyzu/components\""} />
      </div>

      <section className={pageStyles.section}>
        <h2 className={pageStyles.sectionTitle}>Rules</h2>
        <div className={pageStyles.tableWrap}>
          <table className={pageStyles.propsTable}>
            <thead>
              <tr><th>Rule</th><th>Description</th></tr>
            </thead>
            <tbody>
              {RULES_TABLE.map((r) => (
                <tr key={r.name}>
                  <td style={{ whiteSpace: "nowrap" }}><code className={pageStyles.propName}>{r.name}</code></td>
                  <td>{r.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className={pageStyles.section}>
        <h2 className={pageStyles.sectionTitle}>Return values</h2>
        <div className={pageStyles.tableWrap}>
          <table className={pageStyles.propsTable}>
            <thead>
              <tr><th>Name</th><th>Type</th><th>Description</th></tr>
            </thead>
            <tbody>
              {RETURNS_TABLE.map((r) => (
                <tr key={r.name}>
                  <td style={{ whiteSpace: "nowrap" }}><code className={pageStyles.propName}>{r.name}</code></td>
                  <td><code className={pageStyles.propType}>{r.type}</code></td>
                  <td>{r.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className={pageStyles.section}>
        <h2 className={pageStyles.sectionTitle}>Live demo</h2>
        <p style={{ fontSize: "0.875rem", color: "var(--voyzu-color-text-secondary)", marginBottom: "1.25rem", lineHeight: 1.6 }}>
          Try submitting without filling in fields. Notice how the alert groups required fields together,
          how React Input controls turn red via <code>hasError()</code>, and how acceptance of the terms and
          conditions is required before submission.
        </p>
        <ValidationDemo />
      </section>

      <section className={pageStyles.section}>
        <h2 className={pageStyles.sectionTitle}>Conditional and cross-field validation</h2>
        <p className={pageStyles.description}>Try mismatched codes, a quantity outside 1–10, or a short optional reference. Toggle the reason field to make it required. Reset clears both values and validation state. These examples validate locally; the server must still validate submitted data.</p>
        <AdvancedValidationDemo />
      </section>

      {CODE_EXAMPLES.map((example, i) => (
        <section key={example.title} className={pageStyles.section}>
          <h2 className={pageStyles.sectionTitle}>{example.title}</h2>
          <p style={{ fontSize: "0.875rem", color: "var(--voyzu-color-text-secondary)", marginBottom: "1.25rem", lineHeight: 1.6 }}>
            {example.description}
          </p>
          <div className={pageStyles.story}>
            <CodeViewer code={CODE_EXAMPLES[i].code} />
          </div>
        </section>
      ))}
    </article>
  );
}
