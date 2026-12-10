// Admin → Notifications: which message goes out on which channel, editable templates with live preview,
// provider set-up (SMTP, WhatsApp Cloud API, SMS) and a log of everything sent.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { call, useLoad, Card, Input, Area, Select, Check, Badge, Empty, useToast, date } from './kit.jsx';

const CH_ICON = { email: '✉️', whatsapp: '🟢', sms: '💬', admin: '🔔' };

export function Notifications() {
  const tab0 = new URLSearchParams(location.search).get('tab') || 'messages';
  const [tab, setTab] = useState(tab0);
  const { data, reload } = useLoad(() => call('/notify'), []);
  const [edit, setEdit] = useState(null);
  if (!data) return <Empty>Loading…</Empty>;
  const groups = {};
  for (const [k, e] of Object.entries(data.events)) (groups[e.group] ||= []).push(k);
  const tpl = (ev, ch) => data.templates.find((t) => t.event === ev && t.channel === ch);
  const toggle = async (t) => { await call('/notify/template', { ...t, active: !t.active }); reload(); };
  return (
    <>
      <div className="pagehead"><h1>Notifications</h1><span className="muted">E-mail, WhatsApp, SMS and admin alerts for every event</span></div>
      <div className="tabs">{[['messages', 'Messages'], ['providers', 'Providers & keys'], ['log', 'Sent log']].map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => { setTab(k); setEdit(null); }}>{l}</button>)}</div>
      {tab === 'messages' && !edit ? (
        <>
          <ProviderStrip p={data.providers} onSetup={() => setTab('providers')} />
          {Object.entries(groups).map(([g, evs]) => (
            <Card key={g} title={g} pad={false}>
              <table className="tbl ntbl"><thead><tr><th>Event</th>{Object.entries(data.channels).map(([c, l]) => <th key={c} className="c">{CH_ICON[c]} {l}</th>)}</tr></thead>
                <tbody>{evs.map((ev) => <tr key={ev}><td><b>{data.events[ev].label}</b></td>{Object.keys(data.channels).map((c) => { const t = tpl(ev, c); return (
                  <td key={c} className="c"><div className="ncell"><label className="switch"><input type="checkbox" checked={!!t.active} onChange={() => toggle(t)} /><i /></label><button className="btn ghost sm" onClick={() => (c === 'email' ? (location.href = `/admin/emails?e=${ev}`) : setEdit(t))}>Edit</button></div></td>); })}</tr>)}</tbody></table>
            </Card>
          ))}
          <p className="muted small">Order placed → the customer gets every channel switched on above, and you get the admin alert. Phone numbers are taken from the order (with the country code of the shipping country).</p>
        </>
      ) : null}
      {tab === 'messages' && edit ? <TemplateEditor key={`${edit.event}:${edit.channel}`} t={edit} data={data} back={() => { setEdit(null); reload(); }} /> : null}
      {tab === 'providers' ? <Providers data={data} reload={reload} /> : null}
      {tab === 'log' ? <Log rows={data.log} events={data.events} /> : null}
    </>
  );
}

function ProviderStrip({ p, onSetup }) {
  const items = [['email', 'E-mail (SMTP)'], ['whatsapp', 'WhatsApp Cloud API'], ['sms', 'SMS']];
  return <div className="pstrip">{items.map(([k, l]) => <div key={k} className={p[k].ready ? 'ok' : 'no'}><b>{l}</b><span>{p[k].ready ? 'Connected' : 'Not set up'}</span></div>)}<button className="btn" onClick={onSetup}>Set up providers</button></div>;
}

function TemplateEditor({ t, data, back }) {
  const toast = useToast();
  const [f, setF] = useState({ ...t });
  const [pv, setPv] = useState(null);
  const [test, setTest] = useState({ email: '', phone: '' });
  const area = useRef(null);
  const dirty = JSON.stringify(f) !== JSON.stringify(t);
  useEffect(() => {
    const h = setTimeout(() => call('/notify/preview', f).then(setPv).catch(() => {}), 250);
    return () => clearTimeout(h);
  }, [f.subject, f.body]);
  const insert = (v) => {
    const el = area.current?.querySelector('textarea');
    const tag = `{{${v}}}`;
    if (!el) return setF({ ...f, body: f.body + tag });
    const s = el.selectionStart, e = el.selectionEnd;
    setF({ ...f, body: f.body.slice(0, s) + tag + f.body.slice(e) });
    setTimeout(() => { el.focus(); el.selectionStart = el.selectionEnd = s + tag.length; });
  };
  const save = async (publish) => { try { await call('/notify/template', { ...f, active: publish ? true : f.active }); toast('Saved'); back(); } catch (e) { toast(e.message, true); } };
  const reset = async () => { if (!confirm('Go back to the default text?')) return; await call('/notify/reset', { event: t.event, channel: t.channel }); toast('Default text restored'); back(); };
  const sendTest = async () => { try { const r = await call('/notify/test', { event: t.event, channel: t.channel, ...test }); toast(`Test sent to ${r.to}`); } catch (e) { toast(e.message, true); } };
  const ev = data.events[t.event];
  const email = t.channel === 'email';
  return (
    <>
      <div className="pagehead"><button className="back btn ghost" onClick={back}>←</button><h1>{ev.label} <span className="muted">· {data.channels[t.channel]}</span></h1>
        <Check label="Switched on" value={f.active} onChange={(v) => setF({ ...f, active: v })} />
        <button className="btn ghost" onClick={reset}>Reset to default</button><button className="btn primary" disabled={!dirty} onClick={() => save(false)}>Save</button></div>
      <div className="editor2">
        <div className="ed-left">
          <Card>
            {email || t.channel === 'admin' ? <Input label={email ? 'Subject' : 'Title'} value={f.subject} onChange={(v) => setF({ ...f, subject: v })} /> : null}
            <div ref={area}><Area label={email ? 'Message (HTML allowed)' : 'Message'} rows={email ? 12 : 6} value={f.body} onChange={(v) => setF({ ...f, body: v })} className="mono" /></div>
            <div className="vars"><span className="muted small">Insert:</span>{data.variables.map((v) => <button key={v} type="button" className="chip" onClick={() => insert(v)}>{v}</button>)}</div>
            {email ? <p className="muted small">Extras: <code>{'{{button:Label|{{order_url}}}}'}</code> makes a button, <code>{'{{items}}'}</code> the product table, <code>{'{{if:tracking_number}}…{{/if}}'}</code> shows text only when there is a value.</p> : null}
            {t.channel === 'sms' ? <p className="muted small">{(pv?.text || '').length} characters · {Math.max(1, Math.ceil((pv?.text || '').length / 153))} SMS part(s)</p> : null}
          </Card>
          {t.channel === 'whatsapp' ? (
            <Card title="WhatsApp template (Meta)">
              <div className="row"><Input label="Approved template name" value={f.wa_template} onChange={(v) => setF({ ...f, wa_template: v })} placeholder="e.g. order_shipped" /><Input label="Language code" value={f.wa_lang} onChange={(v) => setF({ ...f, wa_lang: v })} placeholder="en" /></div>
              <p className="muted small">WhatsApp only lets businesses start a chat with an <b>approved template</b>. Create the template in Meta Business Manager with the same text, using {'{{1}}'}, {'{{2}}'}… in place of the variables. The variables are filled in this order:</p>
              <ol className="small">{(pv?.params || []).map((p, i) => <li key={i}><code>{`{{${i + 1}}}`}</code> = {p || <i className="muted">empty</i>}</li>)}</ol>
              <p className="muted small">Without a template name the text is sent as a normal message – that only works if the customer wrote to you in the last 24 hours.</p>
            </Card>
          ) : null}
          <Card title="Send a test">
            <div className="row">{email ? <Input label="To e-mail" value={test.email} onChange={(v) => setTest({ ...test, email: v })} placeholder="you@example.com" /> : t.channel !== 'admin' ? <Input label="To phone (with country code)" value={test.phone} onChange={(v) => setTest({ ...test, phone: v })} placeholder="+1 555 123 4567" /> : null}<button className="btn" onClick={sendTest}>Send test</button></div>
            <p className="muted small">Uses the latest order for the example data. Save first to test your changes.</p>
          </Card>
        </div>
        <div className="ed-right">
          <div className="pvhead"><b>Live preview</b><span className="muted small">with your latest order</span></div>
          {email ? (
            <div className="mailpv"><div className="mailsubj"><small>Subject</small><b>{pv?.subject}</b></div><iframe title="preview" srcDoc={pv?.html || ''} sandbox="" /></div>
          ) : (
            <div className={`phonepv ${t.channel}`}><div className="bubble">{pv?.subject && t.channel === 'admin' ? <b>{pv.subject}<br /></b> : null}{pv?.text}</div></div>
          )}
        </div>
      </div>
    </>
  );
}

const PROVIDER_FIELDS = {
  email: { title: 'E-mail (SMTP) – e.g. Hostinger mail support@desistoreeurope.store', fields: [['smtp_host', 'SMTP host', 'smtp.hostinger.com'], ['smtp_port', 'Port', '465'], ['smtp_user', 'User / e-mail', 'support@desistoreeurope.store'], ['smtp_pass', 'Password', '', true], ['smtp_from', 'From address', 'support@desistoreeurope.store'], ['notify_email', 'Admin alerts go to', 'you@example.com']] },
  whatsapp: { title: 'WhatsApp Cloud API (Meta)', fields: [['wa_phone_id', 'Phone number ID', '1234567890'], ['wa_waba_id', 'WhatsApp Business Account ID', ''], ['wa_token', 'Permanent access token', '', true], ['wa_verify_token', 'Webhook verify token (you choose it)', '', true], ['wa_app_secret', 'App secret (checks webhook signatures)', '', true]] },
  sms: { title: 'SMS (order messages – sign-in by phone keeps using Firebase)', fields: [['sms_provider', 'Provider', '', false, [['', 'Choose…'], ['twilio', 'Twilio (worldwide)'], ['vonage', 'Vonage / Nexmo'], ['http', 'Other (my own HTTP API)']]], ['twilio_sid', 'Twilio Account SID', 'AC…'], ['twilio_token', 'Twilio Auth Token', '', true], ['twilio_from', 'Twilio sender (number or Messaging Service SID)', '+1…'], ['vonage_key', 'Vonage API key', ''], ['vonage_secret', 'Vonage API secret', '', true], ['vonage_from', 'Vonage sender name', 'YamunaDesi'], ['sms_http_url', 'HTTP API URL (gets POST {to, message})', 'https://…'], ['sms_http_token', 'HTTP API bearer token', '', true]] },
};
const ENV_NAME = { smtp_host: 'SMTP_HOST', smtp_port: 'SMTP_PORT', smtp_user: 'SMTP_USER', smtp_pass: 'SMTP_PASS', smtp_from: 'SMTP_FROM', wa_token: 'WHATSAPP_TOKEN', wa_phone_id: 'WHATSAPP_PHONE_ID', wa_waba_id: 'WHATSAPP_WABA_ID', wa_verify_token: 'WHATSAPP_VERIFY_TOKEN', wa_app_secret: 'WHATSAPP_APP_SECRET', sms_provider: 'SMS_PROVIDER', twilio_sid: 'TWILIO_ACCOUNT_SID', twilio_token: 'TWILIO_AUTH_TOKEN', twilio_from: 'TWILIO_FROM', vonage_key: 'VONAGE_API_KEY', vonage_secret: 'VONAGE_API_SECRET', vonage_from: 'VONAGE_FROM', sms_http_url: 'SMS_HTTP_URL', sms_http_token: 'SMS_HTTP_TOKEN' };

function Providers({ data, reload }) {
  const toast = useToast();
  const st = useLoad(() => call('/settings'), []);
  const [s, setS] = useState(null);
  useEffect(() => { if (st.data) setS(st.data.settings); }, [st.data]);
  if (!s) return <Empty>Loading…</Empty>;
  const env = st.data.env || [];
  const save = async () => { try { await call('/settings', { settings: s }); toast('Saved'); reload(); st.reload(); } catch (e) { toast(e.message, true); } };
  const hook = `${location.origin}/hooks/whatsapp`;
  return (
    <>
      <Card><p className="small" style={{ margin: 0 }}><b>Safest:</b> put secret keys in <b>Hostinger → your web app → Environment variables</b> (names shown under each field). A key set there always wins, is never stored in the database and never reaches the browser or GitHub. You can also type them here – they are kept on the server only and shown as ••••.</p></Card>
      {Object.entries(PROVIDER_FIELDS).map(([k, g]) => (
        <Card key={k} title={g.title} actions={<Badge s={data.providers[k].ready ? 'active' : 'draft'} label={data.providers[k].ready ? 'Connected' : 'Not set up'} />}>
          <div className="grid2">{g.fields.filter(([key]) => k !== 'sms' || ['sms_provider'].includes(key) || !s.sms_provider || key.startsWith(s.sms_provider === 'http' ? 'sms_http' : s.sms_provider)).map(([key, label, ph, secret, opts]) => {
            const fromEnv = env.includes(key);
            const help = fromEnv ? `✔ set in environment (${ENV_NAME[key]})` : ENV_NAME[key] ? `env: ${ENV_NAME[key]}` : '';
            return opts ? <Select key={key} label={label} help={help} value={s[key]} onChange={(v) => setS({ ...s, [key]: v })} options={opts} />
              : <Input key={key} label={label} help={help} type={secret ? 'password' : 'text'} autoComplete="off" value={fromEnv && secret ? '••••••••' : s[key]} disabled={fromEnv} placeholder={ph} onChange={(v) => setS({ ...s, [key]: v })} />;
          })}</div>
          {k === 'whatsapp' ? <p className="muted small">Webhook for incoming WhatsApp messages (customer chat): <code>{hook}</code> – add it in Meta → WhatsApp → Configuration with your verify token, and subscribe to <b>messages</b>.</p> : null}
          {k === 'email' ? <button className="btn" onClick={async () => { try { await call('/settings', { settings: s }); await call('/settings/test-mail', {}); toast('Test e-mail sent'); } catch (e) { toast(e.message, true); } }}>Save & send test e-mail</button> : null}
        </Card>
      ))}
      <div className="savebar static"><span /><button className="btn primary" onClick={save}>Save providers</button></div>
    </>
  );
}

function Log({ rows, events }) {
  const [f, setF] = useState('');
  const list = useMemo(() => rows.filter((r) => !f || r.status === f || r.channel === f), [rows, f]);
  return (
    <Card pad={false}>
      <div className="bar"><select value={f} onChange={(e) => setF(e.target.value)}><option value="">Everything</option><option value="failed">Failed only</option><option value="email">E-mail</option><option value="whatsapp">WhatsApp</option><option value="sms">SMS</option><option value="admin">Admin</option></select></div>
      <table className="tbl"><thead><tr><th>When</th><th>Message</th><th>Channel</th><th>To</th><th>Result</th></tr></thead>
        <tbody>{list.map((r) => <tr key={r.id}><td>{date(r.created_at)}</td><td>{events[r.event]?.label || r.event}{r.order_id ? <> · <a href={`/admin/orders/${r.order_id}`}>order</a></> : null}</td><td>{CH_ICON[r.channel]} {r.channel}</td><td><small>{r.recipient}</small></td><td>{r.status === 'sent' ? <Badge s="active" label="Sent" /> : <><Badge s="failed" label="Failed" /><br /><small className="red">{r.error}</small></>}</td></tr>)}</tbody></table>
      {!list.length ? <Empty>Nothing sent yet.</Empty> : null}
    </Card>
  );
}
