// Admin → Inbox: website chat + WhatsApp conversations and contact-form messages in one place.
import React, { useEffect, useRef, useState } from 'react';
import { call, useLoad, Card, Input, Area, Select, Check, Badge, Empty, useToast, date, go, A } from './kit.jsx';

const ST = { bot: ['Assistant', 'b-processing'], open: ['Waiting for team', 'b-pending'], closed: ['Closed', ''] };
export function Inbox() {
  const q0 = new URLSearchParams(location.search);
  const [tab, setTab] = useState(q0.get('tab') || 'chats');
  const [f, setF] = useState({ status: '', channel: '', q: '' });
  const [sel, setSel] = useState(Number(q0.get('c')) || null);
  const [tick, setTick] = useState(0);
  const { data } = useLoad(() => call(`/inbox?${new URLSearchParams(f)}`), [f.status, f.channel, tick]);
  useEffect(() => { const t = setInterval(() => document.visibilityState === 'visible' && setTick((x) => x + 1), 8000); return () => clearInterval(t); }, []);
  return (
    <>
      <div className="pagehead"><h1>Inbox</h1><span className="muted">{data ? `${data.counts.open || 0} waiting for the team` : ''}</span></div>
      <div className="tabs">{[['chats', 'Chats'], ['contact', 'Contact form'], ['settings', 'Chat & AI settings']].map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}</div>
      {tab === 'chats' ? (
        <div className="inbox">
          <Card pad={false}>
            <div className="bar"><input placeholder="Search name, e-mail, phone, text" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && setTick(tick + 1)} />
              <select value={f.status} onChange={(e) => setF({ ...f, status: e.target.value })}><option value="">All</option><option value="open">Waiting for team</option><option value="bot">Assistant</option><option value="closed">Closed</option></select>
              <select value={f.channel} onChange={(e) => setF({ ...f, channel: e.target.value })}><option value="">Web + WhatsApp</option><option value="web">Website</option><option value="whatsapp">WhatsApp</option></select></div>
            <ul className="convlist">{data?.rows.map((c) => (
              <li key={c.id} className={`${sel === c.id ? 'on' : ''} ${c.unread ? 'unread' : ''}`} onClick={() => setSel(c.id)}>
                <span className={`chan ${c.channel}`}>{c.channel === 'whatsapp' ? 'WA' : 'Web'}</span>
                <div><b>{c.name || c.email || c.phone || `Visitor #${c.id}`}</b><small>{c.last_text}</small></div>
                <div className="r"><small>{date(c.last_at).slice(5)}</small>{c.unread ? <em>{c.unread}</em> : <Badge s={ST[c.status]?.[1] || ''} label={ST[c.status]?.[0]} />}</div>
              </li>))}</ul>
            {data && !data.rows.length ? <Empty>No chats yet. The chat bubble is on every page of your store.</Empty> : null}
          </Card>
          {sel ? <Conversation id={sel} key={sel} onChange={() => setTick(tick + 1)} /> : <Card><Empty>Pick a chat on the left.</Empty></Card>}
        </div>
      ) : null}
      {tab === 'contact' ? <Contact /> : null}
      {tab === 'settings' ? <ChatSettings ai={data?.ai} /> : null}
    </>
  );
}

function Conversation({ id, onChange }) {
  const toast = useToast();
  const [d, setD] = useState(null);
  const [text, setText] = useState('');
  const box = useRef(null);
  const load = async () => { try { setD(await call(`/inbox/${id}`)); } catch (e) { toast(e.message, true); } };
  useEffect(() => { load(); const t = setInterval(() => document.visibilityState === 'visible' && load(), 5000); return () => clearInterval(t); }, [id]);
  useEffect(() => { box.current?.scrollTo({ top: 1e6 }); }, [d?.messages.length]);
  if (!d) return <Card><Empty>Loading…</Empty></Card>;
  const c = d.conv;
  const act = async (action, extra = {}) => { try { await call(`/inbox/${id}`, { action, ...extra }); await load(); onChange(); } catch (e) { toast(e.message, true); } };
  const reply = async (e) => { e.preventDefault(); if (!text.trim()) return; await act('reply', { text }); setText(''); };
  return (
    <Card title={c.name || c.email || c.phone || `Visitor #${c.id}`} actions={<div className="row">
      <Badge s={ST[c.status]?.[1] || ''} label={ST[c.status]?.[0]} />
      {c.status !== 'bot' ? <button className="btn sm" onClick={() => act('bot')}>Let the assistant answer</button> : <button className="btn sm" onClick={() => act('open')}>I'll take over</button>}
      {c.status !== 'closed' ? <button className="btn sm ghost" onClick={() => act('close')}>Close</button> : null}
    </div>}>
      <p className="muted small">{c.channel === 'whatsapp' ? 'WhatsApp' : 'Website chat'}{c.email ? <> · <a href={`mailto:${c.email}`}>{c.email}</a></> : ''}{c.phone ? <> · <a href={`tel:${String(c.phone).replace(/[^+\d]/g, '')}`}>{c.phone}</a> · <a href={`https://wa.me/${String(c.phone).replace(/\D/g, '')}`} target="_blank" rel="noreferrer">WhatsApp</a></> : ''}{!c.email && !c.phone && c.channel !== 'whatsapp' ? ' · no contact details yet (guest)' : ''}{c.customer_id ? <> · <A to={`/customers/${c.customer_id}`}>customer profile</A></> : ''}</p>
      {d.orders.length ? <div className="convorders">{d.orders.map((o) => <A key={o.id} to={`/orders/${o.id}`}><b>{o.number}</b> <Badge s={o.status} /> {o.currency} {Number(o.total).toFixed(2)}</A>)}</div> : null}
      <div className="thread" ref={box}>{d.messages.map((m) => (
        <div key={m.id} className={`tmsg ${m.sender}`}><small>{m.sender === 'customer' ? 'Customer' : m.sender === 'bot' ? 'Assistant' : m.sender === 'agent' ? (m.meta?.by || 'Team') : 'System'} · {date(m.created_at).slice(5)}</small><p>{m.body}</p>
          {m.meta?.products?.length ? <div className="tprods">{m.meta.products.map((p) => <a key={p.url} href={p.url} target="_blank" rel="noreferrer">{p.title} – {p.price}</a>)}</div> : null}</div>))}</div>
      <form className="replybox" onSubmit={reply}><textarea rows={2} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) reply(e); }} placeholder={c.channel === 'whatsapp' ? 'Reply on WhatsApp (works within 24 h of their last message)…' : 'Reply to the customer…'} /><button className="btn primary">Send</button></form>
    </Card>
  );
}

function Contact() {
  const { data } = useLoad(() => call('/inbox/contact'), []);
  if (!data) return <Empty>Loading…</Empty>;
  return (
    <Card pad={false}>
      <table className="tbl"><thead><tr><th>When</th><th>From</th><th>Subject</th><th>Message</th></tr></thead>
        <tbody>{data.rows.map((m) => <tr key={m.id}><td>{date(m.created_at)}</td><td><b>{m.name}</b><br /><a href={`mailto:${m.email}?subject=${encodeURIComponent('Re: ' + (m.subject || 'Your message'))}`}>{m.email}</a>{m.phone ? <><br />{m.phone}</> : null}</td><td>{m.subject}</td><td style={{ whiteSpace: 'pre-wrap' }}>{m.body}</td></tr>)}</tbody></table>
      {!data.rows.length ? <Empty>No messages yet.</Empty> : null}
    </Card>
  );
}

function ChatSettings({ ai }) {
  const toast = useToast();
  const st = useLoad(() => call('/settings'), []);
  const [s, setS] = useState(null);
  const [test, setTest] = useState('');
  useEffect(() => { if (st.data) setS(st.data.settings); }, [st.data]);
  if (!s) return <Empty>Loading…</Empty>;
  const env = st.data.env || [];
  const up = (k) => (v) => setS({ ...s, [k]: typeof v === 'boolean' ? (v ? '1' : '0') : v });
  const save = async () => { try { await call('/settings', { settings: s }); toast('Saved'); st.reload(); } catch (e) { toast(e.message, true); } };
  const tryAi = async () => { try { await call('/settings', { settings: s }); const r = await call('/inbox-test-ai', { text: 'Say hello to a customer of an Indian grocery store.' }); setTest(r.reply); } catch (e) { setTest(''); toast(e.message, true); } };
  return (
    <div className="cols">
      <div>
        <Card title="Chat on the store">
          <Check label="Show the chat bubble on every page" value={s.chat_enabled === '1'} onChange={up('chat_enabled')} />
          <Check label="Let the store assistant answer first" value={s.chat_bot === '1'} onChange={up('chat_bot')} help="Customers can always type “talk to a person”. Then you get an alert and the chat waits for you." />
          <Check label="Assistant also answers WhatsApp messages" value={s.chat_wa_bot === '1'} onChange={up('chat_wa_bot')} help="Needs the WhatsApp webhook (Notifications → Providers)." />
          <Input label="Greeting" value={s.chat_greeting} onChange={up('chat_greeting')} />
        </Card>
        <Card title="Frequently asked questions (the assistant uses these)">
          <Area rows={14} value={s.chat_faq} onChange={up('chat_faq')} className="code" help="Write Q: question on one line, A: answer on the next, and leave an empty line between questions." />
        </Card>
      </div>
      <div>
        <Card title="AI (optional – smarter answers)" actions={<Badge s={ai ? 'active' : 'draft'} label={ai ? 'On' : 'Rules only'} />}>
          <p className="muted small">Without an AI key the assistant still answers with simple rules: FAQ, product search with prices, order status, shipping, returns. With a key it understands any question – but it only uses your real store data (products, prices, stock, shipping, the customer's own orders, FAQ).</p>
          <Check label="Use AI when a key is set" value={s.ai_enabled === '1'} onChange={up('ai_enabled')} />
          <Select label="Provider" value={s.ai_provider} onChange={up('ai_provider')} help={env.includes('ai_provider') ? '✔ set in environment (AI_PROVIDER)' : 'env: AI_PROVIDER'} options={[['', 'Detect from the key'], ['anthropic', 'Anthropic (Claude)'], ['openai', 'OpenAI'], ['gemini', 'Google Gemini']]} />
          <Input label="API key" type="password" autoComplete="off" disabled={env.includes('ai_key')} value={env.includes('ai_key') ? '••••••••' : s.ai_key} onChange={up('ai_key')} help={env.includes('ai_key') ? '✔ set in environment (AI_API_KEY)' : 'Best: put it in Hostinger → Environment variables as AI_API_KEY'} />
          <Input label="Model (optional)" value={s.ai_model} onChange={up('ai_model')} placeholder="leave empty for a fast, low-cost default" help="env: AI_MODEL" />
          <button className="btn" onClick={tryAi}>Save & test AI</button>{test ? <p className="small"><b>AI says:</b> {test}</p> : null}
        </Card>
      </div>
      <div className="savebar static" style={{ gridColumn: '1/-1' }}><span /><button className="btn primary" onClick={save}>Save chat settings</button></div>
    </div>
  );
}
