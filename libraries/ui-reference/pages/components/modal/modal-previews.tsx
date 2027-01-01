"use client";
import { useId, useState } from "react";
import { Button, Input, Modal } from "@voyzu/components";

export function BasicModalPreview() {
  const [open, setOpen] = useState(false);
  return <>
    <Button variant="primary" onClick={() => setOpen(true)}>Open modal</Button>
    <Modal open={open} onClose={() => setOpen(false)} title="A simple modal" closeOnBackdrop
      footer={<Button variant="primary" onClick={() => setOpen(false)}>Done</Button>}>
      <p>Use Escape, the close button or the backdrop to close this example. Focus returns to the trigger.</p>
    </Modal>
  </>;
}
export function FormModalPreview() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [saved, setSaved] = useState("");
  const formId = useId();
  return <>
    <Button variant="primary" onClick={() => setOpen(true)}>Edit name</Button>
    {saved && <p>Saved: {saved}</p>}
    <Modal open={open} onClose={() => setOpen(false)} title="Edit name"
      footer={<><Button variant="cancel" onClick={() => setOpen(false)}>Cancel</Button>
        <Button variant="primary" type="submit" form={formId}>Save</Button></>}>
      <form id={formId} onSubmit={event => { event.preventDefault(); setSaved(name); setOpen(false); }}>
        <label>Name<Input autoFocus required value={name} onChange={event => setName(event.target.value)} /></label>
      </form>
    </Modal>
  </>;
}
export function ScrollingModalPreview() {
  const [open, setOpen] = useState(false);
  return <>
    <Button variant="primary" onClick={() => setOpen(true)}>Open long content</Button>
    <Modal open={open} onClose={() => setOpen(false)} title="Scrollable content" size="wide"
      footer={<Button variant="primary" onClick={() => setOpen(false)}>Done</Button>}>
      {Array.from({ length: 25 }, (_, index) => <p key={index}>Section {index + 1}: placeholder content. The header and footer stay visible while the body scrolls.</p>)}
    </Modal>
  </>;
}
