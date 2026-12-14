// Media library: every uploaded picture with a thumbnail. Used by the image picker and the Files page.
import React, { useEffect, useRef, useState } from 'react';
import { call, Card, Empty, Pager, useToast } from './kit.jsx';

const thumb = (u, w = 240) => (!u ? '' : u.startsWith('/files/') ? `${u}?w=${w}` : /cdn\.shopify\.com/.test(u) ? `${u}${u.includes('?') ? '&' : '?'}width=${w}` : u);
export { thumb };

function useMedia(source, q, page, tick) {
  const [d, setD] = useState(null);
  useEffect(() => { setD(null); call(`/media?${new URLSearchParams({ source, q, page })}`).then(setD).catch(() => setD({ rows: [], total: 0 })); }, [source, q, page, tick]);
  return d;
}

export function Uploader({ onDone, multiple = true, children }) {
  const toast = useToast();
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const up = async (files) => {
    if (!files?.length) return;
    setBusy(true);
    try { const fd = new FormData(); for (const f of files) fd.append('file', f); const r = await call('/upload', fd, true); toast(`${r.files.length} picture(s) uploaded`); onDone?.(r.files); }
    catch (e) { toast(e.message, true); }
    setBusy(false);
  };
  return (
    <div className={`dropzone${over ? ' over' : ''}`} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); up(e.dataTransfer.files); }}>
      <input ref={ref} type="file" accept="image/*" multiple={multiple} hidden onChange={(e) => up(e.target.files)} />
      <button type="button" className="btn" disabled={busy} onClick={() => ref.current.click()}>{busy ? 'Uploading…' : 'Upload pictures'}</button>
      <span className="muted small">{children || 'or drag & drop them here (JPG, PNG, WEBP, SVG – max 12 MB)'}</span>
    </div>
  );
}

/** modal: pick one (or more) pictures by looking at them – no file names to remember */
export function MediaPicker({ open, onClose, onPick, multiple = false }) {
  const [source, setSource] = useState('files');
  const [q, setQ] = useState(''), [qq, setQq] = useState('');
  const [page, setPage] = useState(1);
  const [tick, setTick] = useState(0);
  const [sel, setSel] = useState([]);
  const d = useMedia(source, qq, page, tick);
  useEffect(() => { if (open) { setSel([]); setTick((t) => t + 1); } }, [open]);
  useEffect(() => { const t = setTimeout(() => { setQq(q); setPage(1); }, 300); return () => clearTimeout(t); }, [q]);
  useEffect(() => { if (!open) return; const k = (e) => e.key === 'Escape' && onClose(); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [open]);
  if (!open) return null;
  const toggle = (u) => (multiple ? setSel(sel.includes(u) ? sel.filter((x) => x !== u) : [...sel, u]) : (onPick(u), onClose()));
  return (
    <div className="modal-bg" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal media-modal" role="dialog" aria-label="Choose a picture">
        <div className="modal-h"><h3>Choose a picture</h3><button className="btn ghost" onClick={onClose} aria-label="Close">✕</button></div>
        <div className="media-tools">
          <div className="tabs">{[['files', 'Uploaded'], ['products', 'Product pictures'], ['brands', 'Brand logos']].map(([k, l]) => <button key={k} className={source === k ? 'on' : ''} onClick={() => { setSource(k); setPage(1); }}>{l}</button>)}</div>
          <input placeholder="Search by name…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        {source === 'files' ? <Uploader onDone={(files) => { setTick((t) => t + 1); if (!multiple && files.length === 1) { onPick(files[0].url); onClose(); } }} /> : null}
        <div className="media-grid">
          {!d ? <Empty>Loading…</Empty> : !d.rows.length ? <Empty>No pictures yet{source === 'files' ? ' – upload some above.' : '.'}</Empty> : d.rows.map((r, i) => (
            <button type="button" key={`${r.url}-${i}`} className={`media-tile${sel.includes(r.url) ? ' on' : ''}`} onClick={() => toggle(r.url)} title={r.name}>
              <img src={thumb(r.url)} alt={r.name || ''} loading="lazy" onError={(e) => { e.currentTarget.style.opacity = 0.2; }} /><span>{r.name}</span>
            </button>
          ))}
        </div>
        {d ? <Pager total={d.total} page={page} per={60} onPage={setPage} /> : null}
        {multiple ? <div className="modal-f"><span className="muted">{sel.length} selected</span><button className="btn primary" disabled={!sel.length} onClick={() => { onPick(sel); onClose(); }}>Add {sel.length || ''} picture{sel.length === 1 ? '' : 's'}</button></div> : null}
      </div>
    </div>
  );
}

/** Admin → Files */
export function MediaPage() {
  const toast = useToast();
  const [q, setQ] = useState(''), [page, setPage] = useState(1), [tick, setTick] = useState(0), [sel, setSel] = useState([]);
  const d = useMedia('files', q, page, tick);
  const del = async () => { if (!confirm(`Delete ${sel.length} picture(s)? Pages that use them will show no picture.`)) return; await call('/media/delete', { ids: sel }); setSel([]); setTick(tick + 1); toast('Deleted'); };
  return (
    <>
      <div className="pagehead"><h1>Files</h1><span className="muted">{d ? `${d.total} pictures` : ''}</span></div>
      <Card><Uploader onDone={() => setTick(tick + 1)} /></Card>
      <Card pad={false}>
        <div className="bar"><input placeholder="Search by name…" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />{sel.length ? <button className="btn danger" onClick={del}>Delete {sel.length}</button> : null}</div>
        <div className="media-grid big">{d?.rows.map((r) => (
          <div key={r.id} className={`media-tile${sel.includes(r.id) ? ' on' : ''}`}>
            <label className="media-check"><input type="checkbox" checked={sel.includes(r.id)} onChange={(e) => setSel(e.target.checked ? [...sel, r.id] : sel.filter((x) => x !== r.id))} /></label>
            <img src={thumb(r.url)} alt="" loading="lazy" /><span>{r.name}</span><small>{Math.round(r.size / 1024)} KB</small>
            <button type="button" className="btn ghost sm" onClick={() => { navigator.clipboard?.writeText(location.origin + r.url); toast('Link copied'); }}>Copy link</button>
          </div>
        ))}</div>
        {d && !d.rows.length ? <Empty>No pictures uploaded yet.</Empty> : null}
        {d ? <Pager total={d.total} page={page} per={60} onPage={setPage} /> : null}
      </Card>
    </>
  );
}
