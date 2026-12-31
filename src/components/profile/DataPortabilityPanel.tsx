import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import type { MpStrings } from '../../data/masteryProfileI18n';

export interface DataPortabilityPanelProps {
  L: MpStrings;
  canReset?: boolean;
  onDownload: () => void;
  onCopy: () => Promise<boolean>;
  onImport: (raw: string) => { ok: true; chapters: number; exams: number; error?: undefined } | { ok: false; error: string; chapters?: undefined; exams?: undefined };
  onResetAll: () => boolean;
}

export const DataPortabilityPanel: React.FC<DataPortabilityPanelProps> = ({ L, canReset = true, onDownload, onCopy, onImport, onResetAll }) => {
  const [text, setText] = useState('');
  const [msg, setMsg] = useState('');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const P = 'op-pill-secondary';
  const doneMsg = (r: { chapters: number; exams: number }) => `${L.rOk} ${r.chapters} ${L.chW}, ${r.exams} ${L.ex.toLowerCase()}.`;

  const modal = open && typeof document !== 'undefined' ? createPortal(
    <div role="dialog" aria-modal="true" aria-labelledby="op-reset-dialog-title" className="op-modal-bg">
      <div className="op-modal-card">
        <h4 id="op-reset-dialog-title" className="op-h2">{L.rT}</h4>
        <p className="op-m">{L.rB}</p>
        <div className="op-row-wrap op-end">
          <button type="button" className="op-modal-btn-sec" onClick={() => setOpen(false)}>{L.cC}</button>
          <button type="button" className="op-modal-btn-pri" onClick={() => { onResetAll(); setOpen(false); setMsg(L.rn); }}>{L.cF}</button>
        </div>
      </div>
    </div>,
    document.body,
  ) : null;

  return (
    <section className="op-card">
      <h3 className="op-h3">{L.dp}</h3>
      <div className="op-row-wrap">
        <button type="button" className={P} onClick={onDownload}>{L.ej}</button>
        <button type="button" className={P} onClick={async () => setMsg(L[(await onCopy()) ? 'cp' : 'cf'])}>{L.cj}</button>
        <label className={`${P} cursor-pointer`}>
          {L.ij}
          <input type="file" accept="application/json,.json" className="sr-only" onChange={async (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            const r = onImport(await f.text());
            setMsg(r.ok ? doneMsg(r) : r.error);
            e.target.value = '';
          }} />
        </label>
      </div>
      <div className="op-sp2">
        <textarea aria-label={L.ij} rows={2} value={text} onChange={(e) => setText(e.target.value)} placeholder={L.pp} className="op-textarea" />
        <div className="op-row-between">
          <button type="button" className={P} disabled={!text.trim()} onClick={() => {
            const r = onImport(text);
            if (r.ok) { setText(''); setMsg(doneMsg(r)); } else setMsg(r.error);
          }}>{L.rj}</button>
          <button type="button" className={`${P} op-rd-btn`} disabled={!canReset} onClick={() => setOpen(true)}>{L.ra}</button>
        </div>
      </div>
      {msg && <p role="status" className="op-xs-m">{msg}</p>}
      {modal}
    </section>
  );
};
