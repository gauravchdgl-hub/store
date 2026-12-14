// Chat bubble: store assistant (AI on real store data) + hand-over to a person. Loads only in the browser.
import React, { useEffect, useRef, useState } from 'react';
import { Icon, api, useApp } from './ui.jsx';

const QUICK = [['Track my order', 'Where is my order?'], ['Shipping', 'How much is shipping to my country and how long does it take?'], ['Returns', 'How do returns work?'], ['Talk to a person', null]];
const img = (u, w = 120) => (!u ? '' : /cdn\.shopify\.com/.test(u) ? `${u}${u.includes('?') ? '&' : '?'}width=${w}` : u.startsWith('/files/') ? `${u}?w=${w}` : u);

export default function ChatWidget() {
  const { layout, navigate } = useApp();
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([]);
  const [status, setStatus] = useState('bot');
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [unread, setUnread] = useState(0);
  const [hasContact, setHasContact] = useState(false);
  const me = layout.customer || null;
  const [ask, setAsk] = useState(null); // contact form before "talk to a person" (guests only)
  const list = useRef(null);
  const last = msgs.length ? msgs[msgs.length - 1].id : 0;
  useEffect(() => { setReady(true); try { if (sessionStorage.getItem('yd_chat_open') === '1') setOpen(true); } catch { /* */ } }, []);
  const merge = (rows) => setMsgs((old) => { const ids = new Set(old.map((m) => m.id)); return [...old, ...rows.filter((m) => !ids.has(m.id))]; });
  const load = async (after = 0) => { const r = await api(`/chat?after=${after}`); if (r.off) return; if (r.messages?.length) { merge(r.messages); if (!open) setUnread((u) => u + r.messages.filter((m) => m.sender !== 'customer').length); } if (r.conv) { setStatus(r.conv.status); setHasContact(!!r.conv.hasContact); } };
  useEffect(() => { if (open) { load(0); setUnread(0); } try { sessionStorage.setItem('yd_chat_open', open ? '1' : '0'); } catch { /* */ } }, [open]);
  // new replies from the team: check every few seconds while open, slowly when closed
  useEffect(() => { if (!ready || !layout.chat) return; const t = setInterval(() => { if (document.visibilityState === 'visible' && (open || msgs.length)) load(last); }, open ? 4000 : 30000); return () => clearInterval(t); }, [ready, open, last, msgs.length]);
  useEffect(() => { list.current?.scrollTo({ top: 1e6, behavior: 'smooth' }); }, [msgs.length, busy, open]);
  if (!ready || !layout.chat) return null;
  const send = async (t) => {
    const v = String(t ?? text).trim();
    if (!v || busy) return;
    setText(''); setBusy(true);
    merge([{ id: `tmp${Date.now()}`, sender: 'customer', body: v, tmp: true }]);
    const r = await api('/chat/send', { text: v, after: typeof last === 'number' ? last : 0 });
    setMsgs((old) => old.filter((m) => !m.tmp));
    if (r.messages) merge(r.messages); else merge([{ id: `err${Date.now()}`, sender: 'system', body: r.error || 'Message not sent – please try again.' }]);
    if (r.status) setStatus(r.status);
    setBusy(false);
  };
  const human = async (det) => {
    if (!det && !hasContact && !(me && (me.email || me.phone))) { setAsk({ name: me ? [me.first_name, me.last_name].filter(Boolean).join(' ') : '', phone: me?.phone || '', email: me?.email || '' }); return; }
    setAsk(null); setBusy(true);
    const r = await api('/chat/human', { after: typeof last === 'number' ? last : 0, ...(det || {}) });
    if (r.messages) merge(r.messages); setStatus('open'); setHasContact(true); setBusy(false);
  };
  const first = me?.first_name || (me?.name && me.name !== 'there' ? me.name : '');
  const okAsk = ask && ask.name.trim() && (/^\S+@\S+\.\S+$/.test(ask.email) || ask.phone.replace(/\D/g, '').length >= 6);
  const go = (e, url) => { e.preventDefault(); navigate(url); if (innerWidth < 640) setOpen(false); };
  return (
    <div className={`yd-chat${open ? ' is-open' : ''}`}>
      {open ? (
        <section className="yd-chat-panel" role="dialog" aria-label="Chat with us">
          <header><span className="yd-chat-av"><Icon name="chat" size={20} /></span><div><b>{layout.store.name}</b><small>{status === 'open' ? 'Our team will reply here' : 'Store assistant · replies instantly'}</small></div><button type="button" onClick={() => setOpen(false)} aria-label="Close chat"><Icon name="close" size={20} /></button></header>
          <div className="yd-chat-list" ref={list}>
            <div className="yd-chat-msg is-bot"><p>{first ? `Hi ${first}! ` : ''}{layout.chat.greeting}</p></div>
            {msgs.map((m) => (
              <div key={m.id} className={`yd-chat-msg is-${m.sender}`}>
                {m.sender === 'agent' ? <small className="yd-chat-who">Team</small> : null}
                <p>{m.body}</p>
                {m.meta?.products?.length ? <div className="yd-chat-cards">{m.meta.products.map((p) => <a key={p.url} href={p.url} onClick={(e) => go(e, p.url)}>{p.image ? <img src={img(p.image)} alt="" loading="lazy" /> : null}<span><b>{p.title}</b><em>{p.price}{p.available ? '' : ' · out of stock'}</em></span></a>)}</div> : null}
              </div>
            ))}
            {ask ? (
              <form className="yd-chat-ask" onSubmit={(e) => { e.preventDefault(); if (okAsk) human(ask); }}>
                <p><b>So our team can get back to you</b><small>Leave your name and an e-mail or phone (WhatsApp) number.</small></p>
                <label><span>Your name</span><input value={ask.name} onChange={(e) => setAsk({ ...ask, name: e.target.value })} autoComplete="name" required /></label>
                <label><span>Phone / WhatsApp</span><input type="tel" value={ask.phone} onChange={(e) => setAsk({ ...ask, phone: e.target.value })} autoComplete="tel" placeholder="+1 555 123 4567" /></label>
                <label><span>E-mail</span><input type="email" value={ask.email} onChange={(e) => setAsk({ ...ask, email: e.target.value })} autoComplete="email" placeholder="you@example.com" /></label>
                <div className="yd-chat-ask-btns"><button type="button" className="is-ghost" onClick={() => setAsk(null)}>Cancel</button><button type="submit" disabled={!okAsk || busy}>Connect me</button></div>
              </form>
            ) : null}
            {busy ? <div className="yd-chat-msg is-bot is-typing"><p><i /><i /><i /></p></div> : null}
          </div>
          {ask ? null : msgs.length < 2 ? <div className="yd-chat-quick">{QUICK.filter(([, q]) => q || status !== 'open').map(([l, q]) => <button type="button" key={l} onClick={() => (q ? send(q) : human())}>{l}</button>)}</div> : status === 'bot' ? <div className="yd-chat-quick"><button type="button" onClick={() => human()}>Talk to a person</button></div> : null}
          <form className="yd-chat-form" onSubmit={(e) => { e.preventDefault(); send(); }}>
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type your message…" aria-label="Message" maxLength={1500} />
            <button type="submit" disabled={!text.trim() || busy} aria-label="Send"><Icon name="send" size={18} /></button>
          </form>
        </section>
      ) : null}
      <button type="button" className="yd-chat-btn" onClick={() => setOpen(!open)} aria-label={open ? 'Close chat' : 'Chat with us'}>
        <Icon name={open ? 'close' : 'chat'} size={26} />{unread && !open ? <em>{unread}</em> : null}
      </button>
    </div>
  );
}
