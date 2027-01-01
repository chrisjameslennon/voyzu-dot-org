import { CodeViewer } from "@voyzu/components/code-viewer";
import { BasicModalPreview, FormModalPreview, ScrollingModalPreview } from "./modal-previews";
import styles from "../../page.module.css";
const props = [
  [
    "open",
    "boolean",
    "Required. Controlled visibility."
  ],
  [
    "onClose",
    "() => void",
    "Required. Requests closure; set open to false."
  ],
  [
    "title",
    "ReactNode",
    "Required. Visible heading and accessible dialog name."
  ],
  [
    "children",
    "ReactNode",
    "Required. Content inside the scrollable body."
  ],
  [
    "footer",
    "ReactNode",
    "Optional actions, kept visible below the body."
  ],
  [
    "size",
    "\"small\" | \"default\" | \"wide\"",
    "Default: default. Maximum widths of 400, 700 and 900px."
  ],
  [
    "dismissible",
    "boolean",
    "Default: true. Enables the close button and Escape. Set false while saving."
  ],
  [
    "closeOnBackdrop",
    "boolean",
    "Default: false. Allows backdrop dismissal when dismissible."
  ],
  [
    "bodyRef",
    "Ref<HTMLDivElement>",
    "Optional access to the body, for example to scroll to validation errors."
  ]
];
export default function Page() {
  return <article className={styles.page}>
    <header className={styles.header}>
      <p className={styles.eyebrow}>Components</p><h1 className={styles.title}>Modal</h1>
      <p className={styles.description}>A controlled native dialog with a title, scrollable body and optional footer. The browser keeps focus inside the dialog, makes the background inert and restores focus when it closes.</p>
      <CodeViewer code={'import { Modal } from "@voyzu/components";'} />
    </header>
    <section className={styles.section}><h2 className={styles.sectionTitle}>Props</h2>
      <div className={styles.tableWrap}><table className={styles.propsTable}><thead><tr><th>Prop</th><th>Type</th><th>Description</th></tr></thead><tbody>
        {props.map(([name, type, description]) => <tr key={name}><td><code>{name}</code></td><td><code>{type}</code></td><td>{description}</td></tr>)}
      </tbody></table></div>
      <p>Control visibility through open and onClose. Content unmounts when closed. Use autoFocus on an appropriate field or button. For confirmation prompts, use ConfirmDialog.</p>
      <p>Forms belong in the body. Link a footer submit button to the form using its id and the button’s form attribute. Avoid method="dialog"; close by updating open after validation or saving.</p>
    </section>
    <section className={styles.section}><h2 className={styles.sectionTitle}>Basic modal</h2><BasicModalPreview /><CodeViewer code={"import { useId, useState } from \"react\";\nimport { Button, Input, Modal } from \"@voyzu/components\";\n\nexport function BasicModalPreview() {\n  const [open, setOpen] = useState(false);\n  return <>\n    <Button variant=\"primary\" onClick={() => setOpen(true)}>Open modal</Button>\n    <Modal open={open} onClose={() => setOpen(false)} title=\"A simple modal\" closeOnBackdrop\n      footer={<Button variant=\"primary\" onClick={() => setOpen(false)}>Done</Button>}>\n      <p>Use Escape, the close button or the backdrop to close this example. Focus returns to the trigger.</p>\n    </Modal>\n  </>;\n}"} /></section>
    <section className={styles.section}><h2 className={styles.sectionTitle}>Form</h2><FormModalPreview /><CodeViewer code={"import { useId, useState } from \"react\";\nimport { Button, Input, Modal } from \"@voyzu/components\";\n\nexport function FormModalPreview() {\n  const [open, setOpen] = useState(false);\n  const [name, setName] = useState(\"\");\n  const [saved, setSaved] = useState(\"\");\n  const formId = useId();\n  return <>\n    <Button variant=\"primary\" onClick={() => setOpen(true)}>Edit name</Button>\n    {saved && <p>Saved: {saved}</p>}\n    <Modal open={open} onClose={() => setOpen(false)} title=\"Edit name\"\n      footer={<><Button variant=\"cancel\" onClick={() => setOpen(false)}>Cancel</Button>\n        <Button variant=\"primary\" type=\"submit\" form={formId}>Save</Button></>}>\n      <form id={formId} onSubmit={event => { event.preventDefault(); setSaved(name); setOpen(false); }}>\n        <label>Name<Input autoFocus required value={name} onChange={event => setName(event.target.value)} /></label>\n      </form>\n    </Modal>\n  </>;\n}"} /></section>
    <section className={styles.section}><h2 className={styles.sectionTitle}>Scrolling content</h2><ScrollingModalPreview /><CodeViewer code={"import { useId, useState } from \"react\";\nimport { Button, Input, Modal } from \"@voyzu/components\";\n\nexport function ScrollingModalPreview() {\n  const [open, setOpen] = useState(false);\n  return <>\n    <Button variant=\"primary\" onClick={() => setOpen(true)}>Open long content</Button>\n    <Modal open={open} onClose={() => setOpen(false)} title=\"Scrollable content\" size=\"wide\"\n      footer={<Button variant=\"primary\" onClick={() => setOpen(false)}>Done</Button>}>\n      {Array.from({ length: 25 }, (_, index) => <p key={index}>Section {index + 1}: placeholder content. The header and footer stay visible while the body scrolls.</p>)}\n    </Modal>\n  </>;\n}"} /></section>
  </article>;
}
