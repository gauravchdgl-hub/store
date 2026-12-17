// Admin → E-mail templates: every e-mail the store sends, in the store's own e-mail design.
// Edit · live preview (the real e-mail, with a real order) · on/off · send a test.
import React, { useEffect, useRef, useState } from 'react';
import { call, useLoad, Card, Input, Area, Select, Check, Badge, Empty, useToast, ImageField } from './kit.jsx';

const ORDER_EVENTS = ['order_placed', 'admin_new_order', 'payment_received', 'payment_failed', 'invoice', 'order_processing', 'order_packed', 'order_shipped', 'tracking_update', 'order_out_for_delivery', 'order_delivered', 'order_cancelled', 'order_refunded', 'return_requested', 'return_update'];
const LIST = ['account_registered', 'otp', 'password_reset', 'order_placed', 'payment_received', 'invoice', 'order_processing', 'order_packed', 'order_shipped', 'tracking_update', 'order_out_for_delivery', 'order_delivered', 'order_cancelled', 'order_refunded', 'support_reply', 'admin_new_order', 'payment_failed', 'return_requested', 'return_update', 'contact_message'];
const LINKS = [['{{order_url}}', 'Order page'], ['{{tracking_url}}', 'Tracking'], ['{{invoice_url}}', 'Invoice'], ['{{store_url}}', 'Store home'], ['{{account_url}}', 'My Account'], ['{{reset_url}}', 'Sign-in link'], ['{{admin_order_url}}', 'Order in admin']];

export function EmailTemplates() {
  const { data, reload } = useLoad(() => call('/notify'), []);
  const [edit, setEdit] = useState(() => new URLSearchParams(location.search).get('e') || '');
  const [tab, setTab] = useState('list');
  if (!data) return <Empty>Loading…</Empty>;
  const tpl = (ev) => data.templates.find((t) => t.event === ev && t.channel === 'email');
  if (edit && tpl(edit)) return <EmailEditor key={edit} t={tpl(edit)} data={data} back={() => { setEdit(''); reload(); history.replaceState(null, '', '/admin/emails'); }} />;
  const toggle = async (t) => { await call('/notify/template', { ...t, active: !t.active }); reload(); };
  return (
    <>
      <div className="pagehead"><h1>E-mail templates</h1><span className="muted">From: {data.providers.email.from || 'set SMTP first'} · {data.providers.email.ready ? <Badge s="active" label="SMTP connected" /> : <Badge s="draft" label="SMTP not set up" />}</span></div>
      <div className="tabs">{[['list', 'Templates'], ['design', 'Header, footer & contact']].map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}</div>
      {tab === 'design' ? <DesignSettings /> : (
        <div className="etgrid">{LIST.filter((e) => tpl(e)).map((ev) => { const t = tpl(ev); return (
          <div key={ev} className={`etcard${t.active ? '' : ' off'}`}>
            <div className="etcard-h"><img src={`/t/email/${t.design?.icon || 'yd-ic-bag.png'}`} alt="" /><div><b>{data.events[ev].label}</b><small>{data.events[ev].admin ? 'to you (admin)' : 'to the customer'}</small></div><label className="switch" title={t.active ? 'On' : 'Off'}><input type="checkbox" checked={!!t.active} onChange={() => toggle(t)} /><i /></label></div>
            <p className="etsub">{t.subject}</p>
            <div className="row"><button className="btn sm primary" onClick={() => setEdit(ev)}>Edit & preview</button><button className="btn sm" onClick={() => setEdit(ev)}>Send test</button></div>
          </div>); })}</div>
      )}
    </>
  );
}

function EmailEditor({ t, data, back }) {
  const toast = useToast();
  const [f, setF] = useState({ ...t, design: { ...(t.design || {}) } });
  const [pv, setPv] = useState(null);
  const [orderId, setOrderId] = useState('');
  const [width, setWidth] = useState(700);
  const [test, setTest] = useState('');
  const orders = useLoad(() => call('/orders'), []);
  const area = useRef(null);
  const d = f.design;
  const setD = (k, v) => setF({ ...f, design: { ...d, [k]: v } });
  const dirty = JSON.stringify(f) !== JSON.stringify({ ...t, design: { ...(t.design || {}) } });
  const isOrder = ORDER_EVENTS.includes(t.event);
  useEffect(() => { const h = setTimeout(() => call('/notify/preview', { ...f, orderId }).then(setPv).catch(() => {}), 250); return () => clearTimeout(h); }, [JSON.stringify(f), orderId]);
  const insert = (v) => {
    const el = area.current?.querySelector('textarea'); const tag = `{{${v}}}`;
    if (!el) return setF({ ...f, body: f.body + tag });
    const s = el.selectionStart, e = el.selectionEnd;
    setF({ ...f, body: f.body.slice(0, s) + tag + f.body.slice(e) });
  };
  const save = async () => { try { await call('/notify/template', f); toast('Saved'); back(); } catch (e) { toast(e.message, true); } };
  const reset = async () => { if (!confirm('Go back to the original text and design?')) return; await call('/notify/reset', { event: t.event, channel: 'email' }); toast('Restored'); back(); };
  const sendTest = async () => { try { if (dirty) await call('/notify/template', f); const r = await call('/notify/test', { event: t.event, channel: 'email', email: test, orderId }); toast(`Test sent to ${r.to}`); } catch (e) { toast(e.message, true); } };
  const blocks = d.blocks || [];
  return (
    <>
      <div className="pagehead"><button className="back btn ghost" onClick={back}>←</button><h1>{data.events[t.event].label}</h1>
        <Check label="Enabled" value={f.active} onChange={(v) => setF({ ...f, active: v })} />
        <button className="btn ghost" onClick={reset}>Reset</button><button className="btn primary" disabled={!dirty} onClick={save}>Save</button></div>
      <div className="editor2">
        <div className="ed-left">
          <Card title="Text">
            <Input label="Subject" value={f.subject} onChange={(v) => setF({ ...f, subject: v })} />
            <div className="row"><Input label="Heading" value={d.heading} onChange={(v) => setD('heading', v)} /><Input label="Orange ribbon (optional)" value={d.ribbon} onChange={(v) => setD('ribbon', v)} /></div>
            <div ref={area}><Area label="Message (under “Hi first name,” – HTML allowed)" rows={5} value={f.body} onChange={(v) => setF({ ...f, body: v })} /></div>
            <div className="vars"><span className="muted small">Insert:</span>{data.variables.map((v) => <button key={v} type="button" className="chip" onClick={() => insert(v)}>{v}</button>)}</div>
          </Card>
          <Card title="Button">
            <div className="row"><Input label="Button text (empty = no button)" value={d.button_label} onChange={(v) => setD('button_label', v)} />
              <Select label="Button opens" value={LINKS.some(([k]) => k === d.button_url) ? d.button_url : ''} onChange={(v) => setD('button_url', v)} options={[['', 'Custom link…'], ...LINKS]} /></div>
            {!LINKS.some(([k]) => k === d.button_url) ? <Input label="Custom link" value={d.button_url} onChange={(v) => setD('button_url', v)} placeholder="https://…" /> : null}
          </Card>
          <Card title="Icon">
            <div className="iconpick">{data.icons.map((i) => <button type="button" key={i} className={d.icon === i ? 'on' : ''} onClick={() => setD('icon', i)} title={i}><img src={`/t/email/${i}`} alt="" /></button>)}</div>
          </Card>
          <Card title="Blocks in this e-mail">
            {Object.entries(data.blocks).map(([k, l]) => <Check key={k} label={l} value={blocks.includes(k)} onChange={(on) => setD('blocks', on ? [...blocks.filter((x) => x !== k), k].sort((a, b) => Object.keys(data.blocks).indexOf(a) - Object.keys(data.blocks).indexOf(b)) : blocks.filter((x) => x !== k))} />)}
            <p className="muted small">Order blocks are filled automatically with the customer's order: products with pictures, addresses, payment, shipping and totals.</p>
          </Card>
          <Card title="Send a test">
            <div className="row"><Input label="To e-mail" value={test} onChange={setTest} placeholder="you@example.com (empty = your admin e-mail)" /><button className="btn" onClick={sendTest}>Send test e-mail</button></div>
          </Card>
        </div>
        <div className="ed-right">
          <div className="pvhead"><b>Preview – exactly the e-mail that is sent</b>
            <span className="row">{isOrder ? <select value={orderId} onChange={(e) => setOrderId(e.target.value)}><option value="">Latest order</option>{orders.data?.rows.map((o) => <option key={o.id} value={o.id}>{o.number} – {o.name}</option>)}</select> : null}
              <button className={`btn sm${width === 700 ? ' primary' : ''}`} onClick={() => setWidth(700)}>🖥</button><button className={`btn sm${width === 390 ? ' primary' : ''}`} onClick={() => setWidth(390)}>📱</button></span></div>
          <div className="mailpv"><div className="mailsubj"><small>Subject</small><b>{pv?.subject}</b>{pv?.sample ? <small> · sample data (no orders yet)</small> : null}</div><div className="mailframe"><iframe title="E-mail preview" srcDoc={pv?.html || ''} sandbox="allow-popups" style={{ width }} /></div></div>
        </div>
      </div>
    </>
  );
}

function DesignSettings() {
  const toast = useToast();
  const st = useLoad(() => call('/settings'), []);
  const [s, setS] = useState(null);
  useEffect(() => { if (st.data) setS(st.data.settings); }, [st.data]);
  if (!s) return <Empty>Loading…</Empty>;
  const up = (k) => (v) => setS({ ...s, [k]: v });
  const save = async () => { try { await call('/settings', { settings: s }); toast('Saved – every e-mail uses this now'); } catch (e) { toast(e.message, true); } };
  return (
    <div className="cols">
      <Card title="Header & logo">
        <ImageField label="Header picture (top of every e-mail, 1280×… px)" value={s.email_header} onChange={up('email_header')} />
        <ImageField label="Logo in the footer" value={s.email_logo} onChange={up('email_logo')} />
        <ImageField label="“Secure payments” picture (optional)" value={s.email_payments_image} onChange={up('email_payments_image')} />
      </Card>
      <Card title="Contact block (“Need Help?”)">
        <Input label="Support e-mail" value={s.email_support} onChange={up('email_support')} placeholder="support@desistoreeurope.store" />
        <Input label="Location" value={s.email_location} onChange={up('email_location')} />
        <Input label="Service areas" value={s.email_areas} onChange={up('email_areas')} />
        <Input label="WhatsApp number (digits with country code)" value={s.whatsapp} onChange={up('whatsapp')} />
        <Input label="Admin alerts / new-order e-mails go to" value={s.notify_email} onChange={up('notify_email')} />
      </Card>
      <Card title="Social icons in the footer">
        {['facebook', 'instagram', 'youtube', 'pinterest'].map((k) => <Input key={k} label={k[0].toUpperCase() + k.slice(1)} value={s[`social_${k}`]} onChange={up(`social_${k}`)} placeholder="https://… (empty = link to the store)" />)}
      </Card>
      <Card title="Sender">
        <p className="small">E-mails are sent from <b>{s.smtp_from || s.smtp_user || 'support@desistoreeurope.store'}</b> through your SMTP server. Put the password in Hostinger → Environment variables as <code>SMTP_PASS</code> (with <code>SMTP_HOST=smtp.hostinger.com</code>, <code>SMTP_PORT=465</code>, <code>SMTP_USER</code> and <code>SMTP_FROM=support@desistoreeurope.store</code>).</p>
      </Card>
      <div className="savebar static" style={{ gridColumn: '1/-1' }}><span /><button className="btn primary" onClick={save}>Save</button></div>
    </div>
  );
}
