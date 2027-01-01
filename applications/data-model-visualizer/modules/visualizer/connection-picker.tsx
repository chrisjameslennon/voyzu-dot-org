'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Modal } from '@voyzu/components';
import type { ConnectionOption } from './connection.service';
import styles from './visualizer.module.css';

export default function ConnectionPicker({ folder, options }: { folder: string; options: ConnectionOption[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(folder);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  async function save() {
    setSaving(true);
    setError('');
    try {
      const response = await fetch('/api/app/implementer-tools/data-model-visualizer/connection', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ folder: selected }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? 'Unable to change the connection.');
      setOpen(false);
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to change the connection.');
    } finally { setSaving(false); }
  }
  return <>
    <div className={styles.connection}>
      <span>Data model: <strong>{options.find(option => option.folder === folder)?.label ?? folder}</strong></span>
      <Button variant="plain" icon="database" onClick={() => { setSelected(folder); setError(''); setOpen(true); }}>Change connection</Button>
    </div>
    <Modal open={open} onClose={() => setOpen(false)} title="Select a data model" size="small" dismissible={!saving}
      footer={<div className={styles.actions}>
        <Button variant="plain" disabled={saving} onClick={() => setOpen(false)}>Cancel</Button>
        <Button variant="primary" disabled={saving} onClick={() => void save()}>{saving ? 'Saving…' : 'Save'}</Button>
      </div>}>
      <fieldset className={styles.options} disabled={saving}>
        <legend>Connection</legend>
        {options.map(option => <label key={option.folder}>
          <input type="radio" name="connection" value={option.folder} checked={selected === option.folder}
            onChange={() => setSelected(option.folder)} />
          {option.label}
        </label>)}
      </fieldset>
      {error && <p role="alert">{error}</p>}
    </Modal>
  </>;
}
