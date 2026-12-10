// Live preview for admin editors: changes are saved as a DRAFT, the store preview on the right
// shows the draft (only to admins), then Publish makes it live – or Reset throws the draft away.
import React, { useEffect, useRef, useState } from 'react';
import { call, useToast } from './kit.jsx';

/** keeps a draft on the server in sync with `value` (debounced). */
export function useDraft(key, value, { live = true, ready = true } = {}) {
  const [state, setState] = useState('idle'); // idle | saving | saved | error
  const [ver, setVer] = useState(0);
  const first = useRef(true);
  const last = useRef('');
  const save = async (v = value) => {
    const j = JSON.stringify(v ?? null);
    if (j === last.current) { setVer((x) => x + 1); return; }
    setState('saving');
    try { await call(`/drafts/${key}`, { data: v }); last.current = j; setState('saved'); setVer((x) => x + 1); } catch (e) { setState('error'); throw e; }
  };
  useEffect(() => {
    if (!ready || value === undefined || value === null) return;
    if (first.current) { first.current = false; last.current = JSON.stringify(value); return; }
    if (!live) return;
    const t = setTimeout(() => save(value).catch(() => {}), 600);
    return () => clearTimeout(t);
  }, [JSON.stringify(value), ready, live]);
  return { state, ver, save, reset: () => { first.current = true; last.current = ''; setState('idle'); setVer((x) => x + 1); } };
}

/** store preview in an iframe (desktop / tablet / mobile), keeps the scroll position between refreshes */
export function PreviewFrame({ url, setUrl, ver, extra }) {
  const ref = useRef(null);
  const scroll = useRef(0);
  const [device, setDevice] = useState('desktop');
  const src = `${url}${url.includes('?') ? '&' : '?'}preview=1`;
  useEffect(() => { try { scroll.current = ref.current?.contentWindow?.scrollY || 0; } catch { /* other origin */ } }, [ver]);
  const onLoad = () => { try { if (scroll.current) ref.current.contentWindow.scrollTo(0, scroll.current); } catch { /* ignore */ } };
  return (
    <div className="themeprev">
      <div className="prevbar">
        <input value={url} onChange={(e) => setUrl?.(e.target.value)} aria-label="Preview page" />
        {[['desktop', '🖥', 'Desktop'], ['tablet', '▭', 'Tablet'], ['mobile', '📱', 'Mobile']].map(([d, i, t]) => <button key={d} title={t} className={device === d ? 'on' : ''} onClick={() => setDevice(d)}>{i}</button>)}
        <a className="btn ghost sm" href={src} target="_blank" rel="noreferrer" title="Open preview in a new tab">↗</a>
        {extra}
      </div>
      <iframe ref={ref} key={`${ver}`} src={src} title="Live preview" className={device} onLoad={onLoad} />
    </div>
  );
}

/** Preview · Save draft · Publish · Reset buttons with a status line */
export function PublishBar({ draft, hasDraft, onPublish, onReset, onPreview, busy }) {
  const label = draft.state === 'saving' ? 'Saving draft…' : draft.state === 'error' ? 'Could not save the draft' : hasDraft ? 'Unpublished changes (only you see them in the preview)' : 'Everything is published';
  return (
    <div className="pubbar">
      <span className={`pubstate ${hasDraft ? 'draft' : 'live'} ${draft.state}`}><i />{label}</span>
      <div className="pubbtns">
        <button className="btn" onClick={onPreview} title="Refresh the preview">Preview</button>
        <button className="btn" onClick={() => draft.save().catch(() => {})}>Save draft</button>
        <button className="btn ghost" disabled={!hasDraft || busy} onClick={onReset} title="Throw away the draft and go back to what is live">Reset</button>
        <button className="btn primary" disabled={!hasDraft || busy} onClick={onPublish}>Publish</button>
      </div>
    </div>
  );
}

/** everything an editor needs: load published + draft, keep the draft in sync, publish / reset */
export function useDraftEditor(key, loadPublished, { publish } = {}) {
  const toast = useToast();
  const [value, setValue] = useState(null);
  const [published, setPublished] = useState(null);
  const [busy, setBusy] = useState(false);
  const [hasDraft, setHasDraft] = useState(false);
  const load = async () => {
    const [pub, d] = await Promise.all([loadPublished(), call(`/drafts/${key}`).catch(() => ({ draft: null }))]);
    setPublished(pub);
    setValue(d.draft ? d.draft.data : pub);
    setHasDraft(!!d.draft);
    draft.reset();
  };
  const draft = useDraft(key, value, { ready: value !== null });
  useEffect(() => { setValue(null); load(); }, [key]);
  useEffect(() => { if (draft.state === 'saved') setHasDraft(JSON.stringify(value) !== JSON.stringify(published)); }, [draft.state, draft.ver]);
  const doPublish = async () => {
    setBusy(true);
    try {
      await draft.save(value);
      if (publish) { await publish(value); await call(`/drafts/${key}/discard`, {}); } else await call(`/drafts/${key}/publish`, {});
      toast('Published – your store is updated'); setPublished(value); setHasDraft(false); draft.reset();
    } catch (e) { toast(e.message, true); }
    setBusy(false);
  };
  const doReset = async () => {
    if (!confirm('Throw away the unpublished changes?')) return;
    await call(`/drafts/${key}/discard`, {}); toast('Back to the published version'); await load();
  };
  return { value, setValue, published, draft, hasDraft, busy, publish: doPublish, reset: doReset, reload: load };
}

/** editor on the left, live store preview on the right (toggle). Changes go to a draft that only admins see;
 *  the editor's own Save button publishes (and clears the draft). */
export function WithPreview({ on, draftKey, payload, url, children }) {
  const [ver, setVer] = useState(0);
  const [u, setU] = useState(url);
  const last = useRef('');
  useEffect(() => setU(url), [url]);
  useEffect(() => {
    if (!on || !draftKey) return;
    const j = JSON.stringify(payload);
    if (j === last.current) return;
    const t = setTimeout(async () => { try { await call(`/drafts/${draftKey}`, { data: payload }); last.current = j; setVer((x) => x + 1); } catch { /* ignore */ } }, last.current ? 600 : 0);
    return () => clearTimeout(t);
  }, [on, draftKey, JSON.stringify(payload)]);
  if (!on) return children;
  return <div className="edwrap"><div className="edleft">{children}</div>{draftKey ? <PreviewFrame url={u} setUrl={setU} ver={ver} /> : <div className="themeprev"><p className="empty">Save once to see the live preview.</p></div>}</div>;
}
export const PreviewToggle = ({ on, set }) => <button type="button" className={`btn${on ? ' primary' : ''}`} onClick={() => { set(!on); try { localStorage.setItem('yd_live_pv', on ? '0' : '1'); } catch { /* ignore */ } }}>{on ? '◧ Hide preview' : '◧ Live preview'}</button>;
export const usePreviewToggle = () => { const [on, set] = useState(() => { try { return localStorage.getItem('yd_live_pv') === '1'; } catch { return false; } }); return [on, set]; };
