// My Account: reviews, payments, message settings & security, help centre (same ya-* design as the rest).
import React, { useState } from 'react';
import { Icon, api } from './ui.jsx';

const fmtDate = (d) => { const t = new Date(String(d || '').replace(' ', 'T') + 'Z'); return isNaN(t) ? String(d || '').slice(0, 10) : t.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); };
const thumb = (src, w = 120) => (src ? (/cdn\.shopify/.test(src) ? `${src}${src.includes('?') ? '&' : '?'}width=${w}` : src.startsWith('/files/') ? `${src}?w=${w}` : src) : '');
const Stars = ({ n, set }) => <span className="yam-stars" role={set ? 'radiogroup' : undefined}>{[1, 2, 3, 4, 5].map((i) => set ? <button key={i} type="button" aria-label={`${i} stars`} className={i <= n ? 'on' : ''} onClick={() => set(i)}>★</button> : <i key={i} className={i <= n ? 'on' : ''}>★</i>)}</span>;
const Head = ({ t, p }) => <div className="ya-phead"><div><h1>{t}</h1><p>{p}</p></div></div>;

export function ReviewsPane({ page }) {
  const r = page.reviews || { todo: [], mine: [] };
  const [open, setOpen] = useState(null);
  const [f, setF] = useState({ rating: 5, title: '', body: '' });
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const send = async (e) => {
    e.preventDefault(); setBusy(true); setMsg('');
    const x = await api('/account/review', { product_id: open, ...f });
    setBusy(false);
    if (x.error) return setMsg(x.error);
    location.hash = 'reviews'; location.reload();
  };
  return (
    <section className="ya-pane">
      <Head t="My Reviews" p="Tell other shoppers what you think about products you received." />
      {r.todo.length ? <div className="ya-card"><h2 className="yam-h2"><Icon name="star" size={20} /> Waiting for your review</h2>
        <ul className="yam-list">{r.todo.map((p) => <li key={p.product_id}>
          <span className="yam-img">{p.image ? <img src={thumb(p.image)} alt="" loading="lazy" /> : null}</span>
          <div className="yam-grow"><b>{p.title}</b><small>Order {p.number} · {fmtDate(p.created_at)}</small>
            {open === p.product_id ? <form className="yam-form" onSubmit={send}>
              <Stars n={f.rating} set={(n) => setF({ ...f, rating: n })} />
              <label className="ya-fld"><span>Headline (optional)</span><span className="ya-inp"><input value={f.title} maxLength={150} onChange={(e) => setF({ ...f, title: e.target.value })} /></span></label>
              <label className="ya-fld"><span>Your review <i>*</i></span><span className="ya-inp"><textarea rows={3} value={f.body} required minLength={5} onChange={(e) => setF({ ...f, body: e.target.value })} /></span></label>
              {msg ? <p className="ya-err">{msg}</p> : null}
              <div className="yam-btns"><button className="ya-btn ya-btn-orange" disabled={busy}>{busy ? 'Sending…' : 'Submit review'}</button><button type="button" className="ya-btn ya-btn-line" onClick={() => setOpen(null)}>Cancel</button></div>
            </form> : null}
          </div>
          {open !== p.product_id ? <button type="button" className="ya-btn ya-btn-line" onClick={() => { setOpen(p.product_id); setF({ rating: 5, title: '', body: '' }); }}>Write a review</button> : null}
        </li>)}</ul></div> : null}
      <div className="ya-card"><h2 className="yam-h2"><Icon name="doc" size={20} /> Your reviews</h2>
        {r.mine.length ? <ul className="yam-list">{r.mine.map((x) => <li key={x.id}>
          <span className="yam-img">{x.image ? <img src={thumb(x.image)} alt="" loading="lazy" /> : null}</span>
          <div className="yam-grow">{x.handle ? <a href={`/products/${x.handle}`}><b>{x.title}</b></a> : <b>{x.title}</b>}<Stars n={x.rating} />{x.headline ? <b className="yam-hl">{x.headline}</b> : null}<p>{x.body}</p><small>{fmtDate(x.created_at)}</small></div>
          <span className={`ya-dot ${x.status === 'approved' ? 'is-ok' : x.status === 'rejected' ? 'is-cancel' : 'is-proc'}`}>{x.statusLabel}</span>
        </li>)}</ul> : <div className="yd-dash-empty"><Icon name="star" size={34} /><p>{r.todo.length ? 'You have not written a review yet.' : 'Once an order is delivered you can review its products here.'}</p></div>}
      </div>
    </section>
  );
}

export function PaymentsPane({ page }) {
  const list = page.payments || [];
  return (
    <section className="ya-pane">
      <Head t="Payments" p="Your payments and refunds. Card details are handled by Stripe – we never see or store your card number." />
      <div className="ya-card yam-secure"><Icon name="lock" size={26} /><div><b>Saved cards</b><p>For your safety we don't save cards on our site. At checkout you pay on Stripe's secure page – Apple Pay, Google Pay and saved Link cards work there.</p></div></div>
      <div className="ya-card">
        {list.length ? <table className="yam-tbl"><thead><tr><th>Date</th><th>Order</th><th>Type</th><th>Method</th><th>Status</th><th className="r">Amount</th></tr></thead>
          <tbody>{list.map((p, i) => <tr key={i}><td>{fmtDate(p.created_at)}</td><td><a href={`/orders/${p.token}`}>{p.number}</a></td><td>{p.label}</td><td>{p.method}{p.txn ? <small> {p.txn}</small> : null}</td><td>{p.status}</td><td className="r"><b>{p.kind === 'refund' ? '−' : ''}{p.currency} {p.amount.toFixed(2)}</b></td></tr>)}</tbody></table>
          : <div className="yd-dash-empty"><Icon name="wallet" size={34} /><p>No payments yet.</p></div>}
      </div>
    </section>
  );
}

export function SettingsPane({ page, customer }) {
  const [p, setP] = useState(page.prefs || { marketing: false, whatsapp: true, sms: true });
  const [msg, setMsg] = useState('');
  const save = async (n) => { setP(n); const r = await api('/account/prefs', n); setMsg(r.error || 'Saved ✓'); setTimeout(() => setMsg(''), 2000); };
  const Row = ({ k, t, d }) => <label className="yam-switch"><span><b>{t}</b><small>{d}</small></span><input type="checkbox" checked={!!p[k]} onChange={(e) => save({ ...p, [k]: e.target.checked })} /><i /></label>;
  return (
    <section className="ya-pane">
      <Head t="Notifications & Security" p="Choose how we keep you posted, and keep your account safe." />
      <div className="ya-card"><h2 className="yam-h2"><Icon name="mail" size={20} /> Messages</h2>
        <p className="yam-note">Order e-mails (confirmation, invoice, shipping) are always sent.</p>
        <Row k="whatsapp" t="WhatsApp order updates" d="Confirmation, shipping and delivery on WhatsApp" />
        <Row k="sms" t="SMS order updates" d="Short delivery updates by text message" />
        <Row k="marketing" t="Offers & news by e-mail" d="New arrivals, festival offers, discount codes" />
        {msg ? <p className="ya-hint">{msg}</p> : null}
      </div>
      <div className="ya-card"><h2 className="yam-h2"><Icon name="lock" size={20} /> Sign-in & security</h2>
        <p className="yam-note">Your account has <b>no password</b> to steal or forget: you sign in with a one-time code sent to {customer.email ? <b>{customer.email}</b> : 'your e-mail'}{customer.phone ? <> or <b>{customer.phone}</b></> : ''} (or with Google).</p>
        <ul className="yam-checks"><li><Icon name="check" size={16} /> One-time codes expire after 10 minutes</li><li><Icon name="check" size={16} /> We never ask for your code by phone, chat or e-mail</li></ul>
        <button type="button" className="ya-btn ya-btn-line" onClick={async () => { if (!confirm('Sign out on all devices, including this one?')) return; await api('/account/logout-all', {}); location.href = '/account/login'; }}><Icon name="logout" size={18} /> Sign out on all devices</button>
      </div>
    </section>
  );
}

export function HelpPane({ page }) {
  const [open, setOpen] = useState(0);
  const faq = page.faq || [];
  const chat = () => document.querySelector('.yd-chat-btn')?.click();
  return (
    <section className="ya-pane">
      <Head t="Help Center" p="Answers to common questions – or talk to us." />
      <div className="yam-help">
        <button type="button" className="ya-card yam-hcard" onClick={chat}><Icon name="chat" size={28} /><b>Chat with us</b><small>Instant answers, or a person from our team</small></button>
        <a className="ya-card yam-hcard" href="#track"><Icon name="truck" size={28} /><b>Track an order</b><small>Live status of your parcels</small></a>
        <a className="ya-card yam-hcard" href="#returns"><Icon name="returns" size={28} /><b>Returns & refunds</b><small>Start or follow a return</small></a>
        <a className="ya-card yam-hcard" href="/pages/contact"><Icon name="mail" size={28} /><b>Contact form</b><small>We reply by e-mail</small></a>
      </div>
      {faq.length ? <div className="ya-card"><h2 className="yam-h2"><Icon name="question" size={20} /> Frequently asked questions</h2>
        <div className="yam-faq">{faq.map((f, i) => <div key={i} className={open === i ? 'is-open' : ''}><button type="button" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>{f.q}<Icon name="chevron" size={16} /></button>{open === i ? <p>{f.a}</p> : null}</div>)}</div></div> : null}
    </section>
  );
}
