// Small shared admin UI kit (used by every admin screen).
import { ORDER_STATUSES, PAYMENT_STATUSES } from '../shared/order-status.js';
import { MediaPicker } from './media.jsx';
import React, { useEffect, useMemo, useRef, useState, createContext, useContext } from 'react';
// ---------- api + helpers ----------
export async function call(path, body, isForm) {
  const r = await fetch(`/api/admin${path}`, body ? { method: 'POST', headers: isForm ? { 'X-Requested-With': 'admin' } : { 'Content-Type': 'application/json', 'X-Requested-With': 'admin' }, body: isForm ? body : JSON.stringify(body) } : { headers: { 'X-Requested-With': 'admin' } });
  const j = await r.json().catch(() => ({ error: `Server error (${r.status})` }));
  if (r.status === 401 && j.auth === false) { window.dispatchEvent(new Event('admin-logout')); }
  if (!r.ok) throw new Error(j.error || 'Error');
  return j;
}
export const Ctx = createContext(null);
export const useAdmin = () => useContext(Ctx);
export const fmt = (v, cur = '') => `${cur ? cur + ' ' : ''}${Number(v || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const date = (d) => (d ? String(d).slice(0, 16).replace('T', ' ') : '');
export function useLoad(fn, deps = []) {
  const [state, set] = useState({ data: null, error: '', loading: true });
  const load = async () => { set((s) => ({ ...s, loading: true })); try { set({ data: await fn(), error: '', loading: false }); } catch (e) { set({ data: null, error: e.message, loading: false }); } };
  useEffect(() => { load(); }, deps);
  return { ...state, reload: load };
}
export function go(path) { history.pushState({}, '', `/admin${path}`); window.dispatchEvent(new Event('admin-nav')); }
export const A = ({ to, children, className }) => <a href={`/admin${to}`} className={className} onClick={(e) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); go(to); }}>{children}</a>;

// ---------- small UI kit ----------
export const Card = ({ title, actions, children, pad = true }) => <section className={`card${pad ? '' : ' flush'}`}>{title || actions ? <div className="card-h"><h3>{title}</h3><div>{actions}</div></div> : null}{children}</section>;
export const Field = ({ label, help, children }) => <label className="field"><span>{label}</span>{children}{help ? <small>{help}</small> : null}</label>;
export const Input = ({ label, help, value, onChange, type = 'text', ...rest }) => <Field label={label} help={help}><input type={type} value={value ?? ''} onChange={(e) => onChange(type === 'number' ? e.target.value : e.target.value)} {...rest} /></Field>;
export const Area = ({ label, help, value, onChange, rows = 4, ...rest }) => <Field label={label} help={help}><textarea rows={rows} value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...rest} /></Field>;
export const Select = ({ label, help, value, onChange, options }) => <Field label={label} help={help}><select value={value ?? ''} onChange={(e) => onChange(e.target.value)}>{options.map((o) => (Array.isArray(o) ? <option key={o[0]} value={o[0]}>{o[1]}</option> : <option key={o} value={o}>{o}</option>))}</select></Field>;
export const Check = ({ label, value, onChange, help }) => <label className="check"><input type="checkbox" checked={!!value && value !== '0'} onChange={(e) => onChange(e.target.checked)} /> <span>{label}{help ? <small>{help}</small> : null}</span></label>;
const LABELS = { ...ORDER_STATUSES, ...Object.fromEntries(Object.entries(PAYMENT_STATUSES).map(([k, v]) => [`pay-${k}`, v])), active: 'Active', draft: 'Draft' };
export const Badge = ({ s, label }) => <span className={`badge b-${s}`}>{label || LABELS[s] || String(s || '').replace(/_/g, ' ')}</span>;
export const Empty = ({ children }) => <div className="empty">{children}</div>;
export function Pager({ total, page, per = 50, onPage }) { const pages = Math.ceil(total / per); if (pages < 2) return null; return <div className="pager"><button disabled={page <= 1} onClick={() => onPage(page - 1)}>‹ Prev</button><span>Page {page} of {pages} · {total.toLocaleString()} items</span><button disabled={page >= pages} onClick={() => onPage(page + 1)}>Next ›</button></div>; }

export function useToast() { return useAdmin().toast; }
export function SaveBar({ dirty, saving, onSave, onDiscard }) {
  if (!dirty) return null;
  return <div className="savebar"><span>Unsaved changes</span><div><button className="btn ghost" onClick={onDiscard}>Discard</button><button className="btn primary" disabled={saving} onClick={onSave}>{saving ? 'Saving…' : 'Save'}</button></div></div>;
}

// image field: upload or paste a link
export function ImageField({ label, value, onChange, help }) {
  const [open, setOpen] = useState(false);
  const src = value ? (value.startsWith('/files/') ? `${value}?w=300` : value.includes('cdn.shopify.com') ? `${value}${value.includes('?') ? '&' : '?'}width=300` : value) : '';
  return (
    <Field label={label} help={help}>
      <div className="imgfield">
        <button type="button" className="imgprev" onClick={() => setOpen(true)} title="Choose a picture">{value ? <img src={src} alt="" /> : <div className="imgph">Choose picture</div>}</button>
        <div>
          <div className="row"><button type="button" className="btn" onClick={() => setOpen(true)}>{value ? 'Change' : 'Choose / upload'}</button>{value ? <button type="button" className="btn ghost" onClick={() => onChange('')}>Remove</button> : null}</div>
          <input value={value || ''} placeholder="or paste a link https://…" onChange={(e) => onChange(e.target.value)} />
        </div>
      </div>
      <MediaPicker open={open} onClose={() => setOpen(false)} onPick={(u) => onChange(u)} />
    </Field>
  );
}

// very small rich-text editor (bold, italic, lists, links, headings) – stores HTML
export function RichText({ label, value, onChange }) {
  const ref = useRef(null);
  const [html, setHtml] = useState(false);
  useEffect(() => { if (ref.current && ref.current.innerHTML !== (value || '')) ref.current.innerHTML = value || ''; }, [value, html]);
  const cmd = (c, v) => { document.execCommand(c, false, v); onChange(ref.current.innerHTML); };
  return (
    <Field label={label}>
      <div className="rte-tools">
        <button type="button" onClick={() => cmd('formatBlock', 'H2')}>H2</button><button type="button" onClick={() => cmd('formatBlock', 'H3')}>H3</button><button type="button" onClick={() => cmd('formatBlock', 'P')}>¶</button>
        <button type="button" onClick={() => cmd('bold')}><b>B</b></button><button type="button" onClick={() => cmd('italic')}><i>I</i></button>
        <button type="button" onClick={() => cmd('insertUnorderedList')}>• List</button><button type="button" onClick={() => cmd('insertOrderedList')}>1. List</button>
        <button type="button" onClick={() => { const u = prompt('Link URL'); if (u) cmd('createLink', u); }}>Link</button><button type="button" onClick={() => cmd('removeFormat')}>Clear</button>
        <button type="button" className={html ? 'on' : ''} onClick={() => setHtml(!html)}>&lt;/&gt; HTML</button>
      </div>
      {html ? <textarea className="mono" rows={12} value={value || ''} onChange={(e) => onChange(e.target.value)} /> : <div ref={ref} className="rte" contentEditable suppressContentEditableWarning onInput={(e) => onChange(e.currentTarget.innerHTML)} />}
    </Field>
  );
}

// ================= pages =================
