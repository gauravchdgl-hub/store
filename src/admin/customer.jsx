// Customers → one customer: everything about them on one screen.
import React, { useEffect, useState } from 'react';
import { call, useLoad, Card, Area, Input, Check, Badge, Empty, useToast, fmt, date, A, go } from './kit.jsx';

const METHOD = { email: 'E-mail code', phone: 'Mobile code', google: 'Google', password: 'Password (old)', firebase: 'Firebase' };
const Addr = ({ a }) => (a ? <p className="addr">{[[a.first_name, a.last_name].filter(Boolean).join(' '), a.company, a.address1, a.address2, [a.zip, a.city].filter(Boolean).join(' '), a.province, a.country_name || a.country, a.phone].filter(Boolean).map((l, i) => <React.Fragment key={i}>{l}<br /></React.Fragment>)}</p> : <p className="muted small">Not given yet.</p>);
const Yes = ({ v, yes = 'Verified', no = 'Not verified' }) => <Badge s={v ? 'active' : 'draft'} label={v ? yes : no} />;

export function CustomerView({ id }) {
  const toast = useToast();
  const { data, reload } = useLoad(() => call(`/customers/${id}`), [id]);
  const [f, setF] = useState(null);
  useEffect(() => { if (data) setF({ note: data.customer.note || '', tags: data.customer.tags || '', accepts_marketing: !!data.customer.accepts_marketing }); }, [data]);
  if (!data || !f) return <Empty>Loading…</Empty>;
  const c = data.customer, st = data.stats;
  const save = async () => { try { await call(`/customers/${id}`, f); toast('Saved'); reload(); } catch (e) { toast(e.message, true); } };
  const name = [c.first_name, c.last_name].filter(Boolean).join(' ') || c.email || c.phone || `Customer #${c.id}`;
  return (
    <>
      <div className="pagehead"><A to="/customers" className="back">←</A><h1>{name}</h1>{(c.login_methods || '').split(',').filter(Boolean).map((m) => <Badge key={m} s="processing" label={METHOD[m] || m} />)}</div>
      <div className="kpis">
        <div className="kpi"><small>Orders</small><b>{st.orders}</b><span className="muted small">{st.paid} paid</span></div>
        <div className="kpi"><small>Total spent</small><b>{fmt(st.spent, st.base)}</b><span className="muted small">avg {fmt(st.avg)}</span></div>
        <div className="kpi"><small>Customer since</small><b>{date(c.created_at).slice(0, 10)}</b><span className="muted small">{st.last ? `last order ${date(st.last).slice(0, 10)}` : 'no orders yet'}</span></div>
        <div className="kpi"><small>Last sign-in</small><b>{c.last_login_at ? date(c.last_login_at).slice(0, 10) : '—'}</b><span className="muted small">{c.last_seen_at ? `active ${date(c.last_seen_at)}` : ''}</span></div>
      </div>
      <div className="cols wide">
        <div>
          <Card title={`Orders (${data.orders.length})`} pad={false}>
            <table className="tbl"><tbody>{data.orders.map((o) => <tr key={o.id} className="click" onClick={() => go(`/orders/${o.id}`)}><td><b>{o.number}</b></td><td>{date(o.created_at)}</td><td><Badge s={o.status} /></td><td><Badge s={`pay-${o.payment_status || 'pending'}`} /></td><td className="r">{fmt(o.total, o.currency)}</td></tr>)}</tbody></table>
            {!data.orders.length ? <Empty>No orders yet.</Empty> : null}
          </Card>
          <Card title={`Wishlist (${data.wishlist.length})`}>{data.wishlist.length ? <div className="minigrid">{data.wishlist.map((p) => <A key={p.id} to={`/products/${p.id}`}>{p.image ? <img src={p.image.includes('cdn.shopify') ? `${p.image}&width=120` : p.image} alt="" /> : <span className="thumb" />}<small>{p.title}</small></A>)}</div> : <p className="muted small">Nothing saved.</p>}</Card>
          <Card title={`Reviews (${data.reviews.length})`}>{data.reviews.length ? <ul className="plain">{data.reviews.map((r) => <li key={r.id}><b style={{ color: '#F5A524' }}>{'★'.repeat(r.rating)}</b> <b>{r.product}</b> <Badge s={r.status === 'approved' ? 'active' : r.status === 'rejected' ? 'cancelled' : 'pending'} label={r.status} /><br /><small>{r.title_text ? `${r.title_text} – ` : ''}{r.body}</small></li>)}</ul> : <p className="muted small">No reviews.</p>}</Card>
          <Card title={`Returns (${data.returns.length}) & refunds (${data.refunds.length})`}>
            {data.returns.map((r) => <p key={r.id} className="small"><b>Return #{r.id}</b> · {r.number} · <Badge s={r.status === 'refunded' ? 'active' : 'pending'} label={r.status} /> · {r.reason}<br /><span className="muted">{r.items.map((i) => `${i.qty}× ${i.title}`).join(', ')}</span></p>)}
            {data.refunds.map((r, i) => <p key={i} className="small"><b className="red">−{fmt(r.amount, r.currency)}</b> · <A to={`/orders/${r.order_id}`}>{r.number}</A> · {date(r.created_at)}{r.note ? ` · ${r.note}` : ''}</p>)}
            {!data.returns.length && !data.refunds.length ? <p className="muted small">None.</p> : null}
          </Card>
          <Card title={`Support messages (${data.conversations.length + data.contact.length})`}>
            {data.conversations.map((v) => <p key={v.id} className="small"><A to={`/inbox?c=${v.id}`}>{v.channel === 'whatsapp' ? 'WhatsApp' : 'Chat'} #{v.id}</A> · {v.status} · {date(v.last_at)}<br /><span className="muted">{v.last_text}</span></p>)}
            {data.contact.map((m) => <p key={m.id} className="small"><b>Contact form</b> · {date(m.created_at)} · {m.subject}<br /><span className="muted">{m.body}</span></p>)}
            {!data.conversations.length && !data.contact.length ? <p className="muted small">None.</p> : null}
          </Card>
        </div>
        <div>
          <AccountStatus c={c} reload={reload} toast={toast} />
          <Card title="Contact & sign-in">
            <dl className="kv">
              <div><dt>First name</dt><dd>{c.first_name || '—'}</dd></div>
              <div><dt>Last name</dt><dd>{c.last_name || '—'}</dd></div>
              <div><dt>E-mail</dt><dd>{c.email ? <a href={`mailto:${c.email}`}>{c.email}</a> : '—'}</dd></div>
              <div><dt>E-mail status</dt><dd><Yes v={c.email && c.email_verified} /></dd></div>
              <div><dt>Phone</dt><dd>{c.phone || '—'}</dd></div>
              <div><dt>Phone status</dt><dd><Yes v={c.phone && c.phone_verified} /></dd></div>
              <div><dt>Country</dt><dd>{c.country || '—'}</dd></div>
              <div><dt>Signs in with</dt><dd>{(c.login_methods || '').split(',').filter(Boolean).map((m) => METHOD[m] || m).join(', ') || '—'}</dd></div>
              <div><dt>Last sign-in</dt><dd>{c.last_login_at ? `${date(c.last_login_at)}${c.last_login_method ? ` (${METHOD[c.last_login_method] || c.last_login_method})` : ''}` : '—'}</dd></div>
              <div><dt>Last activity</dt><dd>{date(c.last_seen_at) || '—'}</dd></div>
              <div><dt>Registered</dt><dd>{date(c.created_at)}</dd></div>
            </dl>
          </Card>
          <Card title="Shipping address"><Addr a={data.shipping} />{data.addresses.length > 1 ? <p className="muted small">+ {data.addresses.length - 1} more saved address{data.addresses.length > 2 ? 'es' : ''}</p> : null}</Card>
          <Card title="Billing address"><Addr a={data.billing} /></Card>
          <Card title="Marketing & messages">
            <Check label="Accepts marketing e-mails" value={f.accepts_marketing} onChange={(v) => setF({ ...f, accepts_marketing: v })} />
            <p className="small muted">Newsletter list: {data.subscribed ? 'subscribed' : 'not subscribed'} · WhatsApp updates: {Number(c.notify_whatsapp ?? 1) ? 'on' : 'off'} · SMS updates: {Number(c.notify_sms ?? 1) ? 'on' : 'off'}</p>
          </Card>
          <Card title="Notes (only staff see them)">
            <Input label="Tags" value={f.tags} onChange={(v) => setF({ ...f, tags: v })} placeholder="VIP, wholesale…" />
            <Area rows={4} value={f.note} onChange={(v) => setF({ ...f, note: v })} />
            <button className="btn primary" onClick={save}>Save</button>
          </Card>
        </div>
      </div>
    </>
  );
}

const ST = { active: ['active', 'Active'], blocked: ['failed', 'Blocked'], disabled: ['draft', 'Disabled'] };
function AccountStatus({ c, reload, toast }) {
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const cur = c.status || 'active';
  const set = async (status) => {
    const msg = status === 'active' ? 'Unblock this customer? They can sign in and order again.' : status === 'blocked' ? 'Block this customer? They are signed out everywhere, cannot sign in and cannot place orders (also not as a guest with this e-mail or phone). Their orders stay.' : 'Disable (close) this account? Same as blocked; use it when the customer asked to close the account.';
    if (!window.confirm(msg)) return;
    setBusy(true);
    try { await call(`/customers/${c.id}/status`, { status, note }); toast(status === 'active' ? 'Customer unblocked' : `Customer ${status}`); setNote(''); reload(); } catch (e) { toast(e.message, true); } finally { setBusy(false); }
  };
  return (
    <Card title="Account status" actions={<Badge s={ST[cur][0]} label={ST[cur][1]} />}>
      {cur !== 'active' ? <p className="small">{ST[cur][1]}{c.status_at ? ` since ${date(c.status_at)}` : ''}{c.status_note ? ` – ${c.status_note}` : ''}</p> : <p className="muted small">The customer can sign in and place orders.</p>}
      <Input label="Reason (only staff see it)" value={note} onChange={setNote} placeholder="e.g. fake orders, chargeback, asked to close account" />
      <div className="row">
        {cur !== 'active' ? <button className="btn primary" disabled={busy} onClick={() => set('active')}>Unblock</button> : null}
        {cur !== 'blocked' ? <button className="btn danger" disabled={busy} onClick={() => set('blocked')}>Block</button> : null}
        {cur !== 'disabled' ? <button className="btn" disabled={busy} onClick={() => set('disabled')}>Disable account</button> : null}
      </div>
    </Card>
  );
}
