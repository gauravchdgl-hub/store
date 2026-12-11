// Store admin (Shopify-style dashboard). One React app at /admin.
import React, { useEffect, useMemo, useRef, useState, createContext, useContext } from 'react';
import { createRoot } from 'react-dom/client';
import './admin.css';
import { Ico, Home, Analytics, CommandPalette } from './insights.jsx';

import { Notifications } from './notify.jsx';
import { Inbox } from './inbox.jsx';
import { HomeDashboard } from './home.jsx';
import { EmailTemplates } from './emails.jsx';
import { CustomerView } from './customer.jsx';
import { Reviews } from './reviews.jsx';
import { ShippingMethods } from './shipping.jsx';
import { MediaPage, MediaPicker } from './media.jsx';
import { OptionsBuilder } from './options.jsx';
import { useDraftEditor, PublishBar, PreviewFrame, WithPreview, PreviewToggle, usePreviewToggle } from './preview.jsx';
import { StatusCard, PaymentCard, InvoiceCard, MessagesCard, ShipGlobalCard } from './orders.jsx';
import Markets from './markets.jsx';
import { call, Ctx, useAdmin, fmt, date, useLoad, go, A, Card, Field, Input, Area, Select, Check, Badge, Empty, Pager, useToast, SaveBar, ImageField, RichText } from './kit.jsx';

function Dashboard() {
  const [days, setDays] = useState(30);
  const { data, error } = useLoad(() => call(`/dashboard?days=${days}`), [days]);
  const { me } = useAdmin();
  if (error) return <Empty>{error}</Empty>;
  if (!data) return <Empty>Loading…</Empty>;
  const max = Math.max(1, ...data.series.map((x) => x.s));
  const byDay = Object.fromEntries(data.series.map((x) => [x.d, x]));
  const daysArr = Array.from({ length: data.days }, (_, i) => new Date(Date.now() - (data.days - 1 - i) * 86400000).toISOString().slice(0, 10));
  return (
    <>
      <div className="pagehead"><h1>Good day, {me.admin.name || me.admin.email.split('@')[0]}</h1><select value={days} onChange={(e) => setDays(+e.target.value)}><option value={7}>Last 7 days</option><option value={30}>Last 30 days</option><option value={90}>Last 90 days</option><option value={365}>Last 12 months</option></select></div>
      <div className="kpis">
        <div className="kpi"><small>Total sales</small><b>{fmt(data.sales, data.base)}</b></div>
        <div className="kpi"><small>Orders</small><b>{data.orders}</b></div>
        <div className="kpi"><small>Average order</small><b>{fmt(data.orders ? data.sales / data.orders : 0, data.base)}</b></div>
        <div className={`kpi${data.toShip ? ' warn' : ''}`}><small>To ship</small><b><A to="/orders?status=paid">{data.toShip}</A></b></div>
        <div className="kpi"><small>Awaiting payment</small><b>{data.pending}</b></div>
        <div className="kpi"><small>Customers</small><b>{data.customers}</b></div>
      </div>
      <Card title={`Sales (${data.base})`}>
        <div className="bars">{daysArr.map((d) => <div key={d} title={`${d}: ${fmt(byDay[d]?.s || 0)} · ${byDay[d]?.n || 0} orders`}><span style={{ height: `${((byDay[d]?.s || 0) / max) * 100}%` }} /></div>)}</div>
        <div className="bars-x"><span>{daysArr[0]}</span><span>Today</span></div>
      </Card>
      <div className="cols">
        <Card title="Recent orders" pad={false}><table className="tbl"><tbody>{data.recent.map((o) => <tr key={o.id} className="click" onClick={() => go(`/orders/${o.id}`)}><td><b>{o.number}</b></td><td>{o.email}</td><td><Badge s={o.status} /></td><td className="r">{fmt(o.total, o.currency)}</td></tr>)}{!data.recent.length ? <tr><td className="muted">No orders yet.</td></tr> : null}</tbody></table></Card>
        <div>
          <Card title="Top products"><table className="tbl"><tbody>{data.top.map((t, i) => <tr key={i}><td>{t.title}</td><td className="r">{t.q} sold</td></tr>)}{!data.top.length ? <tr><td className="muted">Nothing sold yet.</td></tr> : null}</tbody></table></Card>
          <Card title="Sales by country"><table className="tbl"><tbody>{data.byCountry.map((c) => <tr key={c.country}><td>{c.country}</td><td>{c.n} orders</td><td className="r">{fmt(c.s, data.base)}</td></tr>)}{!data.byCountry.length ? <tr><td className="muted">No sales yet.</td></tr> : null}</tbody></table></Card>
          <Card title="Low stock"><table className="tbl"><tbody>{data.low.map((v) => <tr key={v.id} className="click" onClick={() => go(`/products/${v.pid}`)}><td>{v.ptitle} <small className="muted">{v.title}</small></td><td className={`r ${v.stock <= 0 ? 'red' : ''}`}>{v.stock}</td></tr>)}{!data.low.length ? <tr><td className="muted">All good.</td></tr> : null}</tbody></table></Card>
        </div>
      </div>
    </>
  );
}

function Orders() {
  const q0 = Object.fromEntries(new URLSearchParams(location.search));
  const [f, setF] = useState({ q: q0.q || '', status: q0.status || '', page: 1 });
  const { data } = useLoad(() => call(`/orders?${new URLSearchParams(f)}`), [f.status, f.page]);
  const { me } = useAdmin();
  return (
    <>
      <div className="pagehead"><h1>Orders</h1></div>
      <div className="tabs">{[['', 'All'], ...Object.entries(me.statuses)].map(([k, l]) => <button key={k} className={f.status === k ? 'on' : ''} onClick={() => setF({ ...f, status: k, page: 1 })}>{l}</button>)}</div>
      <Card pad={false}>
        <form className="bar" onSubmit={(e) => { e.preventDefault(); setF({ ...f, page: 1, _t: Date.now() }); }}><input placeholder="Search order number, email, name" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} /><button className="btn">Search</button></form>
        <table className="tbl"><thead><tr><th>Order</th><th>Date</th><th>Customer</th><th>Country</th><th>Source</th><th>Status</th><th>Payment</th><th className="r">Total</th></tr></thead>
          <tbody>{data?.rows.map((o) => <tr key={o.id} className="click" onClick={() => go(`/orders/${o.id}`)}><td><b>{o.number}</b></td><td>{date(o.created_at)}</td><td>{o.name}<br /><small className="muted">{o.email}</small></td><td>{o.country}</td><td>{o.source ? <><span className="src">{o.source.channel}</span><br /><small className="muted">{o.source.source}{o.source.campaign ? ` · ${o.source.campaign}` : ''}</small></> : <small className="muted">—</small>}</td><td><Badge s={o.status} /></td><td><Badge s={`pay-${o.payment_status || 'pending'}`} /></td><td className="r">{fmt(o.total, o.currency)}</td></tr>)}</tbody></table>
        {data && !data.rows.length ? <Empty>No orders found.</Empty> : null}
        {data ? <Pager total={data.total} page={f.page} onPage={(p) => setF({ ...f, page: p })} /> : null}
      </Card>
    </>
  );
}

// ---------- shipments (many logistics partners per order) ----------
const SHIP_SRC = [['17track', 'Automatic (17TRACK)'], ['shipglobal', 'Automatic (ShipGlobal API)'], ['push', 'From my own app (webhook)'], ['manual', 'I update it by hand']];
const ShipBadge = ({ s, label }) => <span className={`badge sb-${s}`}>{label || s}</span>;
function ReturnsCard({ list, statuses, reload }) {
  const [reply, setReply] = useState({});
  const toast = useToast();
  const act = async (id, status) => { try { await call(`/returns/${id}`, { status, reply: reply[id] || '' }); toast('Return updated'); reload(); } catch (e) { toast(e.message, true); } };
  return (
    <div className="card"><h2>Returns</h2>
      {list.map((r) => <div key={r.id} className="ret-row">
        <div className="ret-head"><b>Return #{r.id}</b><span className={`badge sb-${r.status === 'refunded' || r.status === 'received' ? 'delivered' : r.status === 'rejected' ? 'exception' : 'in_transit'}`}>{r.statusLabel}</span><small>{r.created_at}</small></div>
        <ul className="ret-items">{r.items.map((i) => <li key={i.id}>{i.qty}× {i.title}{i.variant ? ` – ${i.variant}` : ''}</li>)}</ul>
        <p className="small"><b>Reason:</b> {r.reason}{r.note ? ` — “${r.note}”` : ''}</p>
        {r.reply ? <p className="small"><b>Your reply:</b> {r.reply}</p> : null}
        <div className="ret-act"><input placeholder="Message to customer (optional)" value={reply[r.id] || ''} onChange={(e) => setReply({ ...reply, [r.id]: e.target.value })} />
          {Object.keys(statuses).filter((k) => k !== r.status && k !== 'requested').map((k) => <button key={k} className="btn small" onClick={() => act(r.id, k)}>{statuses[k].split(' –')[0]}</button>)}</div>
      </div>)}
      <p className="small">Refund the money from the order status menu (Refunded) – the customer is e-mailed on every change.</p>
    </div>
  );
}

function ShipmentsCard({ orderId, list, meta, legacy, reload }) {
  const toast = useToast();
  const parts = meta?.partners || [];
  const pickSrc = (carrier) => (carrier === 'shipglobal' && meta?.shipglobal ? 'shipglobal' : meta?.auto ? '17track' : 'manual');
  const [f, setF] = useState(() => { const c = parts.find((p) => p.key === 'shipglobal' && meta?.shipglobal)?.key || parts[0]?.key || 'other'; return { carrier: c, number: '', source: pickSrc(c), notify: true }; });
  const [open, setOpen] = useState(null);
  const [ev, setEv] = useState({ status: 'in_transit', description: '', location: '', time: '' });
  const [busy, setBusy] = useState('');
  const run = async (key, fn, ok) => { setBusy(key); try { await fn(); if (ok) toast(ok); reload(); } catch (e) { toast(e.message, true); } setBusy(''); };
  const add = (e) => { e.preventDefault(); run('add', () => call(`/orders/${orderId}/shipments`, f), 'Shipment added').then(() => setF({ ...f, number: '' })); };
  return (
    <Card title={`Shipments${list.length ? ` (${list.length})` : ''}`}>
      {legacy && !list.length ? <p className="muted small">Old tracking field: <b>{legacy}</b> – add it below as a shipment to track it live.</p> : null}
      {list.map((sh) => (
        <div className="ship" key={sh.id}>
          <div className="ship-top">
            <div><b>{sh.carrierName}</b> {sh.link ? <a href={sh.link} target="_blank" rel="noreferrer">{sh.number} ↗</a> : <span>{sh.number || '—'}</span>}<br />
              <small className="muted">{SHIP_SRC.find((x) => x[0] === sh.source)?.[1]}{sh.eta ? ` · ETA ${sh.eta.slice(0, 10)}` : ''}{sh.last_sync ? ` · checked ${date(sh.last_sync)}` : ''}</small>
              {sh.sub_status ? <><br /><small className="muted">{sh.sub_status}</small></> : null}</div>
            <ShipBadge s={sh.status} label={sh.statusLabel} />
          </div>
          {sh.events[0] ? <p className="small ship-last">{sh.events[0].d} <span className="muted">{sh.events[0].l} · {date(sh.events[0].t?.replace('T', ' '))}</span></p> : null}
          <div className="row">
            {['17track', 'shipglobal'].includes(sh.source) ? <button className="btn" disabled={busy === `s${sh.id}`} onClick={() => run(`s${sh.id}`, () => call(`/shipments/${sh.id}`, { action: 'sync' }), 'Updated')}>{busy === `s${sh.id}` ? 'Checking…' : 'Refresh now'}</button> : null}
            <button className="btn" onClick={() => setOpen(open === sh.id ? null : sh.id)}>{open === sh.id ? 'Close' : `Updates (${sh.events.length})`}</button>
            <button className="btn danger" onClick={() => { if (confirm('Remove this shipment?')) run('d', () => call(`/shipments/${sh.id}`, { action: 'delete' }), 'Removed'); }}>Remove</button>
          </div>
          {open === sh.id ? (
            <div className="ship-more">
              <ul className="timeline">{sh.events.map((e, i) => <li key={i}><b>{e.d}</b> <small className="muted">{date(String(e.t || '').replace('T', ' '))}{e.l ? ` · ${e.l}` : ''}</small></li>)}</ul>
              <ShipDetails sh={sh} run={run} busy={busy} />
              <h4>Add an update by hand</h4>
              <Select label="Status" value={ev.status} onChange={(v) => setEv({ ...ev, status: v })} options={Object.entries(meta?.statuses || {})} />
              <Input label="What happened" value={ev.description} onChange={(v) => setEv({ ...ev, description: v })} placeholder="Arrived at the destination country" />
              <div className="row"><Input label="Place" value={ev.location} onChange={(v) => setEv({ ...ev, location: v })} placeholder="New York, US" /><Input label="Time" type="datetime-local" value={ev.time} onChange={(v) => setEv({ ...ev, time: v })} /></div>
              <Input label="Expected delivery (optional)" type="date" value={ev.eta || ''} onChange={(v) => setEv({ ...ev, eta: v })} />
              <button className="btn primary" onClick={() => run('e', () => call(`/shipments/${sh.id}`, { action: 'event', ...ev, time: ev.time ? new Date(ev.time).toISOString() : '' }), 'Update added').then(() => setEv({ ...ev, description: '', location: '' }))}>Add update</button>
              <p className="muted small">Customers see this text on their tracking page (courier names are removed automatically).</p>
            </div>
          ) : null}
        </div>
      ))}
      <form onSubmit={add} className="ship-add">
        <h4>{list.length ? 'Add another shipment' : 'Add shipment'}</h4>
        <Select label="Logistics partner" value={f.carrier} onChange={(v) => setF({ ...f, carrier: v, source: pickSrc(v) })} options={parts.map((p) => [p.key, p.name])} />
        <Input label="Tracking / AWB number" value={f.number} onChange={(v) => setF({ ...f, number: v })} />
        <Select label="Updates come from" value={f.source} onChange={(v) => setF({ ...f, source: v })} options={SHIP_SRC} help={f.source === '17track' && !meta?.auto ? 'Add your 17TRACK key in Settings → Tracking first.' : ''} />
        <Check label="E-mail the customer" value={f.notify} onChange={(v) => setF({ ...f, notify: v })} />
        <button className="btn primary" disabled={busy === 'add'}>{busy === 'add' ? 'Adding…' : 'Add shipment'}</button>
      </form>
    </Card>
  );
}

const toLocal = (v) => (v ? String(v).replace(' ', 'T').slice(0, 16) : '');
function ShipDetails({ sh, run, busy }) {
  const [d, setD] = useState({ tracking_url: sh.tracking_url || '', shipped_at: toLocal(sh.shipped_at), eta: sh.eta ? String(sh.eta).slice(0, 10) : '', delivered_at: toLocal(sh.delivered_at) });
  const save = () => run(`det${sh.id}`, () => call(`/shipments/${sh.id}`, { tracking_url: d.tracking_url, shipped_at: d.shipped_at ? new Date(d.shipped_at).toISOString() : '', eta: d.eta, delivered_at: d.delivered_at ? new Date(d.delivered_at).toISOString() : '' }), 'Shipment details saved');
  return (
    <div className="shipdet">
      <h4>Shipment details</h4>
      <Input label="Tracking link (optional, https://…)" value={d.tracking_url} onChange={(v) => setD({ ...d, tracking_url: v })} placeholder="https://courier.com/track?awb=…" help="Only staff see the courier link; customers use your own tracking page." />
      <div className="row">
        <Input label="Shipped on" type="datetime-local" value={d.shipped_at} onChange={(v) => setD({ ...d, shipped_at: v })} />
        <Input label="Expected delivery" type="date" value={d.eta} onChange={(v) => setD({ ...d, eta: v })} />
        <Input label="Delivered on" type="datetime-local" value={d.delivered_at} onChange={(v) => setD({ ...d, delivered_at: v })} />
      </div>
      <button className="btn" disabled={busy === `det${sh.id}`} onClick={save}>Save details</button>
    </div>
  );
}
function Tracking() {
  const toast = useToast();
  const [f, setF] = useState({ status: 'active', q: '', carrier: '', page: 1 });
  const { data, reload } = useLoad(() => call(`/shipments?${new URLSearchParams(f)}`), [f.status, f.carrier, f.page]);
  const [busy, setBusy] = useState(false);
  const c = data?.counts || {};
  const sum = (...k) => k.reduce((a, x) => a + (c[x] || 0), 0);
  const TABS = [['active', 'Active', sum('info_received', 'in_transit', 'out_for_delivery', 'available_for_pickup', 'delivery_failed', 'exception', 'not_found', 'pending')], ['out_for_delivery', 'Out for delivery', sum('out_for_delivery')], ['problem', 'Needs attention', sum('exception', 'delivery_failed', 'not_found', 'expired')], ['delivered', 'Delivered', sum('delivered')], ['', 'All', Object.values(c).reduce((a, b) => a + b, 0)]];
  const syncAll = async () => { setBusy(true); try { const r = await call('/shipments/sync', {}); toast(`Checked – ${r.updated} updated`); reload(); } catch (e) { toast(e.message, true); } setBusy(false); };
  return (
    <>
      <div className="pagehead"><h1>Tracking</h1>{data?.auto ? <button className="btn" disabled={busy} onClick={syncAll}>{busy ? 'Checking…' : 'Check all now'}</button> : <A to="/settings?tab=tracking" className="btn">Connect 17TRACK</A>}</div>
      <div className="tabs">{TABS.map(([k, l, n]) => <button key={k} className={f.status === k ? 'on' : ''} onClick={() => setF({ ...f, status: k, page: 1 })}>{l} <small className="muted">{n}</small></button>)}</div>
      <Card pad={false}>
        <form className="bar" onSubmit={(e) => { e.preventDefault(); setF({ ...f, page: 1, _t: Date.now() }); reload(); }}>
          <input placeholder="Search tracking number, order number, email" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} />
          <select value={f.carrier} onChange={(e) => setF({ ...f, carrier: e.target.value, page: 1 })}><option value="">All partners</option>{(data?.partners || []).map((p) => <option key={p.key} value={p.key}>{p.name}</option>)}</select>
          <button className="btn">Search</button>
        </form>
        <table className="tbl"><thead><tr><th>Order</th><th>Partner</th><th>Tracking no.</th><th>Status</th><th>Latest update</th><th>ETA</th></tr></thead>
          <tbody>{data?.rows.map((r) => <tr key={r.id} className="click" onClick={() => go(`/orders/${r.order_id}`)}><td><b>{r.order_number}</b><br /><small className="muted">{r.email}</small></td><td>{r.carrierName}<br /><small className="muted">{r.source}</small></td><td>{r.link ? <a href={r.link} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>{r.number}</a> : r.number}</td><td><ShipBadge s={r.status} label={r.statusLabel} /></td><td className="small">{r.last_event || '—'}<br /><small className="muted">{date(r.updated_at)}</small></td><td>{r.eta ? r.eta.slice(0, 10) : '—'}</td></tr>)}</tbody></table>
        {data && !data.rows.length ? <Empty>No shipments here.</Empty> : null}
        {data ? <Pager total={data.total} page={f.page} onPage={(p) => setF({ ...f, page: p })} /> : null}
      </Card>
    </>
  );
}

function CopyField({ label, value }) {
  const toast = useToast();
  return (
    <div className="field"><span className="field-label">{label}</span>
      <div className="copyfield"><input readOnly value={value} onFocus={(e) => e.target.select()} /><button type="button" className="btn sm" onClick={() => { navigator.clipboard?.writeText(value); toast('Copied'); }}>Copy</button></div>
    </div>
  );
}

function PartnersEditor({ value, onChange }) {
  const [list, setList] = useState(() => { try { const v = JSON.parse(value || '[]'); return Array.isArray(v) && v.length ? v : null; } catch { return null; } });
  const { data } = useLoad(() => call('/tracking/defaults'), []);
  const rows = list || data?.partners || [];
  const set = (n) => { setList(n); onChange(JSON.stringify(n)); };
  const up = (i, k, v) => set(rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  return (
    <>
      <div className="tbl-wrap"><table className="tbl partners-tbl"><thead><tr><th>Key</th><th>Name (admin only)</th><th>17TRACK code</th><th>Tracking link ({'{number}'})</th><th /></tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>
          <td><input value={r.key} onChange={(e) => up(i, 'key', e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''))} /></td>
          <td><input value={r.name} onChange={(e) => up(i, 'name', e.target.value)} /></td>
          <td><input value={r.code17} onChange={(e) => up(i, 'code17', e.target.value.replace(/\D/g, ''))} placeholder="auto" /></td>
          <td><input value={r.url} onChange={(e) => up(i, 'url', e.target.value)} placeholder="https://…{number}" /></td>
          <td><button type="button" className="btn ghost sm" aria-label="Remove partner" onClick={() => set(rows.filter((_, j) => j !== i))}>✕</button></td>
        </tr>)}</tbody></table></div>
      <div className="row"><button type="button" className="btn" onClick={() => set([...rows, { key: `partner${rows.length + 1}`, name: '', code17: '', url: '' }])}>+ Add partner</button>{list ? <button type="button" className="btn ghost" onClick={() => { setList(null); onChange(''); }}>Reset to default list</button> : null}</div>
      <p className="muted small">Leave the 17TRACK code empty and 17TRACK finds the courier from the number. Names and links are only shown here in the admin – never to customers.</p>
    </>
  );
}

function OrderView({ id }) {
  const { data, reload } = useLoad(() => call(`/orders/${id}`), [id]);
  const { me } = useAdmin();
  const toast = useToast();
  if (!data) return <Empty>Loading…</Empty>;
  const o = data.order, a = o.shipping_address || {};
  return (
    <>
      <div className="pagehead"><A to="/orders" className="back">←</A><h1>{o.number} <Badge s={o.status} /> <Badge s={`pay-${o.payment_status || 'pending'}`} /></h1><span className="muted">{date(o.created_at)}</span><a className="btn ghost" target="_blank" rel="noreferrer" href={`/orders/${o.token}`}>Customer view ↗</a></div>
      <div className="cols wide">
        <div>
          <Card title="Items" pad={false}>
            <table className="tbl"><tbody>{data.items.map((i) => <tr key={i.id}><td>{i.image ? <img className="thumb" src={i.image.includes('cdn.shopify') ? `${i.image}&width=80` : i.image} alt="" /> : null}</td><td>{i.product_id ? <A to={`/products/${i.product_id}`}>{i.title}</A> : i.title} <small className="muted">{i.variant_title}</small><br /><small className="muted">{i.sku}</small></td><td>{i.qty} × {fmt(i.price)}</td><td>{Number(i.tax_rate)}%</td><td className="r">{fmt(i.total)}</td></tr>)}</tbody></table>
            <div className="sums"><p>Subtotal <b>{fmt(o.subtotal, o.currency)}</b></p>{Number(o.discount) ? <p>Discount {o.discount_code} <b>−{fmt(o.discount, o.currency)}</b></p> : null}<p>Shipping <b>{fmt(o.shipping, o.currency)}</b></p><p>Tax {o.tax_included ? '(included)' : ''} <b>{fmt(o.tax, o.currency)}</b></p><p className="big">Total <b>{fmt(o.total, o.currency)}</b></p><p className="muted">≈ {fmt(o.total_base)} in base currency · {o.payment_method} {o.payment_ref ? `· ${o.payment_ref}` : ''}</p></div>
          </Card>
          <MessagesCard id={id} messages={data.messages || []} events={data.notifyEvents || {}} reload={reload} />
          <Card title="Timeline"><ul className="timeline">{data.events.map((e) => <li key={e.id}><b>{e.kind.replace(/_/g, ' ')}</b> <small className="muted">{date(e.created_at)}{e.source ? ` · ${({ admin: 'staff', customer: 'customer', payment: 'payment', tracking: 'tracking' })[e.source] || e.source}` : ''}</small><br />{e.message}</li>)}</ul></Card>
        </div>
        <div>
          <StatusCard key={o.status} id={id} o={o} reload={reload} hasShipments={(data.shipments || []).length > 0} />
          <PaymentCard id={id} o={o} payments={data.payments || []} statuses={data.paymentStatuses} stripe={data.stripe} paypal={data.paypal} reload={reload} />
          <InvoiceCard id={id} o={o} channels={data.channels || {}} reload={reload} />
          {data.source ? <Card title="Where this order came from"><p><span className="src">{data.source.channel}</span> {data.source.source} / {data.source.medium}{data.source.campaign ? <><br /><small className="muted">Campaign: {data.source.campaign}</small></> : null}</p><p className="muted small">First page: <code>{data.source.landing}</code> · {data.source.device}{data.source.country ? ` · ${data.source.country}` : ''}</p></Card> : null}
          {data.returns?.length ? <ReturnsCard list={data.returns} statuses={data.returnStatuses} reload={reload} /> : null}
          <ShipGlobalCard id={id} o={o} reload={reload} />
          <ShipmentsCard orderId={id} list={data.shipments || []} meta={data.tracking} legacy={o.tracking ? `${o.tracking} ${o.carrier || ''}` : ''} reload={reload} />
          <Card title="Customer"><p><b>{a.first_name} {a.last_name}</b><br /><a href={`mailto:${o.email}`}>{o.email}</a><br />{o.phone}</p>
            <h4>Shipping address</h4><p>{a.company ? <>{a.company}<br /></> : null}{a.address1}<br />{a.address2 ? <>{a.address2}<br /></> : null}{[a.city, a.province && a.province !== a.city ? a.province : '', a.zip].filter(Boolean).join(', ')}<br />{a.country_name || o.country}</p>
            {o.note ? <><h4>Note</h4><p>{o.note}</p></> : null}</Card>
        </div>
      </div>
    </>
  );
}

function CategorySelect({ value, onChange, cats, allowEmpty = true, exclude }) {
  const opts = useMemo(() => {
    const kids = {}; for (const c of cats) (kids[c.parent_id || 0] ||= []).push(c);
    const out = []; const walk = (pid, d) => (kids[pid] || []).forEach((c) => { if (c.id === exclude) return; out.push([c.id, `${'— '.repeat(d)}${c.title}`]); walk(c.id, d + 1); });
    walk(0, 0); return out;
  }, [cats]);
  return <select value={value || ''} onChange={(e) => onChange(e.target.value ? Number(e.target.value) : null)}>{allowEmpty ? <option value="">— none —</option> : null}{opts.map(([id, t]) => <option key={id} value={id}>{t}</option>)}</select>;
}

function Products() {
  const q0 = Object.fromEntries(new URLSearchParams(location.search));
  const [f, setF] = useState({ q: q0.q || '', status: '', category: '', stock: q0.stock || '', page: 1 });
  const { data, reload } = useLoad(() => call(`/products?${new URLSearchParams(f)}`), [f.status, f.category, f.stock, f.page, f._t]);
  const cats = useLoad(() => call('/categories'), []);
  const [sel, setSel] = useState([]);
  const toast = useToast();
  const bulk = async (action) => { if (action === 'delete' && !confirm(`Delete ${sel.length} products for good?`)) return; await call('/products/bulk', { ids: sel, action }); setSel([]); toast('Done'); reload(); };
  return (
    <>
      <div className="pagehead"><h1>Products</h1><A to="/products/new" className="btn primary">Add product</A></div>
      <Card pad={false}>
        <form className="bar" onSubmit={(e) => { e.preventDefault(); setF({ ...f, page: 1, _t: Date.now() }); }}>
          <input placeholder="Search title, handle, SKU, brand" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} />
          <select value={f.status} onChange={(e) => setF({ ...f, status: e.target.value, page: 1 })}><option value="">Any status</option><option value="active">Active</option><option value="draft">Draft</option></select>
          <select value={f.stock} onChange={(e) => setF({ ...f, stock: e.target.value, page: 1 })}><option value="">Any stock</option><option value="out">Out of stock</option></select>
          {cats.data ? <CategorySelect cats={cats.data.rows} value={f.category} onChange={(v) => setF({ ...f, category: v || '', page: 1 })} /> : null}
          <button className="btn">Search</button>
        </form>
        {sel.length ? <div className="bulkbar">{sel.length} selected <button className="btn" onClick={() => bulk('active')}>Set active</button><button className="btn" onClick={() => bulk('draft')}>Set draft</button><button className="btn danger" onClick={() => bulk('delete')}>Delete</button></div> : null}
        <table className="tbl"><thead><tr><th><input type="checkbox" checked={!!data && sel.length === data.rows.length && sel.length > 0} onChange={(e) => setSel(e.target.checked ? data.rows.map((r) => r.id) : [])} /></th><th /><th>Product</th><th>Status</th><th>Inventory</th><th>Category</th><th>Brand</th><th className="r">Price</th></tr></thead>
          <tbody>{data?.rows.map((p) => <tr key={p.id} className="click" onClick={(e) => { if (e.target.type !== 'checkbox') go(`/products/${p.id}`); }}><td><input type="checkbox" checked={sel.includes(p.id)} onChange={(e) => setSel(e.target.checked ? [...sel, p.id] : sel.filter((x) => x !== p.id))} /></td><td>{p.image ? <img className="thumb" src={p.image.includes('cdn.shopify') ? `${p.image}&width=80` : p.image} alt="" loading="lazy" /> : <div className="thumb" />}</td><td><b>{p.title}</b></td><td><Badge s={p.status} /></td><td className={p.available ? '' : 'red'}>{p.total_stock} in stock{p.variant_count > 1 ? ` · ${p.variant_count} variants` : ''}</td><td>{p.category}</td><td>{p.brand}</td><td className="r">{fmt(p.price_min)}</td></tr>)}</tbody></table>
        {data && !data.rows.length ? <Empty>No products. <A to="/import">Import from Shopify</A> or add one.</Empty> : null}
        {data ? <Pager total={data.total} page={f.page} onPage={(p) => setF({ ...f, page: p })} /> : null}
      </Card>
    </>
  );
}

function ProductEdit({ id }) {
  const toast = useToast();
  const { data } = useLoad(() => call(`/products/${id}`), [id]);
  const cats = useLoad(() => call('/categories'), []);
  const brands = useLoad(() => call('/brands/all'), []);
  const [p, setP] = useState(null), [vs, setVs] = useState([]), [imgs, setImgs] = useState([]), [dirty, setDirty] = useState(false), [saving, setSaving] = useState(false);
  const [pv, setPv] = usePreviewToggle();
  const [lib, setLib] = useState(false);
  const reset = () => { if (!data) return; setP(data.product); setVs(data.variants.length ? data.variants : [{ title: 'Default', price: '', compare_at: '', sku: '', stock: 0, track: 1, continue_selling: 0, weight_g: 0 }]); setImgs(data.images); setDirty(false); };
  useEffect(reset, [data]);
  if (!p || !cats.data || !brands.data) return <Empty>Loading…</Empty>;
  const up = (k, v) => { setP({ ...p, [k]: v }); setDirty(true); };
  const upInfo = (k, v) => { setP({ ...p, info: { ...p.info, [k]: v } }); setDirty(true); };
  const upV = (i, k, v) => { const n = [...vs]; n[i] = { ...n[i], [k]: v }; if (k.startsWith('option')) n[i].title = [n[i].option1, n[i].option2, n[i].option3].filter(Boolean).join(' / ') || n[i].title; setVs(n); setDirty(true); };
  const save = async () => {
    setSaving(true);
    try { const r = await call('/products', { product: p, variants: vs, images: imgs }); toast('Product saved'); setDirty(false); if (!p.id) go(`/products/${r.id}`); }
    catch (e) { toast(e.message, true); } finally { setSaving(false); }
  };
  const upload = async (files) => { const fd = new FormData(); for (const f of files) fd.append('file', f); try { const r = await call('/upload', fd, true); setImgs([...imgs, ...r.files.map((x) => ({ url: x.url, alt: p.title }))]); setDirty(true); } catch (e) { toast(e.message, true); } };
  const optNames = p.option_names?.length ? p.option_names : [];
  const seoTitle = p.seo_title || p.title, seoDesc = p.seo_description || (p.body_html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 155);
  return (
    <>
      <div className="pagehead"><A to="/products" className="back">←</A><h1>{p.id ? p.title : 'Add product'}</h1><PreviewToggle on={pv} set={setPv} />{p.id ? <a className="btn ghost" href={`/products/${p.handle}`} target="_blank" rel="noreferrer">View ↗</a> : null}</div>
      <WithPreview on={pv} draftKey={p.id ? `product:${p.id}` : ''} payload={{ product: p, variants: vs, images: imgs }} url={`/products/${p.handle}`}>
      <div className="cols wide">
        <div>
          <Card><Input label="Title" value={p.title} onChange={(v) => up('title', v)} placeholder="Aashirvaad Shudh Chakki Atta" /><RichText label="Description" value={p.body_html} onChange={(v) => up('body_html', v)} /></Card>
          <Card title="Media" actions={<div className="row"><button type="button" className="btn" onClick={() => setLib(true)}>Choose from library</button><label className="btn">Upload<input type="file" accept="image/*" multiple hidden onChange={(e) => upload(e.target.files)} /></label></div>}>
            <MediaPicker open={lib} multiple onClose={() => setLib(false)} onPick={(urls) => { setImgs([...imgs, ...[].concat(urls).map((u) => ({ url: u, alt: p.title }))]); setDirty(true); }} />
            <div className="media">{imgs.map((im, i) => <div className="mediaitem" key={i}><img src={im.url.includes('cdn.shopify') ? `${im.url}${im.url.includes('?') ? '&' : '?'}width=200` : im.url} alt="" /><div><button title="Move left" disabled={!i} onClick={() => { const n = [...imgs]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; setImgs(n); setDirty(true); }}>◀</button><button title="Remove" onClick={() => { setImgs(imgs.filter((_, k) => k !== i)); setDirty(true); }}>✕</button></div>{i === 0 ? <small>Main</small> : null}</div>)}</div>
            <button className="btn ghost" onClick={() => { const u = prompt('Picture URL'); if (u) { setImgs([...imgs, { url: u, alt: p.title }]); setDirty(true); } }}>+ Add picture by URL</button>
          </Card>
          <Card title="Variants & pricing">
            <OptionsBuilder key={p.id || 'new'} names={optNames} variants={vs} onChange={(names, next) => { setP({ ...p, option_names: names }); setVs(next); setDirty(true); }} />
            <div className="scrollx"><table className="tbl vtbl"><thead><tr>{optNames.length ? optNames.map((n, i) => <th key={i}>{n}</th>) : <th>Variant</th>}<th>Price</th><th>Compare at</th><th>SKU</th><th>Barcode</th><th>Stock</th><th>Weight (g)</th><th title="Track stock">Track</th><th title="Keep selling when out of stock">Oversell</th><th /></tr></thead>
              <tbody>{vs.map((v, i) => <tr key={i}>
                {optNames.length ? optNames.map((_, oi) => <td key={oi}><input value={v[`option${oi + 1}`] || ''} onChange={(e) => upV(i, `option${oi + 1}`, e.target.value)} /></td>) : <td><input value={v.title || ''} onChange={(e) => upV(i, 'title', e.target.value)} /></td>}
                <td><input inputMode="decimal" value={v.price ?? ''} onChange={(e) => upV(i, 'price', e.target.value)} /></td><td><input inputMode="decimal" value={v.compare_at ?? ''} onChange={(e) => upV(i, 'compare_at', e.target.value)} /></td>
                <td><input value={v.sku || ''} onChange={(e) => upV(i, 'sku', e.target.value)} /></td><td><input value={v.barcode || ''} onChange={(e) => upV(i, 'barcode', e.target.value)} /></td>
                <td><input type="number" value={v.stock ?? 0} onChange={(e) => upV(i, 'stock', e.target.value)} /></td><td><input type="number" value={v.weight_g ?? 0} onChange={(e) => upV(i, 'weight_g', e.target.value)} /></td>
                <td><input type="checkbox" checked={!!v.track} onChange={(e) => upV(i, 'track', e.target.checked ? 1 : 0)} /></td><td><input type="checkbox" checked={!!v.continue_selling} onChange={(e) => upV(i, 'continue_selling', e.target.checked ? 1 : 0)} /></td>
                <td><button className="x" onClick={() => { setVs(vs.filter((_, k) => k !== i)); setDirty(true); }}>✕</button></td></tr>)}</tbody></table></div>
            <button className="btn ghost" onClick={() => { setVs([...vs, { title: '', price: vs[0]?.price || '', stock: 0, track: 1 }]); setDirty(true); }}>+ Add variant</button>
            <p className="muted small">Prices are in your base currency, <b>without</b> tax. Customers see their own currency + tax.</p>
          </Card>
          <Card title="Product details (shown on the product page)">
            <Input label="Subtitle / pack size" value={p.info.subtitle} onChange={(v) => upInfo('subtitle', v)} />
            <Area label="Highlights (one per line: Title | small text)" value={p.info.highlights} onChange={(v) => upInfo('highlights', v)} rows={3} />
            <Area label="Key points (one per line)" value={p.info.key_points} onChange={(v) => upInfo('key_points', v)} rows={3} />
            <Area label="Ingredients" value={p.info.ingredients} onChange={(v) => upInfo('ingredients', v)} rows={3} />
            <Area label="Nutrition facts" value={p.info.nutrition_facts} onChange={(v) => upInfo('nutrition_facts', v)} rows={3} />
            <Area label="How to use" value={p.info.how_to_use} onChange={(v) => upInfo('how_to_use', v)} rows={3} />
            <Area label="Specifications (one per line: Name: value)" value={p.info.specifications} onChange={(v) => upInfo('specifications', v)} rows={3} />
            <Area label="Reviews (one per line: Name | stars | date | text | verified yes/no)" value={p.info.reviews} onChange={(v) => upInfo('reviews', v)} rows={3} />
          </Card>
          <Card title="Search engine listing">
            <div className="serp"><small>{location.host}/products/{p.handle || 'new-product'}</small><b>{seoTitle}</b><p>{seoDesc}</p></div>
            <Input label="Page title" value={p.seo_title} onChange={(v) => up('seo_title', v)} help={`${seoTitle.length}/70 characters`} />
            <Area label="Meta description" rows={2} value={p.seo_description} onChange={(v) => up('seo_description', v)} help={`${seoDesc.length}/160 characters`} />
            <Input label="URL handle" value={p.handle} onChange={(v) => up('handle', v)} help="Changing it breaks old links – add a redirect in Settings → Redirects." />
          </Card>
        </div>
        <div>
          <Card title="Status"><Select value={p.status} onChange={(v) => up('status', v)} options={[['active', 'Active'], ['draft', 'Draft (hidden)']]} /></Card>
          <Card title="Organization">
            <Field label="Category"><CategorySelect cats={cats.data.rows} value={p.category_id} onChange={(v) => up('category_id', v)} /></Field>
            <p className="muted small">Pick the deepest level – parents are added automatically.</p>
            <Field label="Brand"><select value={p.brand_id || ''} onChange={(e) => up('brand_id', e.target.value ? Number(e.target.value) : null)}><option value="">— none —</option>{brands.data.rows.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></Field>
            <Input label="Product type" value={p.product_type} onChange={(v) => up('product_type', v)} />
            <Input label="Tags" value={p.tags} onChange={(v) => up('tags', v)} help="Comma separated. 'Bestseller' shows a badge; tags with '% off' become a Discount filter." />
            <Select label="Tax class" value={p.tax_class} onChange={(v) => up('tax_class', v)} options={[['standard', 'Standard rate'], ['reduced', 'Reduced rate (most food)'], ['zero', 'Zero rate']]} />
          </Card>
          <Card title="Export / shipping">
            <div className="row"><Input label="HSN code" value={p.hsn || ''} onChange={(v) => up('hsn', v.replace(/[^\d]/g, '').slice(0, 12))} placeholder="e.g. 21069099" help="Sent to ShipGlobal with every order." /><Input label="GST rate %" type="number" value={p.gst_rate ?? ''} onChange={(v) => up('gst_rate', v)} placeholder="default" help="Empty = default from Settings → ShipGlobal." /></div>
            <p className="muted small">Weight per variant is in the variants table (Weight g) – ShipGlobal gets the total parcel weight from it.</p>
          </Card>
        </div>
      </div>
      </WithPreview>
      <SaveBar dirty={dirty || !p.id} saving={saving} onSave={save} onDiscard={() => { reset(); if (p.id) call(`/drafts/product:${p.id}/discard`, {}).catch(() => {}); }} />
    </>
  );
}

function Categories() {
  const { data, reload } = useLoad(() => call('/categories'), []);
  const toast = useToast();
  const [edit, setEdit] = useState(null);
  const [open, setOpen] = useState({});
  const [pv, setPv] = usePreviewToggle();
  if (!data) return <Empty>Loading…</Empty>;
  const kids = {}; for (const c of data.rows) (kids[c.parent_id || 0] ||= []).push(c);
  const save = async (body) => { try { await call('/categories', body); toast(body.action === 'delete' ? 'Deleted' : 'Saved'); setEdit(null); reload(); } catch (e) { toast(e.message, true); } };
  const move = (c, d) => { const sib = kids[c.parent_id || 0]; const i = sib.indexOf(c); const j = i + d; if (j < 0 || j >= sib.length) return; const n = [...sib]; [n[i], n[j]] = [n[j], n[i]]; save({ action: 'order', ids: n.map((x) => x.id) }); };
  const Tree = ({ pid, d }) => (kids[pid] || []).map((c) => (
    <React.Fragment key={c.id}>
      <div className="treerow" style={{ paddingLeft: 12 + d * 22 }}>
        {kids[c.id] ? <button className="tog" onClick={() => setOpen({ ...open, [c.id]: !open[c.id] })}>{open[c.id] ? '▾' : '▸'}</button> : <span className="tog" />}
        <b onClick={() => setEdit({ ...c })}>{c.title}</b><small className="muted">/collections/{c.handle} · {c.product_count} products</small>
        <span className="sp" /><button onClick={() => move(c, -1)}>↑</button><button onClick={() => move(c, 1)}>↓</button><button onClick={() => setEdit({ title: '', parent_id: c.id })}>+ Sub</button><button onClick={() => setEdit({ ...c })}>Edit</button>
      </div>
      {open[c.id] ? <Tree pid={c.id} d={d + 1} /> : null}
    </React.Fragment>
  ));
  return (
    <>
      <div className="pagehead"><h1>Categories</h1><PreviewToggle on={pv} set={setPv} /><button className="btn primary" onClick={() => setEdit({ title: '', parent_id: null })}>Add category</button></div>
      <p className="muted">Category → Sub-category → Sub-sub-category. The main menu follows this tree automatically (Navigation can switch that off).</p>
      <WithPreview on={pv} draftKey={edit?.id ? `category:${edit.id}` : ''} payload={{ category: edit }} url={edit?.handle ? `/collections/${edit.handle}` : '/collections/all'}>
      <div className="cols wide">
        <Card pad={false}><div className="tree"><Tree pid={0} d={0} /></div></Card>
        {edit ? (
          <Card title={edit.id ? 'Edit category' : 'New category'}>
            <Input label="Name" value={edit.title} onChange={(v) => setEdit({ ...edit, title: v })} />
            <Field label="Parent"><CategorySelect cats={data.rows} value={edit.parent_id} onChange={(v) => setEdit({ ...edit, parent_id: v })} exclude={edit.id} /></Field>
            <Area label="Short description (banner text)" value={edit.description} onChange={(v) => setEdit({ ...edit, description: v })} rows={3} />
            <ImageField label="Tile picture" value={edit.image} onChange={(v) => setEdit({ ...edit, image: v })} />
            <ImageField label="Banner (desktop)" value={edit.banner} onChange={(v) => setEdit({ ...edit, banner: v })} />
            <Input label="URL handle" value={edit.handle} onChange={(v) => setEdit({ ...edit, handle: v })} />
            <Input label="SEO title" value={edit.seo_title} onChange={(v) => setEdit({ ...edit, seo_title: v })} />
            <Area label="SEO description" rows={2} value={edit.seo_description} onChange={(v) => setEdit({ ...edit, seo_description: v })} />
            <div className="row"><button className="btn primary" onClick={() => save(edit)}>Save</button><button className="btn ghost" onClick={() => setEdit(null)}>Cancel</button>{edit.id ? <button className="btn danger" onClick={() => confirm('Delete this category?') && save({ id: edit.id, action: 'delete' })}>Delete</button> : null}</div>
          </Card>
        ) : <Card><p className="muted">Click a category to edit it.</p></Card>}
      </div>
      </WithPreview>
    </>
  );
}

function Brands() {
  const [f, setF] = useState({ q: '', page: 1 });
  const { data } = useLoad(() => call(`/brands?${new URLSearchParams(f)}`), [f.page, f._t]);
  return (
    <>
      <div className="pagehead"><h1>Brands</h1><A to="/brands/new" className="btn primary">Add brand</A></div>
      <form className="bar" onSubmit={(e) => { e.preventDefault(); setF({ ...f, page: 1, _t: Date.now() }); }}><input placeholder="Search brands" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} /><button className="btn">Search</button></form>
      <div className="brandgrid">{data?.rows.map((b) => <A key={b.id} to={`/brands/${b.id}`}>{b.logo ? <img src={b.logo.includes('cdn.shopify') ? `${b.logo}${b.logo.includes('?') ? '&' : '?'}width=200` : b.logo} alt="" loading="lazy" /> : <span className="mono">{b.name[0]}</span>}<b>{b.name}</b><small>{b.product_count} products</small></A>)}</div>
      {data ? <Pager total={data.total} page={f.page} per={100} onPage={(p) => setF({ ...f, page: p })} /> : null}
    </>
  );
}
function BrandEdit({ id }) {
  const toast = useToast();
  const { data } = useLoad(() => call(`/brands/${id}`), [id]);
  const [b, setB] = useState(null);
  const [pv, setPv] = usePreviewToggle();
  useEffect(() => { if (data) setB(data.brand); }, [data]);
  if (!b) return <Empty>Loading…</Empty>;
  const up = (k, v) => setB({ ...b, [k]: v });
  const ud = (k, v) => setB({ ...b, data: { ...b.data, [k]: v } });
  const save = async (del) => { try { const r = await call('/brands', del ? { id: b.id, action: 'delete' } : b); toast(del ? 'Deleted' : 'Saved'); if (del) go('/brands'); else if (!b.id) go(`/brands/${r.id}`); } catch (e) { toast(e.message, true); } };
  return (
    <>
      <div className="pagehead"><A to="/brands" className="back">←</A><h1>{b.id ? b.name : 'Add brand'}</h1><PreviewToggle on={pv} set={setPv} />{b.id ? <a className="btn ghost" href={`/pages/brand/${b.handle}`} target="_blank" rel="noreferrer">View ↗</a> : null}</div>
      <WithPreview on={pv} draftKey={b.id ? `brand:${b.id}` : ''} payload={{ brand: b }} url={`/pages/brand/${b.handle}`}>
      <div className="cols wide">
        <div>
          <Card><Input label="Name" value={b.name} onChange={(v) => up('name', v)} /><Input label="Tagline" value={b.tagline} onChange={(v) => up('tagline', v)} /><Area label="Description" value={b.description} onChange={(v) => up('description', v)} rows={4} /><Area label="Hero text" value={b.data.hero_text} onChange={(v) => ud('hero_text', v)} rows={2} /><Input label="Button label" value={b.data.button_label} onChange={(v) => ud('button_label', v)} /></Card>
          <Card title="About section"><Input label="About title" value={b.data.about_title} onChange={(v) => ud('about_title', v)} /><Area label="About text" value={b.data.about_text} onChange={(v) => ud('about_text', v)} rows={4} />
            {[1, 2, 3].map((i) => <div className="row" key={i}><Input label={`Point ${i} title`} value={b.data[`point${i}_title`]} onChange={(v) => ud(`point${i}_title`, v)} /><Input label={`Point ${i} text`} value={b.data[`point${i}_text`]} onChange={(v) => ud(`point${i}_text`, v)} /></div>)}</Card>
          <Card title="Search engine listing"><Input label="SEO title" value={b.seo_title} onChange={(v) => up('seo_title', v)} /><Area label="SEO description" rows={2} value={b.seo_description} onChange={(v) => up('seo_description', v)} /><Input label="URL handle" value={b.handle} onChange={(v) => up('handle', v)} /></Card>
        </div>
        <div><Card title="Pictures"><ImageField label="Logo" value={b.logo} onChange={(v) => up('logo', v)} /><ImageField label="Banner (product picture)" value={b.banner} onChange={(v) => up('banner', v)} /><ImageField label="About picture" value={b.data.about_image} onChange={(v) => ud('about_image', v)} /><ImageField label="Hero background" value={b.data.background} onChange={(v) => ud('background', v)} /></Card>
          <div className="row"><button className="btn primary" onClick={() => save()}>Save brand</button>{b.id ? <button className="btn danger" onClick={() => confirm('Delete brand? Products stay, without brand.') && save(true)}>Delete</button> : null}</div></div>
      </div>
      </WithPreview>
    </>
  );
}

function Customers() {
  const [f, setF] = useState({ q: '', page: 1 });
  const { data } = useLoad(() => call(`/customers?${new URLSearchParams(f)}`), [f.page, f._t]);
  const subs = useLoad(() => call('/subscribers'), []);
  return (
    <>
      <div className="pagehead"><h1>Customers</h1>{subs.data ? <a className="btn ghost" download="subscribers.csv" href={`data:text/csv;charset=utf-8,${encodeURIComponent('email,source,date\n' + subs.data.rows.map((s) => `${s.email},${s.source},${s.created_at}`).join('\n'))}`}>Export {subs.data.rows.length} subscribers</a> : null}</div>
      <Card pad={false}>
        <form className="bar" onSubmit={(e) => { e.preventDefault(); setF({ ...f, page: 1, _t: Date.now() }); }}><input placeholder="Search name, email, phone" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} /><select value={f.status || ''} onChange={(e) => setF({ ...f, status: e.target.value, page: 1, _t: Date.now() })}><option value="">All accounts</option><option value="active">Active</option><option value="blocked">Blocked</option><option value="disabled">Disabled</option></select><button className="btn">Search</button></form>
        <table className="tbl"><thead><tr><th>Name</th><th>E-mail / phone</th><th>Signs in with</th><th>Country</th><th>Orders</th><th className="r">Spent</th><th>Last sign-in</th><th>Since</th></tr></thead>
          <tbody>{data?.rows.map((c) => <tr key={c.id} className="click" onClick={() => go(`/customers/${c.id}`)}><td><b>{[c.first_name, c.last_name].filter(Boolean).join(' ') || '—'}</b>{c.status && c.status !== 'active' ? <> <Badge s="failed" label={c.status === 'blocked' ? 'Blocked' : 'Disabled'} /></> : null}</td><td>{c.email}{c.email && c.email_verified ? ' ✔' : ''}{c.phone ? <><br /><small className="muted">{c.phone}{c.phone_verified ? ' ✔' : ''}</small></> : null}</td><td><small>{(c.login_methods || '').replace(/,/g, ', ')}</small></td><td>{c.country}</td><td>{c.orders_count}</td><td className="r">{fmt(c.total_spent)}</td><td><small>{date(c.last_login_at).slice(0, 10)}</small></td><td>{date(c.created_at).slice(0, 10)}</td></tr>)}</tbody></table>
        {data && !data.rows.length ? <Empty>No customers yet.</Empty> : null}
        {data ? <Pager total={data.total} page={f.page} onPage={(p) => setF({ ...f, page: p })} /> : null}
      </Card>
    </>
  );
}

function Discounts() {
  const { data, reload } = useLoad(() => call('/discounts'), []);
  const toast = useToast();
  const blank = { code: '', type: 'percent', value: 10, min_subtotal: 0, max_discount: 0, first_order_only: 0, once_per_customer: 0, usage_limit: 0, starts_at: '', ends_at: '', countries: '', applies_to: 'all', target_ids: [], target_handles: '', note: '', active: 1 };
  const [e, setE] = useState(blank);
  const save = async (body) => { try { await call('/discounts', body); toast('Saved'); setE(blank); reload(); } catch (x) { toast(x.message, true); } };
  const edit = (d) => setE({ ...blank, ...d, starts_at: d.starts_at ? String(d.starts_at).slice(0, 10) : '', ends_at: d.ends_at ? String(d.ends_at).slice(0, 10) : '', countries: d.countries || '', note: d.note || '', target_ids: String(d.target_ids || '').split(',').map(Number).filter(Boolean), target_handles: '' });
  const pickList = e.applies_to === 'categories' ? (data?.categories || []).map((c) => [c.id, c.title]) : e.applies_to === 'brands' ? (data?.brands || []).map((b) => [b.id, b.name]) : [];
  const toggle = (id) => setE({ ...e, target_ids: e.target_ids.includes(id) ? e.target_ids.filter((x) => x !== id) : [...e.target_ids, id] });
  const rules = (d) => [Number(d.min_subtotal) ? `Min ${fmt(d.min_subtotal)}` : '', Number(d.max_discount) ? `Max ${fmt(d.max_discount)} off` : '', d.first_order_only ? 'First order' : '', d.once_per_customer ? 'Once per customer' : '', d.countries ? d.countries.replace(/,/g, ', ') : '', d.applies_to && d.applies_to !== 'all' ? `Only some ${d.applies_to}` : '', d.ends_at ? `until ${String(d.ends_at).slice(0, 10)}` : ''].filter(Boolean).join(' · ');
  return (
    <>
      <div className="pagehead"><h1>Discounts</h1></div>
      <div className="cols wide">
        <Card pad={false}><table className="tbl"><thead><tr><th>Code</th><th>Discount</th><th>Rules</th><th>Used</th><th>Status</th><th /></tr></thead>
          <tbody>{data?.rows.map((d) => <tr key={d.code} className="click" onClick={() => edit(d)}><td><b>{d.code}</b>{d.note ? <><br /><small className="muted">{d.note}</small></> : null}</td><td>{d.type === 'percent' ? `${Number(d.value)}%` : d.type === 'fixed' ? fmt(d.value) : 'Free shipping'}</td><td className="small">{rules(d) || '—'}</td><td>{d.used}{d.usage_limit ? ` / ${d.usage_limit}` : ''}</td><td><Badge s={d.active ? 'active' : 'draft'} label={d.active ? 'Active' : 'Off'} /></td><td><button className="btn ghost">Edit</button></td></tr>)}</tbody></table></Card>
        <Card title={e.code && data?.rows.find((d) => d.code === e.code) ? `Edit ${e.code}` : 'Create code'}>
          <Input label="Code" value={e.code} onChange={(v) => setE({ ...e, code: v.toUpperCase() })} placeholder="DIWALI15" />
          <Input label="Internal note (optional)" value={e.note} onChange={(v) => setE({ ...e, note: v })} placeholder="Instagram campaign Diwali" />
          <Select label="Type" value={e.type} onChange={(v) => setE({ ...e, type: v })} options={[['percent', 'Percentage'], ['fixed', 'Fixed amount (base currency)'], ['free_shipping', 'Free shipping']]} />
          {e.type !== 'free_shipping' ? <Input label={e.type === 'percent' ? 'Percent off' : 'Amount off (base currency)'} type="number" value={e.value} onChange={(v) => setE({ ...e, value: v })} /> : null}
          {e.type === 'percent' ? <Input label="Maximum discount (base currency, 0 = no cap)" type="number" value={e.max_discount} onChange={(v) => setE({ ...e, max_discount: v })} help="e.g. 20% off, but at most $15" /> : null}
          <Input label="Minimum order (base currency)" type="number" value={e.min_subtotal} onChange={(v) => setE({ ...e, min_subtotal: v })} />
          <Select label="Applies to" value={e.applies_to} onChange={(v) => setE({ ...e, applies_to: v, target_ids: [] })} options={[['all', 'All products'], ['categories', 'Only some categories'], ['brands', 'Only some brands'], ['products', 'Only some products']]} />
          {pickList.length ? <div className="pickbox">{pickList.map(([id, name]) => <label key={id}><input type="checkbox" checked={e.target_ids.includes(id)} onChange={() => toggle(id)} /> {name}</label>)}</div> : null}
          {e.applies_to === 'products' ? <Area label="Products (URL handles or links, comma or one per line)" rows={3} value={e.target_handles} onChange={(v) => setE({ ...e, target_handles: v })} help={e.target_ids.length && !e.target_handles ? `${e.target_ids.length} product(s) chosen – type handles to replace them` : 'e.g. tata-salt, https://desistoreeurope.store/products/india-gate-basmati-rice'} /> : null}
          <Input label="Only for delivery to (country codes, empty = all)" value={e.countries} onChange={(v) => setE({ ...e, countries: v.toUpperCase() })} placeholder="US, CA" />
          <Input label="Total usage limit (0 = no limit)" type="number" value={e.usage_limit} onChange={(v) => setE({ ...e, usage_limit: v })} />
          <div className="row"><Input label="Starts" type="date" value={e.starts_at} onChange={(v) => setE({ ...e, starts_at: v })} /><Input label="Ends (inclusive)" type="date" value={e.ends_at} onChange={(v) => setE({ ...e, ends_at: v })} /></div>
          <Check label="First order only (customer, e-mail or phone has no earlier order)" value={e.first_order_only} onChange={(v) => setE({ ...e, first_order_only: v })} />
          <Check label="Once per customer" value={e.once_per_customer} onChange={(v) => setE({ ...e, once_per_customer: v })} />
          <Check label="Active" value={e.active} onChange={(v) => setE({ ...e, active: v })} />
          <div className="row"><button className="btn primary" onClick={() => save(e.applies_to === 'products' && !e.target_handles ? { ...e, target_handles: undefined } : e)}>Save</button>{e.code ? <button className="btn ghost" onClick={() => setE(blank)}>New code</button> : null}{data?.rows.find((d) => d.code === e.code) ? <button className="btn danger" onClick={() => confirm('Delete code?') && save({ code: e.code, action: 'delete' })}>Delete</button> : null}</div>
        </Card>
      </div>
    </>
  );
}

// ================= Online store: theme editor (sections like Shopify's customizer) =================
function SettingInput({ def, value, onChange }) {
  const t = def.type, lab = def.label || def.id;
  if (t === 'header') return <h4 className="sch">{def.content}</h4>;
  if (t === 'paragraph') return <p className="muted small">{def.content}</p>;
  if (t === 'checkbox') return <Check label={lab} value={value} onChange={onChange} help={def.info} />;
  if (t === 'select' || t === 'radio') return <Select label={lab} help={def.info} value={value} onChange={onChange} options={def.options.map((o) => [o.value, o.label])} />;
  if (t === 'range' || t === 'number') return <Field label={`${lab}${value != null ? `: ${value}${def.unit || ''}` : ''}`} help={def.info}><input type={t === 'range' ? 'range' : 'number'} min={def.min} max={def.max} step={def.step || 1} value={value ?? def.default ?? 0} onChange={(e) => onChange(Number(e.target.value))} /></Field>;
  if (t === 'color' || t === 'color_background') return <Field label={lab}><div className="row"><input type="color" value={/^#[0-9a-f]{6}$/i.test(value || '') ? value : '#ffffff'} onChange={(e) => onChange(e.target.value)} /><input value={value || ''} onChange={(e) => onChange(e.target.value)} /></div></Field>;
  if (t === 'image_picker') return <ImageField label={lab} help={def.info} value={/^(https?:|\/)/.test(value || '') ? value : ''} onChange={onChange} />;
  if (t === 'richtext' || t === 'html' || t === 'liquid') return <RichText label={lab} value={value} onChange={onChange} />;
  if (t === 'textarea' || t === 'inline_richtext') return <Area label={lab} help={def.info} value={value} onChange={onChange} rows={3} />;
  if (t === 'collection') return <Input label={`${lab} (category handle)`} help={def.info} value={value} onChange={onChange} placeholder="groceries" />;
  if (t === 'product') return <Input label={`${lab} (product handle)`} help={def.info} value={value} onChange={onChange} />;
  if (t === 'link_list') return <Input label={`${lab} (menu handle)`} value={value} onChange={onChange} placeholder="main-menu" />;
  return <Input label={lab} help={def.info} value={value} onChange={onChange} />;
}
function SectionEditor({ sec, schema, onChange, onRemove, onMove, first, last }) {
  const [open, setOpen] = useState(false);
  const [ob, setOb] = useState(-1);
  const s = sec.settings || {};
  const up = (k, v) => onChange({ ...sec, settings: { ...s, [k]: v } });
  const upB = (i, k, v) => { const b = [...sec.blocks]; b[i] = { ...b[i], settings: { ...b[i].settings, [k]: v } }; onChange({ ...sec, blocks: b }); };
  const mvB = (i, d) => { const b = [...sec.blocks]; const j = i + d; if (j < 0 || j >= b.length) return; [b[i], b[j]] = [b[j], b[i]]; onChange({ ...sec, blocks: b }); };
  const val = (def, obj) => (obj[def.id] !== undefined ? obj[def.id] : def.default);
  return (
    <div className={`secitem${sec.disabled ? ' off' : ''}`}>
      <div className="sechead" onClick={() => setOpen(!open)}>
        <b>{schema?.name || sec.type}</b><small className="muted">{String(s.heading || s.title || '').replace(/<[^>]+>/g, '')}</small><span className="sp" />
        <button onClick={(e) => { e.stopPropagation(); onMove(-1); }} disabled={first}>↑</button><button onClick={(e) => { e.stopPropagation(); onMove(1); }} disabled={last}>↓</button>
        <button title={sec.disabled ? 'Show' : 'Hide'} onClick={(e) => { e.stopPropagation(); onChange({ ...sec, disabled: !sec.disabled }); }}>{sec.disabled ? '🚫' : '👁'}</button>
        <button onClick={(e) => { e.stopPropagation(); if (confirm('Remove this section?')) onRemove(); }}>✕</button>
      </div>
      {open && schema ? (
        <div className="secbody">
          {(schema.settings || []).map((d, i) => <SettingInput key={d.id || `h${i}`} def={d} value={d.id ? val(d, s) : null} onChange={(v) => up(d.id, v)} />)}
          {schema.blocks?.length ? (
            <div className="blocks"><h4 className="sch">Blocks</h4>
              {(sec.blocks || []).map((b, i) => {
                const bs = schema.blocks.find((x) => x.type === b.type) || { settings: [] };
                const label = b.settings.title || b.settings.heading || b.settings.name || b.settings.text || b.settings.label || b.settings.title_1 || bs.name;
                return (
                  <div className="blk" key={i}>
                    <div className="sechead" onClick={() => setOb(ob === i ? -1 : i)}><span>{bs.name || b.type}: <small>{String(label || '').replace(/<[^>]+>/g, '').slice(0, 40)}</small></span><span className="sp" /><button onClick={(e) => { e.stopPropagation(); mvB(i, -1); }}>↑</button><button onClick={(e) => { e.stopPropagation(); mvB(i, 1); }}>↓</button><button onClick={(e) => { e.stopPropagation(); onChange({ ...sec, blocks: sec.blocks.filter((_, k) => k !== i) }); }}>✕</button></div>
                    {ob === i ? <div className="secbody">{bs.settings.map((d, k) => <SettingInput key={d.id || `h${k}`} def={d} value={d.id ? val(d, b.settings) : null} onChange={(v) => upB(i, d.id, v)} />)}</div> : null}
                  </div>
                );
              })}
              <select value="" onChange={(e) => { if (!e.target.value) return; const bs = schema.blocks.find((x) => x.type === e.target.value); onChange({ ...sec, blocks: [...(sec.blocks || []), { type: bs.type, settings: Object.fromEntries((bs.settings || []).filter((x) => x.id && x.default !== undefined).map((x) => [x.id, x.default])) }] }); }}><option value="">+ Add block…</option>{schema.blocks.filter((b) => b.type !== '@app').map((b) => <option key={b.type} value={b.type}>{b.name}</option>)}</select>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
const TEMPLATES = [['index', 'Home page', '/'], ['header', 'Header', '/'], ['footer', 'Footer', '/'], ['product', 'Product page', null], ['collection', 'Category page', '/collections/all']];
const ADDABLE = ['yd-hero-banners', 'yd-features', 'yd-categories', 'yd-promo-banners', 'yd-products', 'yd-collections', 'yd-brands', 'yd-testimonials', 'yd-story', 'yd-offer-banner', 'yd-top-deals', 'yd-india-strip', 'yd-cta-banner', 'yd-announcement', 'yd-brands-hero', 'yd-about', 'yd-contact', 'yd-track', 'yd-faq'];
function SectionList({ list, setList, schemas }) {
  const move = (i, d) => { const n = [...list]; const j = i + d; if (j < 0 || j >= n.length) return; [n[i], n[j]] = [n[j], n[i]]; setList(n); };
  return (
    <>
      {list.map((sec, i) => <SectionEditor key={sec.id || i} sec={sec} schema={schemas[sec.type]} first={!i} last={i === list.length - 1} onMove={(d) => move(i, d)} onRemove={() => setList(list.filter((_, k) => k !== i))} onChange={(v) => { const n = [...list]; n[i] = v; setList(n); }} />)}
      <select className="addsec" value="" onChange={(e) => { const t = e.target.value; if (!t) return; const sc = schemas[t]; const preset = sc.presets?.[0] || {}; setList([...list, { id: `${t}-${Date.now().toString(36)}`, type: t, settings: { ...(preset.settings || {}) }, blocks: (preset.blocks || []).map((b) => ({ type: b.type, settings: b.settings || {} })) }]); }}>
        <option value="">+ Add section…</option>{ADDABLE.filter((t) => schemas[t]).map((t) => <option key={t} value={t}>{schemas[t].name}</option>)}
      </select>
    </>
  );
}
function Theme() {
  const sch = useLoad(() => call('/schemas'), []);
  const [tpl, setTpl] = useState(new URLSearchParams(location.search).get('t') || 'index');
  const [preview, setPreview] = useState('/');
  const isBrand = tpl === 'settings';
  const ed = useDraftEditor(isBrand ? 'settings' : `tpl:${tpl}`, async () => (isBrand ? pickBrand((await call('/settings')).settings) : (await call(`/templates/${tpl}`)).sections));
  useEffect(() => { const t = TEMPLATES.find((x) => x[0] === tpl); if (t?.[2]) setPreview(t[2]); }, [tpl]);
  if (!sch.data) return <Empty>Loading…</Empty>;
  return (
    <div className="themeed">
      <div className="themeside">
        <select value={tpl} onChange={(e) => setTpl(e.target.value)}>{[...TEMPLATES, ['settings', 'Logo, colours & store info']].map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        {ed.value === null ? <Empty>Loading…</Empty> : isBrand ? <BrandingForm v={ed.value} set={ed.setValue} /> : <SectionList list={ed.value} setList={ed.setValue} schemas={sch.data.schemas} />}
        <PublishBar draft={ed.draft} hasDraft={ed.hasDraft} busy={ed.busy} onPublish={ed.publish} onReset={ed.reset} onPreview={() => ed.draft.save().catch(() => {})} />
      </div>
      <PreviewFrame url={preview} setUrl={setPreview} ver={ed.draft.ver} />
    </div>
  );
}
const BRAND_KEYS = ['store_name', 'store_tagline', 'logo', 'logo_white', 'favicon', 'color_navy', 'color_orange', 'color_cream', 'color_text', 'card_btn', 'free_ship_bar', 'cart_note', 'whatsapp', 'store_phone', 'store_email', 'store_address'];
const pickBrand = (s) => Object.fromEntries(BRAND_KEYS.map((k) => [k, s[k] ?? '']));
function BrandingForm({ v, set }) {
  const up = (k) => (x) => set({ ...v, [k]: typeof x === 'boolean' ? (x ? '1' : '0') : x });
  const Color = ({ k, label }) => <Field label={label}><div className="colorrow"><input type="color" value={v[k] || '#000000'} onChange={(e) => up(k)(e.target.value)} /><input value={v[k] || ''} onChange={(e) => up(k)(e.target.value)} /></div></Field>;
  return (
    <div className="brandform">
      <h4>Logo</h4>
      <ImageField label="Logo (on light background)" value={v.logo} onChange={up('logo')} />
      <ImageField label="Logo for dark background (footer)" value={v.logo_white} onChange={up('logo_white')} />
      <ImageField label="Browser icon (favicon)" value={v.favicon} onChange={up('favicon')} help="Square PNG, 64×64 or bigger" />
      <h4>Colours</h4>
      <Color k="color_navy" label="Main colour (navy)" /><Color k="color_orange" label="Accent colour (buttons, offers)" /><Color k="color_cream" label="Soft background" /><Color k="color_text" label="Text colour" />
      <Select label="Add-to-cart button on product cards" value={v.card_btn} onChange={up('card_btn')} options={[['navy', 'Main colour'], ['orange', 'Accent colour']]} />
      <h4>Store info</h4>
      <Input label="Store name" value={v.store_name} onChange={up('store_name')} />
      <Input label="Tagline" value={v.store_tagline} onChange={up('store_tagline')} />
      <Input label="WhatsApp number (with country code, digits only)" value={v.whatsapp} onChange={up('whatsapp')} />
      <Input label="Phone" value={v.store_phone} onChange={up('store_phone')} /><Input label="Support e-mail" value={v.store_email} onChange={up('store_email')} />
      <Area label="Address (shown on invoices)" rows={2} value={v.store_address} onChange={up('store_address')} />
      <Check label="Show the free-shipping progress bar in the cart" value={v.free_ship_bar === '1'} onChange={up('free_ship_bar')} />
      <Input label="Note under the cart total" value={v.cart_note} onChange={up('cart_note')} />
    </div>
  );
}

function Pages() {
  const { data } = useLoad(() => call('/pages'), []);
  return (
    <>
      <div className="pagehead"><h1>Pages</h1><A to="/pages/new" className="btn primary">Add page</A></div>
      <Card pad={false}><table className="tbl"><thead><tr><th>Title</th><th>Address</th><th>Type</th><th>Visible</th></tr></thead>
        <tbody>{data?.rows.map((p) => <tr key={p.id} className="click" onClick={() => go(`/pages/${p.id}`)}><td><b>{p.title}</b></td><td>/pages/{p.handle}</td><td>{p.template === 'sections' ? 'Sections' : 'Text'}</td><td>{p.published ? '✓' : '—'}</td></tr>)}</tbody></table></Card>
      <p className="muted">Privacy, Terms, Refund, Shipping and Imprint pages are legally required in many countries – fill them in before launch.</p>
    </>
  );
}
function PageEdit({ id }) {
  const toast = useToast();
  const { data } = useLoad(() => call(`/pages/${id}`), [id]);
  const sch = useLoad(() => call('/schemas'), []);
  const [p, setP] = useState(null);
  const [pv, setPv] = usePreviewToggle();
  useEffect(() => { if (data) setP(data.page); }, [data]);
  if (!p || !sch.data) return <Empty>Loading…</Empty>;
  const up = (k, v) => setP({ ...p, [k]: v });
  const save = async (del) => { try { const r = await call('/pages', del ? { id: p.id, action: 'delete' } : p); toast(del ? 'Deleted' : 'Saved'); if (del) go('/pages'); else if (!p.id) go(`/pages/${r.id}`); } catch (e) { toast(e.message, true); } };
  return (
    <>
      <div className="pagehead"><A to="/pages" className="back">←</A><h1>{p.title || 'New page'}</h1><PreviewToggle on={pv} set={setPv} />{p.id ? <a className="btn ghost" href={`/pages/${p.handle}`} target="_blank" rel="noreferrer">View ↗</a> : null}</div>
      <WithPreview on={pv} draftKey={p.id ? `page:${p.id}` : ''} payload={{ page: p }} url={`/pages/${p.handle}`}>
      <div className="cols wide">
        <div>
          <Card><Input label="Title" value={p.title} onChange={(v) => up('title', v)} />
            <Select label="Layout" value={p.template} onChange={(v) => up('template', v)} options={[['page', 'Text page'], ['sections', 'Sections (like the home page)']]} />
            {p.template === 'sections' ? <SectionList list={p.sections || []} setList={(n) => up('sections', n)} schemas={sch.data.schemas} /> : <RichText label="Content" value={p.body} onChange={(v) => up('body', v)} />}
          </Card>
          <Card title="Search engine listing"><Input label="SEO title" value={p.seo_title} onChange={(v) => up('seo_title', v)} /><Area label="SEO description" rows={2} value={p.seo_description} onChange={(v) => up('seo_description', v)} /><Input label="URL handle" value={p.handle} onChange={(v) => up('handle', v)} /></Card>
        </div>
        <div><Card title="Visibility"><Check label="Visible on the store" value={p.published} onChange={(v) => up('published', v)} /></Card>
          <div className="row"><button className="btn primary" onClick={() => save()}>Save page</button>{p.id ? <button className="btn danger" onClick={() => confirm('Delete page?') && save(true)}>Delete</button> : null}</div></div>
      </div>
      </WithPreview>
    </>
  );
}

function MenuItems({ items, onChange, depth = 0 }) {
  const up = (i, k, v) => { const n = [...items]; n[i] = { ...n[i], [k]: v }; onChange(n); };
  const mv = (i, d) => { const n = [...items]; const j = i + d; if (j < 0 || j >= n.length) return; [n[i], n[j]] = [n[j], n[i]]; onChange(n); };
  return (
    <div className="menuitems" style={{ marginLeft: depth ? 22 : 0 }}>
      {items.map((it, i) => (
        <div key={i}>
          <div className="row menurow"><input value={it.title} onChange={(e) => up(i, 'title', e.target.value)} placeholder="Title" /><input value={it.url} onChange={(e) => up(i, 'url', e.target.value)} placeholder="/collections/…" /><button onClick={() => mv(i, -1)}>↑</button><button onClick={() => mv(i, 1)}>↓</button>{depth < 2 ? <button onClick={() => up(i, 'items', [...(it.items || []), { title: '', url: '', items: [] }])}>+ Sub</button> : null}<button onClick={() => onChange(items.filter((_, k) => k !== i))}>✕</button></div>
          {it.items?.length ? <MenuItems items={it.items} onChange={(v) => up(i, 'items', v)} depth={depth + 1} /> : null}
        </div>
      ))}
      <button className="btn ghost" onClick={() => onChange([...items, { title: '', url: '', items: [] }])}>+ Add link</button>
    </div>
  );
}
function Navigation() {
  const toast = useToast();
  const { data, reload } = useLoad(() => call('/menus'), []);
  const [m, setM] = useState(null);
  useEffect(() => { if (data && !m) setM(data.rows.find((x) => x.handle === 'main-menu') || data.rows[0] || { handle: 'main-menu', title: 'Main menu', items: [] }); }, [data]);
  if (!data || !m) return <Empty>Loading…</Empty>;
  const save = async () => { try { await call('/menus', m); toast('Menu saved'); reload(); } catch (e) { toast(e.message, true); } };
  return (
    <>
      <div className="pagehead"><h1>Navigation</h1><select value={m.handle} onChange={(e) => setM(data.rows.find((x) => x.handle === e.target.value))}>{data.rows.map((x) => <option key={x.handle} value={x.handle}>{x.title}</option>)}</select><button className="btn" onClick={() => { const t = prompt('New menu name'); if (t) setM({ handle: t.toLowerCase().replace(/[^a-z0-9]+/g, '-'), title: t, items: [] }); }}>New menu</button></div>
      <Card title={m.title}>
        <MenuItems items={m.items} onChange={(v) => setM({ ...m, items: v })} />
        <div className="row"><button className="btn primary" onClick={save}>Save menu</button>{m.handle === 'main-menu' ? <button className="btn" onClick={async () => { if (confirm('Rebuild the main menu from your category tree?')) { await call('/menus', { action: 'rebuild' }); setM(null); reload(); toast('Rebuilt from categories'); } }}>Rebuild from categories</button> : null}</div>
        {m.handle === 'main-menu' ? <p className="muted small">The main menu follows your categories automatically until you save it here by hand.</p> : null}
      </Card>
    </>
  );
}

// ================= settings =================
function SettingsPage({ tab = 'general' }) {
  const toast = useToast();
  const { data, reload } = useLoad(() => call('/settings'), []);
  const [s, setS] = useState(null);
  const [sgTest, setSgTest] = useState(null);
  useEffect(() => { if (data) setS(data.settings); }, [data]);
  if (!s) return <Empty>Loading…</Empty>;
  const up = (k) => (v) => setS({ ...s, [k]: typeof v === 'boolean' ? (v ? '1' : '0') : v });
  const save = async () => { try { await call('/settings', { settings: s }); toast('Settings saved'); reload(); } catch (e) { toast(e.message, true); } };
  const base = location.origin;
  const TABS = [['general', 'General'], ['login', 'Login (OTP)'], ['payments', 'Payments'], ['tracking', 'Tracking'], ['shipglobal', 'ShipGlobal'], ['seo', 'SEO'], ['marketing', 'Marketing & Ads'], ['email', 'E-mail'], ['advanced', 'Advanced']];
  const env = (k) => (data.env || []).includes(k);
  const testSg = async () => { setSgTest({ busy: true }); try { await call('/settings', { settings: s }); setSgTest(await call('/shipglobal/test', {})); } catch (e) { setSgTest({ ok: false, message: e.message }); } };
  return (
    <>
      <div className="pagehead"><h1>{(SETTINGS_NAV.find((x) => x[0] === tab) || [0, 'Settings'])[1]}</h1><button className="btn primary" onClick={save}>Save settings</button></div>
      {tab === 'general' ? <div className="cols">
        <Card title="Store"><Input label="Store name" value={s.store_name} onChange={up('store_name')} /><Input label="Tagline" value={s.store_tagline} onChange={up('store_tagline')} /><Input label="Store website (with https)" value={s.public_url} onChange={up('public_url')} placeholder="https://desistoreeurope.store" help="Used for SEO links, sitemaps, feeds and e-mails." />
          <Input label="Order number prefix" value={s.order_prefix} onChange={up('order_prefix')} /><Select label="Base currency (prices in admin)" value={s.base_currency} onChange={up('base_currency')} options={['USD', 'EUR', 'GBP', 'INR', 'CAD', 'AUD']} help="Change only before you add prices." /><Input label="Default country (when we cannot tell)" value={s.default_country} onChange={up('default_country')} placeholder="US" /></Card>
        <Card title="Visitor country (prices, currency, phone code)">
          <Select label="Detect the visitor's country" value={s.geo_detect || 'auto'} onChange={up('geo_detect')} options={[['auto', 'Automatically – from the browser time zone (recommended)'], ['default', 'Always start with the default country']]} help="Used only until the customer picks a country in “Deliver to”. Behind Cloudflare the IP country is used first." />
          <Check label="Also use the browser language (e.g. en-GB → United Kingdom)" value={s.geo_language === '1'} onChange={up('geo_language')} />
          <p className="muted small">Off is safer: many customers in India have an “English (UK)” browser.</p>
          <Check label="Show “Use my location” in Deliver to (Google Maps)" value={(s.geo_locate_button || '1') === '1'} onChange={up('geo_locate_button')} />
          <p className="muted small">Needs the Google Maps key (Settings → Countries → Address suggestions) with the <b>Geocoding API</b> switched on in Google Cloud.</p>
        </Card>
        <Card title="Contact & legal"><Input label="Store email" value={s.store_email} onChange={up('store_email')} /><Input label="Phone" value={s.store_phone} onChange={up('store_phone')} /><Input label="WhatsApp number (with country code)" value={s.whatsapp} onChange={up('whatsapp')} /><Area label="Company address (invoices)" rows={3} value={s.store_address} onChange={up('store_address')} /><Input label="Tax / VAT / GST number" value={s.tax_number} onChange={up('tax_number')} /></Card>
        <Card title="Brand"><ImageField label="Logo" value={s.logo} onChange={up('logo')} /><ImageField label="Logo (white, for the dark footer)" value={s.logo_white} onChange={up('logo_white')} /><ImageField label="Favicon" value={s.favicon} onChange={up('favicon')} />
          <div className="row">{[['color_navy', 'Navy'], ['color_orange', 'Orange'], ['color_cream', 'Cream'], ['color_text', 'Text']].map(([k, l]) => <Field key={k} label={l}><input type="color" value={s[k]} onChange={(e) => up(k)(e.target.value)} /></Field>)}</div>
          <Select label="Product card button" value={s.card_btn} onChange={up('card_btn')} options={[['navy', 'Navy'], ['orange', 'Orange']]} /><Input label="Cart note" value={s.cart_note} onChange={up('cart_note')} /><Check label="Show free-shipping progress bar in the cart" value={s.free_ship_bar === '1'} onChange={up('free_ship_bar')} /></Card>
      </div> : null}
      {tab === 'login' ? <div className="cols">
        <Card title="Sign-in methods"><Check label="Email code (needs E-mail / SMTP settings)" value={s.auth_email_otp === '1'} onChange={up('auth_email_otp')} /><Check label="Mobile SMS code (Firebase)" value={s.auth_phone_otp === '1'} onChange={up('auth_phone_otp')} /><Check label="Continue with Google (Firebase)" value={s.auth_google === '1'} onChange={up('auth_google')} />
          <Area label="Country codes for mobile login (ISO:+code, comma separated)" rows={3} value={s.login_countries} onChange={up('login_countries')} /></Card>
        <Card title="Customer accounts"><Check label="Customers must sign in before checkout (recommended)" value={s.checkout_login !== '0'} onChange={(v) => setS({ ...s, checkout_login: v ? '1' : '0' })} />
          <Input label="Self-service returns: days after delivery (0 = off)" type="number" value={s.returns_days} onChange={up('returns_days')} />
          <p className="small">Customers see orders, order details, live tracking, Buy again, saved addresses, returns and wishlist in <b>My Account</b>.</p></Card>
        <Card title="Firebase (Project settings → Your apps → Web app)"><Input label="apiKey" value={s.firebase_api_key} onChange={up('firebase_api_key')} /><Input label="authDomain" value={s.firebase_auth_domain} onChange={up('firebase_auth_domain')} help={`Tip: put ${location.host} here so the Google sign-in window shows your own domain. Then in Google Cloud → Credentials → OAuth client (Web) add https://${location.host}/__/auth/handler as an Authorized redirect URI.`} /><Input label="projectId" value={s.firebase_project_id} onChange={up('firebase_project_id')} /><Input label="appId" value={s.firebase_app_id} onChange={up('firebase_app_id')} />
          <p className="small">Firebase console → Authentication → Settings → <b>Authorized domains</b> → add <code>{location.host}</code>. Sign-in method → enable <b>Phone</b> and <b>Google</b>. SMS region policy → allow your countries.</p></Card>
        <FirebaseCheck />
      </div> : null}
      {tab === 'tracking' ? <div className="stack">
        <div className="trk-hero">
          <div className="trk-hero-ic"><Ico n="truck" s={26} /></div>
          <div><h3>Shipment tracking</h3><p>Parcels update by themselves from 17TRACK or your own app. Customers only ever see <b>“our delivery partner”</b> – never the courier name.</p></div>
          <div className="trk-hero-stats">
            <span className={s.track17_key ? 'ok' : ''}><i />{s.track17_key ? '17TRACK connected' : '17TRACK not set'}</span>
            <span className={s.tracking_push_secret ? 'ok' : ''}><i />{s.tracking_push_secret ? 'App updates on' : 'App updates off'}</span>
          </div>
        </div>
        <div className="cols">
          <Card title="Automatic tracking (17TRACK)">
            <p className="muted small">Works with DHL, FedEx, UPS, USPS, Canada Post, Aramex, India Post, DTDC and 3,000+ couriers. Get the key at 17track.net → API → Settings → <b>Security key</b>.</p>
            <Input label="17TRACK security key" type="password" value={s.track17_key} onChange={up('track17_key')} autoComplete="off" />
            <CopyField label="Webhook URL (paste in 17TRACK → Settings → Webhook)" value={`${base}/hooks/17track`} />
            <Select label="Back-up check for parcels without news" value={s.tracking_poll_hours} onChange={up('tracking_poll_hours')} options={[['3', 'Every 3 hours'], ['6', 'Every 6 hours'], ['12', 'Every 12 hours'], ['24', 'Once a day']]} help="Updates normally come in by webhook straight away." />
          </Card>
          <Card title="What customers see">
            <Check label="Show the tracking number on the order page" value={s.tracking_show_number === '1'} onChange={up('tracking_show_number')} />
            <p className="field-label">E-mail the customer when a parcel…</p>
            <div className="chk-grid">{[['shipped', 'ships'], ['out_for_delivery', 'is out for delivery'], ['delivered', 'is delivered'], ['delivery_failed', 'has a missed delivery'], ['exception', 'is delayed'], ['available_for_pickup', 'is ready for pickup']].map(([k, l]) => {
              const on = String(s.tracking_notify || '').split(',').includes(k);
              return <Check key={k} label={l} value={on} onChange={(v) => { const cur = String(s.tracking_notify || '').split(',').filter((x) => x && x !== k); up('tracking_notify')((v ? [...cur, k] : cur).join(',')); }} />;
            })}</div>
            <Area label="Words removed from tracking updates (courier names)" rows={3} value={s.tracking_hide_words} onChange={up('tracking_hide_words')} placeholder="ShipGlobal, DHL, FedEx, UPS, USPS…" help="Partner names below are removed too. Customers see “our delivery partner” instead." />
          </Card>
        </div>
        <Card title="Your own apps (e.g. the ShipGlobal tracking app)">
          <div className="cols">
            <div>
              <Input label="Secret for incoming updates" type="password" value={s.tracking_push_secret} onChange={up('tracking_push_secret')} autoComplete="off" help="Any long random text. Your app sends it as: Authorization: Bearer <secret>" />
              <CopyField label="Send updates to" value={`${base}/hooks/tracking`} />
              <Input label="Send every tracking change to (optional)" value={s.tracking_webhook_url} onChange={up('tracking_webhook_url')} placeholder="https://…/whatsapp/tracking" help="For example your WhatsApp bot. Signed with the same secret (header X-Signature, HMAC-SHA256)." />
            </div>
            <div>
              <p className="field-label">Example request</p>
              <pre className="code small">{`POST ${base}/hooks/tracking
Authorization: Bearer <secret>
{ "order": "DS12AB34", "number": "AWB123",
  "carrier": "shipglobal", "status": "in_transit",
  "eta": "2026-12-20",
  "events": [{ "time": "2026-12-12T10:00:00Z",
    "description": "Departed origin hub",
    "location": "Delhi" }] }`}</pre>
            </div>
          </div>
        </Card>
        <Card title="Logistics partners"><PartnersEditor value={s.logistics} onChange={up('logistics')} /></Card>
      </div> : null}
      {tab === 'shipglobal' ? <div className="cols">
        <Card title="ShipGlobal login">
          <p className="muted small">Your app.shipglobal.in login. Safest: set <code>SHIPGLOBAL_EMAIL</code> and <code>SHIPGLOBAL_PASSWORD</code> in Hostinger → Environment variables – they then win over this form and are never shown here.</p>
          {env('shipglobal_user') ? <p className="ok small">E-mail set in environment</p> : <Input label="ShipGlobal e-mail" value={s.shipglobal_user} onChange={up('shipglobal_user')} autoComplete="off" />}
          {env('shipglobal_pass') ? <p className="ok small">Password set in environment</p> : <Input label="ShipGlobal password" type="password" value={s.shipglobal_pass} onChange={up('shipglobal_pass')} autoComplete="new-password" />}
          <button className="btn" disabled={sgTest?.busy} onClick={testSg}>{sgTest?.busy ? 'Checking…' : 'Save & test login'}</button>
          {sgTest && !sgTest.busy ? <p className={`small ${sgTest.ok ? 'ok' : 'err'}`}>{sgTest.message}</p> : null}
        </Card>
        <Card title="Sending orders">
          <Select label="Send orders to ShipGlobal" value={s.shipglobal_auto || ''} onChange={up('shipglobal_auto')} options={[['', 'Only when I press “Send to ShipGlobal” on the order'], ['paid', 'Automatically when the payment is confirmed']]} help="Orders with a missing HSN code, weight or phone are not sent – the order timeline says what is missing." />
          <Input label="Service" value={s.shipglobal_service} onChange={up('shipglobal_service')} placeholder="Shipglobal Direct" help="Exactly as in your ShipGlobal account (e.g. Shipglobal Direct)." />
          <Input label="Pickup address nickname (optional)" value={s.shipglobal_pickup} onChange={up('shipglobal_pickup')} help="Empty = your default pickup address in ShipGlobal." />
          <Input label="Customer nickname (franchise accounts only)" value={s.shipglobal_customer_nickname} onChange={up('shipglobal_customer_nickname')} />
          <Check label="CSB-5 export (csb5_status = 1)" value={s.shipglobal_csb5 === '1'} onChange={up('shipglobal_csb5')} />
          <Check label="Confirm high invoice value shipments (csb5-limit-confirmation = 1)" value={s.shipglobal_high_value === '1'} onChange={up('shipglobal_high_value')} />
          <Input label="IOSS number (EU orders, optional)" value={s.shipglobal_ioss} onChange={up('shipglobal_ioss')} placeholder="IM…" />
        </Card>
        <Card title="Defaults (when a product has none)">
          <div className="row"><Input label="Default HSN code" value={s.shipglobal_hsn} onChange={up('shipglobal_hsn')} placeholder="e.g. 21069099" /><Input label="Default GST rate %" type="number" value={s.shipglobal_tax_rate} onChange={up('shipglobal_tax_rate')} placeholder="0" /></div>
          <p className="field-label">Default box (cm)</p>
          <div className="row"><Input label="Length" type="number" value={s.shipglobal_box_l} onChange={up('shipglobal_box_l')} placeholder="10" /><Input label="Breadth" type="number" value={s.shipglobal_box_b} onChange={up('shipglobal_box_b')} placeholder="10" /><Input label="Height" type="number" value={s.shipglobal_box_h} onChange={up('shipglobal_box_h')} placeholder="10" /></div>
          <Input label="Packaging weight added to every parcel (grams)" type="number" value={s.shipglobal_pack_g} onChange={up('shipglobal_pack_g')} placeholder="0" help="Parcel weight = product weights × quantity + this." />
        </Card>
        <Card title="Tracking">
          <p className="muted small">Parcels sent through ShipGlobal are tracked straight from ShipGlobal – no 17TRACK quota is used. The customer gets “on its way” at the first pick-up scan, then out for delivery and delivered (Settings → Tracking decides which e-mails go out).</p>
          <Select label="Check for news" value={s.shipglobal_poll_hours || '3'} onChange={up('shipglobal_poll_hours')} options={[['1', 'Every hour'], ['3', 'Every 3 hours'], ['6', 'Every 6 hours'], ['12', 'Every 12 hours']]} />
          <Input label="Time zone of ShipGlobal times" value={s.shipglobal_tz || '+05:30'} onChange={up('shipglobal_tz')} help="India = +05:30" />
        </Card>
      </div> : null}
      {tab === 'payments' ? <div className="cols">
        <Card title="Stripe (cards, Apple Pay, Google Pay, Klarna, iDEAL…)"><p className="muted small">Stripe dashboard → Developers → API keys. Use <b>test</b> keys first.</p>
          <Input label="Publishable key" value={s.stripe_public} onChange={up('stripe_public')} placeholder="pk_live_…" /><Input label="Secret key" type="password" value={s.stripe_secret} onChange={up('stripe_secret')} placeholder="sk_live_…" autoComplete="off" /><Input label="Webhook signing secret" type="password" value={s.stripe_webhook} onChange={up('stripe_webhook')} placeholder="whsec_…" autoComplete="off" />
          <p className="small">Webhook URL: <code>{base}/stripe/webhook</code> – events <code>checkout.session.completed</code>, <code>checkout.session.async_payment_succeeded</code>, <code>checkout.session.async_payment_failed</code>, <code>checkout.session.expired</code>, <code>refund.created</code>, <code>refund.updated</code>.</p>
          <p className="muted small">Safest: set <code>STRIPE_SECRET_KEY</code> and <code>STRIPE_WEBHOOK_SECRET</code> in Hostinger → Environment variables. They then win over this form.</p>
          <Check label="Show “Card” at checkout" value={s.pay_stripe !== '0'} onChange={(v) => setS({ ...s, pay_stripe: v ? '1' : '0' })} />
          <Input label="Card – only in these countries (empty = all)" value={s.pay_stripe_countries} onChange={up('pay_stripe_countries')} placeholder="US, CA, GB" />
          <Check label="Show “Klarna” as its own option (pay later / instalments, through Stripe)" value={s.pay_klarna === '1'} onChange={up('pay_klarna')} />
          <Input label="Klarna countries" value={s.pay_klarna_countries} onChange={up('pay_klarna_countries')} placeholder="DE, AT, NL, BE, FI, SE, DK, NO, ES, IT, FR, IE, GB…" help="Switch Klarna on in Stripe → Settings → Payment methods first. Empty = all countries Klarna supports." /></Card>
        <Card title="PayPal"><p className="muted small">developer.paypal.com → Apps &amp; Credentials → your app (Live) → Client ID + Secret. Safest: <code>PAYPAL_CLIENT_ID</code>, <code>PAYPAL_CLIENT_SECRET</code>, <code>PAYPAL_WEBHOOK_ID</code> in Hostinger → Environment variables.</p>
          {env('paypal_client_id') ? <p className="ok small">Client ID set in environment</p> : <Input label="Client ID" value={s.paypal_client_id} onChange={up('paypal_client_id')} autoComplete="off" />}
          {env('paypal_secret') ? <p className="ok small">Secret set in environment</p> : <Input label="Secret" type="password" value={s.paypal_secret} onChange={up('paypal_secret')} autoComplete="new-password" />}
          <Select label="Mode" value={s.paypal_mode || 'live'} onChange={up('paypal_mode')} options={[['live', 'Live (real money)'], ['sandbox', 'Sandbox (test)']]} />
          <Input label="PayPal countries (empty = all)" value={s.pay_paypal_countries} onChange={up('pay_paypal_countries')} placeholder="US, CA, AU" />
          <Check label="Show “PayPal” at checkout" value={s.pay_paypal !== '0'} onChange={(v) => setS({ ...s, pay_paypal: v ? '1' : '0' })} />
          <CopyField label="Webhook URL (PayPal app → Webhooks → Add)" value={`${base}/paypal/webhook`} />
          {env('paypal_webhook_id') ? <p className="ok small">Webhook ID set in environment</p> : <Input label="Webhook ID" value={s.paypal_webhook_id} onChange={up('paypal_webhook_id')} help="Events: Checkout order approved, Payment capture completed / denied / refunded / reversed." />}
          <button className="btn" onClick={async () => { try { await call('/settings', { settings: s }); const r = await call('/settings/test-paypal', {}); toast(r.message); } catch (e) { toast(e.message, true); } }}>Save &amp; test PayPal</button></Card>
        <Card title="Invoices"><Input label="Invoice number prefix" value={s.invoice_prefix} onChange={up('invoice_prefix')} help="{year} becomes the year, e.g. INV-{year}- → INV-2026-00001" /><Input label="First number" type="number" value={s.invoice_start} onChange={up('invoice_start')} help="Only used for the first invoice of a year" /><Check label="Start again at the first number every year" value={s.invoice_yearly === '1'} onChange={up('invoice_yearly')} /><Input label="Text at the bottom of the invoice" value={s.invoice_footer} onChange={up('invoice_footer')} /><Input label="Tax / VAT number (shown on invoices)" value={s.tax_number} onChange={up('tax_number')} /></Card>
        <Card title="Bank transfer (manual payment)"><Check label="Allow orders without online payment" value={s.manual_payment === '1'} onChange={up('manual_payment')} /><Check label="Also show it when card / PayPal is available" value={s.manual_with_online === '1'} onChange={up('manual_with_online')} /><Input label="Bank transfer countries (empty = all)" value={s.pay_manual_countries} onChange={up('pay_manual_countries')} placeholder="IN" /><Area label="Text shown to the customer" value={s.manual_payment_text} onChange={up('manual_payment_text')} rows={3} />
          <p className="muted small">Each customer only sees the methods of their delivery country. Country codes: US, CA, GB, DE, FR, NL, AU, IN…</p></Card>
      </div> : null}
      {tab === 'seo' ? <div className="cols">
        <Card title="Home page"><Input label="Title" value={s.seo_title} onChange={up('seo_title')} help={`${(s.seo_title || '').length}/70`} /><Area label="Description" value={s.seo_description} onChange={up('seo_description')} rows={3} help={`${(s.seo_description || '').length}/160`} /><ImageField label="Social share picture (1200×630)" value={s.og_image} onChange={up('og_image')} /></Card>
        <Card title="Search engines"><Input label="Google Search Console verification code" value={s.google_verification} onChange={up('google_verification')} /><Input label="Bing verification code" value={s.bing_verification} onChange={up('bing_verification')} /><Area label="Extra robots.txt lines" value={s.robots_extra} onChange={up('robots_extra')} rows={3} />
          <p className="small">Sitemap: <a href="/sitemap.xml" target="_blank">{base}/sitemap.xml</a> · robots: <a href="/robots.txt" target="_blank">/robots.txt</a></p>
          <p className="muted small">Every product, category, brand and page has its own SEO title, description and URL. Product pages include Google structured data (price, stock, brand, rating) automatically.</p></Card>
      </div> : null}
      {tab === 'marketing' ? <div className="cols">
        <Card title="Meta (Facebook & Instagram ads)"><Input label="Pixel ID" value={s.meta_pixel_id} onChange={up('meta_pixel_id')} /><Input label="Conversions API access token" type="password" value={s.meta_capi_token} onChange={up('meta_capi_token')} autoComplete="off" help="Events Manager → your Pixel → Settings → Conversions API → Generate access token." /><Input label="Test event code (only while testing)" value={s.meta_test_code} onChange={up('meta_test_code')} />
          <p className="small">Sent automatically: PageView, ViewContent, AddToCart, InitiateCheckout, Purchase (browser + server, de-duplicated).</p>
          <p className="small"><b>Catalog feed</b> (Commerce Manager → Data sources → Data feed → Scheduled): <code>{base}/feeds/meta.csv?country=US</code> – change <code>country=</code> for each market.</p></Card>
        <Card title="Google"><Input label="Google Analytics 4 measurement ID" value={s.ga4_id} onChange={up('ga4_id')} placeholder="G-XXXXXXX" /><Input label="Google Ads ID" value={s.google_ads_id} onChange={up('google_ads_id')} placeholder="AW-XXXXXXX" /><Input label="Google Tag Manager ID" value={s.gtm_id} onChange={up('gtm_id')} placeholder="GTM-XXXXXX" />
          <p className="small"><b>Merchant Center feed</b>: <code>{base}/feeds/google.tsv?country=US</code></p></Card>
      </div> : null}
      {tab === 'email' ? <Card title="E-mail sending (SMTP)"><p className="muted small">Hostinger: Emails → your mailbox → Configuration: host <code>smtp.hostinger.com</code>, port 465, your email + password.</p>
        <div className="row"><Input label="SMTP host" value={s.smtp_host} onChange={up('smtp_host')} /><Input label="Port" value={s.smtp_port} onChange={up('smtp_port')} /></div><div className="row"><Input label="User" value={s.smtp_user} onChange={up('smtp_user')} /><Input label="Password" type="password" value={s.smtp_pass} onChange={up('smtp_pass')} autoComplete="off" /></div>
        <Input label="From address" value={s.smtp_from} onChange={up('smtp_from')} /><Input label="Send new-order alerts to" value={s.notify_email} onChange={up('notify_email')} />
        <button className="btn" onClick={async () => { try { await save(); await call('/settings/test-mail', {}); toast('Test e-mail sent'); } catch (e) { toast(e.message, true); } }}>Send test e-mail</button></Card> : null}
      {tab === 'advanced' ? <Card title="Mobile apps (Android / iPhone)"><p className="small">Your store and this admin are <b>installable apps</b>: on a phone open the site in Chrome → menu → <b>Install app</b> (iPhone: Safari → Share → <b>Add to Home Screen</b>). For the <b>Google Play Store</b>: go to <a href="https://www.pwabuilder.com" target="_blank" rel="noreferrer">pwabuilder.com</a>, enter <code>{location.origin}</code>, choose Android → download the package, upload it in Play Console, and paste the <b>assetlinks.json</b> it gives you below (it is served at <code>/.well-known/assetlinks.json</code>, which removes the browser bar).</p>
          <Input label="App name on the phone (short)" value={s.app_short_name} onChange={up('app_short_name')} placeholder="Desi Store" />
          <Area label="assetlinks.json (from PWABuilder / Bubblewrap)" rows={4} value={s.android_assetlinks} onChange={up('android_assetlinks')} className="code" /></Card> : null}
      {tab === 'advanced' ? <Card title="Custom code"><Area label="Extra code in <head> (verification tags, chat widgets…)" className="mono" value={s.head_html} onChange={up('head_html')} rows={6} /><Area label="Extra code before </body>" value={s.body_html} onChange={up('body_html')} rows={6} /></Card> : null}
      <div className="row"><button className="btn primary" onClick={save}>Save settings</button></div>
    </>
  );
}

function Regions({ countries: list }) {
  const toast = useToast();
  const [cc, setCc] = useState(list.find((x) => x.code === 'US') ? 'US' : list[0]?.code || 'US');
  const { data, reload } = useLoad(() => call(`/regions?country=${cc}`), [cc]);
  const [rows, setRows] = useState(null);
  useEffect(() => { if (data) setRows(data.regions.map((r) => ({ ...r, tax_rate: r.tax_rate ?? '', tax_reduced: r.tax_reduced ?? '' }))); }, [data]);
  const up = (i, k, v) => { const n = [...rows]; n[i] = { ...n[i], [k]: v }; setRows(n); };
  const save = async () => { try { await call('/regions', { country: cc, regions: rows }); toast('States saved'); reload(); } catch (e) { toast(e.message, true); } };
  return (
    <Card title="States / provinces – tax and price change" actions={<div className="row"><select value={cc} onChange={(e) => setCc(e.target.value)}>{list.map((x) => <option key={x.code} value={x.code}>{x.name}</option>)}</select><button className="btn primary" onClick={save}>Save states</button></div>} pad={false}>
      {!rows ? <Empty>Loading…</Empty> : (
        <div className="scrollx"><table className="tbl ctry"><thead><tr><th>On</th><th>Code</th><th>Name</th><th>Tax %</th><th>Food tax %</th><th>Price +/- %</th><th /></tr></thead>
          <tbody>{rows.filter((r) => !r.delete).map((r) => { const i = rows.indexOf(r); return (
            <tr key={r.code} className={r.active ? '' : 'dim'}><td><input type="checkbox" checked={!!r.active} onChange={(e) => up(i, 'active', e.target.checked ? 1 : 0)} /></td><td><b>{r.code}</b></td><td><input value={r.name} onChange={(e) => up(i, 'name', e.target.value)} /></td>
              <td><input value={r.tax_rate} placeholder="country" onChange={(e) => up(i, 'tax_rate', e.target.value)} /></td><td><input value={r.tax_reduced} placeholder="= tax %" onChange={(e) => up(i, 'tax_reduced', e.target.value)} /></td>
              <td><input value={r.price_adjust} onChange={(e) => up(i, 'price_adjust', e.target.value)} /></td><td><button className="x" title="Remove" onClick={() => up(i, 'delete', true)}>✕</button></td></tr>); })}
            <tr><td colSpan={7}><button className="btn ghost" onClick={() => { const code = prompt('State / province code (e.g. ON, CA, NSW)'); const name = code && prompt('Name'); if (code && name) setRows([...rows, { country: cc, code: code.toUpperCase(), name, tax_rate: '', tax_reduced: '', price_adjust: 0, active: 1 }]); }}>+ Add state / province</button></td></tr></tbody></table></div>
      )}
      <p className="muted small pad">Empty tax = the country rate is used. “Price +/- %” is added on top of the country change (e.g. country +10 and state +5 → 15.5% higher). Customers choose their state in the “Ship to” picker and at checkout; the price of the delivery address’ state is charged. <b>Check state tax rates with your accountant.</b></p>
    </Card>
  );
}
function PlacesKey() {
  const toast = useToast();
  const { data } = useLoad(() => call('/settings'), []);
  const [k, setK] = useState(null);
  useEffect(() => { if (data && k === null) setK(data.settings?.google_places_key || ''); }, [data]);
  if (k === null) return null;
  return (
    <Card title="Address suggestions at checkout (Google)">
      <Input label="Google Maps / Places API key (browser key)" value={k} onChange={setK} placeholder="AIza…" help="Google Cloud → APIs & Services: enable “Places API (New)” and “Maps JavaScript API”, create an API key, restrict it to https://desistoreeurope.store/* and to those two APIs. Empty = normal address form." />
      <button className="btn" onClick={async () => { try { await call('/settings', { settings: { google_places_key: k.trim() } }); toast('Saved'); } catch (e) { toast(e.message, true); } }}>Save key</button>
    </Card>
  );
}
function Countries() {
  const toast = useToast();
  const { data, reload } = useLoad(() => call('/countries'), []);
  const [c, setC] = useState(null), [cur, setCur] = useState(null);
  useEffect(() => { if (data) { setC(data.countries); setCur(data.currencies); } }, [data]);
  if (!c) return <Empty>Loading…</Empty>;
  const upC = (i, k, v) => { const n = [...c]; n[i] = { ...n[i], [k]: v }; setC(n); };
  const upK = (i, k, v) => { const n = [...cur]; n[i] = { ...n[i], [k]: v }; setCur(n); };
  const save = async () => { try { await call('/countries', { countries: c, currencies: cur }); toast('Saved'); reload(); } catch (e) { toast(e.message, true); } };
  return (
    <>
      <div className="pagehead"><A to="/settings" className="back">←</A><h1>Countries, tax & currency</h1><button className="btn primary" onClick={save}>Save</button></div>
      <Card title="Where you sell" pad={false}>
        <div className="scrollx"><table className="tbl ctry"><thead><tr><th>On</th><th>Country</th><th>Currency</th><th>Tax %</th><th>Food tax %</th><th>Tax in price</th><th>Label</th><th>Shipping fee</th><th>Free from</th><th>Delivery time</th><th title="Change all product prices in this country by this percentage">Price +/- %</th><th title="Minimum order (base currency, products after discount)">Min. order</th></tr></thead>
          <tbody>{c.map((x, i) => <tr key={x.code} className={x.active ? '' : 'dim'}><td><input type="checkbox" checked={!!x.active} onChange={(e) => upC(i, 'active', e.target.checked ? 1 : 0)} /></td><td><b>{x.code}</b> {x.name}</td>
            <td><select value={x.currency} onChange={(e) => upC(i, 'currency', e.target.value)}>{cur.map((k) => <option key={k.code}>{k.code}</option>)}</select></td>
            <td><input value={x.tax_rate} onChange={(e) => upC(i, 'tax_rate', e.target.value)} /></td><td><input value={x.tax_reduced} onChange={(e) => upC(i, 'tax_reduced', e.target.value)} /></td>
            <td><input type="checkbox" checked={!!x.tax_included} onChange={(e) => upC(i, 'tax_included', e.target.checked ? 1 : 0)} /></td><td><input value={x.tax_label} onChange={(e) => upC(i, 'tax_label', e.target.value)} /></td>
            <td><input value={x.shipping_fee} onChange={(e) => upC(i, 'shipping_fee', e.target.value)} /></td><td><input value={x.free_over} onChange={(e) => upC(i, 'free_over', e.target.value)} /></td><td><input value={x.delivery_days || ''} onChange={(e) => upC(i, 'delivery_days', e.target.value)} /></td><td><input value={x.price_adjust ?? 0} onChange={(e) => upC(i, 'price_adjust', e.target.value)} /></td><td><input value={x.min_order ?? 0} onChange={(e) => upC(i, 'min_order', e.target.value)} /></td></tr>)}
            <tr><td colSpan={12}><button className="btn ghost" onClick={() => { const code = prompt('2-letter country code (e.g. ZA)'); const name = code && prompt('Country name'); if (code && name) setC([...c, { code: code.toUpperCase(), name, currency: 'USD', tax_rate: 0, tax_reduced: 0, tax_included: 0, tax_label: 'Tax', shipping_fee: 14.99, free_over: 99, active: 1 }]); }}>+ Add country</button></td></tr></tbody></table></div>
        <p className="muted small pad">Shipping fee and “free from” are in your base currency. Tax rates are pre-filled (2026) but <b>check them with your accountant</b> – e.g. EU IOSS, UK, Australia and Norway rules for imported low-value goods. “Tax in price” on = prices shown with tax (EU/UK/AU style); off = tax added at checkout (US/CA style; set the rate if you collect sales tax).</p>
      </Card>
      <p className="muted small">“Price +/- %”: 10 = all prices 10% higher in that country, −5 = 5% lower (on top of the exchange rate). “Min. order”: customers cannot check out below this amount (base currency; 0 = no minimum).</p>
      <Regions countries={c.filter((x) => x.active)} />
      <PlacesKey />
      <Card title="Currencies" actions={<button className="btn" onClick={async () => { try { const r = await call('/currencies/update-rates', {}); toast(`Updated ${r.updated} rates`); reload(); } catch (e) { toast(e.message, true); } }}>Update exchange rates</button>} pad={false}>
        <table className="tbl"><thead><tr><th>Code</th><th>Symbol</th><th>Rate (per 1 base)</th><th>Decimals</th><th>Rounding</th></tr></thead>
          <tbody>{cur.map((k, i) => <tr key={k.code}><td><b>{k.code}</b></td><td><input value={k.symbol} onChange={(e) => upK(i, 'symbol', e.target.value)} /></td><td><input value={k.rate} onChange={(e) => upK(i, 'rate', e.target.value)} /></td><td><input value={k.decimals} onChange={(e) => upK(i, 'decimals', e.target.value)} /></td><td><select value={k.rounding} onChange={(e) => upK(i, 'rounding', e.target.value)}><option value="none">Exact</option><option value="0.99">Ends in .99</option><option value="whole">Whole number</option></select></td></tr>)}
            <tr><td colSpan={5}><button className="btn ghost" onClick={() => { const code = prompt('3-letter currency code (e.g. ZAR)'); if (code) setCur([...cur, { code: code.toUpperCase(), symbol: code.toUpperCase() + ' ', rate: 1, decimals: 2, rounding: 'none' }]); }}>+ Add currency</button></td></tr></tbody></table>
      </Card>
    </>
  );
}

function Redirects() {
  const toast = useToast();
  const { data, reload } = useLoad(() => call('/redirects'), []);
  const [f, setF] = useState({ from_path: '', to_path: '' });
  const add = async (body) => { try { await call('/redirects', body); toast('Saved'); setF({ from_path: '', to_path: '' }); reload(); } catch (e) { toast(e.message, true); } };
  const bulk = async (file) => { const txt = await file.text(); const rows = txt.split(/\r?\n/).slice(1).map((l) => l.split(',')).filter((x) => x[0] && x[1]).map(([a, b]) => ({ from_path: a.replace(/"/g, ''), to_path: b.replace(/"/g, '') })); await add({ rows }); };
  return (
    <>
      <div className="pagehead"><A to="/settings" className="back">←</A><h1>URL redirects</h1></div>
      <p className="muted">Old links keep working (important for Google). Shopify product links like /collections/x/products/y redirect automatically.</p>
      <Card><div className="row"><Input label="Old path" value={f.from_path} onChange={(v) => setF({ ...f, from_path: v })} placeholder="/old-page" /><Input label="Redirect to" value={f.to_path} onChange={(v) => setF({ ...f, to_path: v })} placeholder="/pages/new-page" /><button className="btn primary" onClick={() => add(f)}>Add</button><label className="btn">Import CSV<input type="file" accept=".csv" hidden onChange={(e) => e.target.files[0] && bulk(e.target.files[0])} /></label></div></Card>
      <Card pad={false}><table className="tbl"><tbody>{data?.rows.map((r) => <tr key={r.from_path}><td>{r.from_path}</td><td>→ {r.to_path}</td><td className="r"><button className="btn ghost" onClick={() => add({ action: 'delete', from_path: r.from_path })}>Delete</button></td></tr>)}</tbody></table>{data && !data.rows.length ? <Empty>No redirects.</Empty> : null}</Card>
    </>
  );
}

function Staff() {
  const toast = useToast();
  const { data, reload } = useLoad(() => call('/admins'), []);
  const [f, setF] = useState({ email: '', name: '', password: '', role: 'staff' });
  const save = async (body) => { try { await call('/admins', body); toast('Saved'); setF({ email: '', name: '', password: '', role: 'staff' }); reload(); } catch (e) { toast(e.message, true); } };
  return (
    <>
      <div className="pagehead"><A to="/settings" className="back">←</A><h1>Staff accounts</h1></div>
      <div className="cols wide">
        <Card pad={false}><table className="tbl"><tbody>{data?.rows.map((a) => <tr key={a.id}><td><b>{a.name || a.email}</b><br /><small className="muted">{a.email}</small></td><td><Badge s={a.role} /></td><td className="r"><button className="btn ghost" onClick={() => confirm('Remove this account?') && save({ action: 'delete', id: a.id })}>Remove</button></td></tr>)}</tbody></table></Card>
        <Card title="Add staff / change a password"><Input label="Email" value={f.email} onChange={(v) => setF({ ...f, email: v })} /><Input label="Name" value={f.name} onChange={(v) => setF({ ...f, name: v })} /><Input label="Password (8+)" type="password" value={f.password} onChange={(v) => setF({ ...f, password: v })} /><Select label="Role" value={f.role} onChange={(v) => setF({ ...f, role: v })} options={[['staff', 'Staff'], ['owner', 'Owner']]} /><button className="btn primary" onClick={() => save(f)}>Save</button></Card>
      </div>
    </>
  );
}

function Importer() {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState(null);
  const run = async (e) => {
    e.preventDefault(); setBusy(true); setRes(null);
    try { const r = await call('/import/shopify', new FormData(e.target), true); setRes(r); toast('Import finished'); } catch (x) { toast(x.message, true); } finally { setBusy(false); }
  };
  return (
    <>
      <div className="pagehead"><h1>Import</h1></div>
      <div className="cols">
        <Card title="Products from Shopify">
          <form onSubmit={run}>
            <p className="muted small">Shopify admin → Products → Export → All products → CSV. Same handle = product is updated, never doubled.</p>
            <Field label="products_export.csv"><input type="file" name="products" accept=".csv" required /></Field>
            <Field label="Category map CSV (optional)" help="Columns: handle, category, subcategory, sub_subcategory. Empty = the built-in category map."><input type="file" name="map" accept=".csv" /></Field>
            <Field label="Price factor" help="Shopify price × factor = your base-currency price. Same currency = 1."><input name="fx" defaultValue="1" /></Field>
            <label className="check"><input type="checkbox" name="brands" value="1" defaultChecked /> <span>Also import the brand list (logos, banners, texts)</span></label>
            <button className="btn primary" disabled={busy}>{busy ? 'Importing… (keep this page open)' : 'Start import'}</button>
          </form>
          {res ? <p className="ok">✓ {res.created} new · {res.updated} updated · {res.variants} variants · {res.images} pictures{res.brands ? ` · ${res.brands} brands` : ''}</p> : null}
        </Card>
        <MediaTools />
        <Card title="Very big catalogs (50,000+ products)"><p>Upload the CSV to the server and run:</p><pre>npm run import -- products_export.csv 1</pre><p className="muted small">The last number is the price factor. This runs without browser time-outs.</p></Card>
      </div>
    </>
  );
}

function MediaTools() {
  const toast = useToast();
  const [st, setSt] = useState(null);
  const [url, setUrl] = useState('https://yamunadesistore.myshopify.com');
  const load = async () => { try { setSt(await call('/media/status')); } catch { /* */ } };
  useEffect(() => { load(); const t = setInterval(load, 3000); return () => clearInterval(t); }, []);
  const j = st?.job;
  return (
    <Card title="Pictures on your own server">
      <p className="muted small">Imported products still load their pictures from Shopify's CDN. Copy them once into your own database so the store keeps working after you close Shopify.</p>
      {st ? <p><b>{st.external}</b> product pictures still on Shopify · <b>{st.noLogo}</b> brands without logo</p> : null}
      {j ? <p className={j.status === 'error' ? 'err' : 'ok'}>{j.status === 'running' ? `Copying… ${j.done} / ${j.total}` : j.status === 'done' ? `✓ Done – ${j.message}` : j.message}</p> : null}
      {j?.status === 'running' ? <div className="progress"><i style={{ width: `${j.total ? (j.done / j.total) * 100 : 0}%` }} /></div> : null}
      <button className="btn primary" disabled={j?.status === 'running'} onClick={async () => { try { await call('/media/copy', {}); toast('Copying started – you can keep working'); load(); } catch (e) { toast(e.message, true); } }}>Copy all pictures to my server</button>
      <h4 className="sch">Brand logos from your old Shopify store</h4>
      <div className="row"><Input label="Shopify store address" value={url} onChange={setUrl} /><button className="btn" onClick={async () => { try { const r = await call('/media/brand-logos', { url }); toast(`Found ${r.found} logos, added ${r.updated}`); load(); } catch (e) { toast(e.message, true); } }}>Get logos</button></div>
      <p className="muted small">Then press “Copy all pictures” again so the logos are stored on your server too.</p>
    </Card>
  );
}

// ================= shell =================
const NAV = [
  ['Overview', [['/', 'home', 'Dashboard'], ['/performance', 'pulse', 'Performance'], ['/analytics', 'chart', 'Analytics']]],
  ['Sales', [['/orders', 'orders', 'Orders'], ['/tracking', 'truck', 'Tracking'], ['/customers', 'users', 'Customers'], ['/discounts', 'percent', 'Discounts'], ['/markets', 'globe', 'Markets & Pricing'], ['/inbox', 'chat', 'Inbox'], ['/emails', 'mail', 'E-mail templates'], ['/notifications', 'bell', 'Notifications']]],
  ['Catalog', [['/products', 'tag', 'Products'], ['/categories', 'folder', 'Categories'], ['/brands', 'star', 'Brands'], ['/reviews', 'star', 'Reviews'], ['/media', 'image', 'Files']]],
  ['Online store', [['/theme', 'brush', 'Theme editor'], ['/pages', 'page', 'Pages'], ['/navigation', 'menu', 'Navigation']]],
];
const SETTINGS_NAV = [['general', 'General', 'gear'], ['login', 'Login (OTP)', 'lock'], ['payments', 'Payments', 'card'], ['tracking', 'Tracking', 'truck'], ['shipglobal', 'ShipGlobal', 'truck'], ['seo', 'SEO', 'search'], ['marketing', 'Marketing & Ads', 'percent'], ['email', 'E-mail', 'mail'], ['advanced', 'Advanced', 'code'], ['/settings/countries', 'Countries, tax & currency', 'globe'], ['/settings/shipping', 'Shipping methods', 'truck'], ['/settings/redirects', 'Redirects', 'shuffle'], ['/settings/staff', 'Staff', 'shield'], ['/import', 'Import', 'upload']];
const COMMANDS = [
  ...NAV.flatMap(([g, items]) => items.map(([to, icon, label]) => ({ group: 'Go to', label, icon, to }))),
  { group: 'Go to', label: 'Settings', icon: 'gear', to: '/settings' },
  { group: 'Actions', label: 'Add a product', icon: 'tag', to: '/products/new', keys: 'new create' },
  { group: 'Actions', label: 'Orders to ship', icon: 'truck', to: '/orders?status=paid', keys: 'paid fulfil' },
  { group: 'Actions', label: 'Orders awaiting payment', icon: 'card', to: '/orders?status=pending' },
  { group: 'Actions', label: 'Parcels that need attention', icon: 'alert', to: '/tracking', keys: 'delay exception' },
  { group: 'Actions', label: 'Out-of-stock products', icon: 'alert', to: '/products?stock=out', keys: 'inventory' },
  { group: 'Actions', label: 'Who is on the site now', icon: 'pulse', to: '/analytics?tab=live', keys: 'live realtime' },
  { group: 'Actions', label: 'Open the store', icon: 'external', href: '/', keys: 'view shop' },
  ...SETTINGS_NAV.map(([k, label, icon]) => ({ group: 'Settings', label, icon, to: k.startsWith('/') ? k : `/settings?tab=${k}` })),
];
function SettingsShell({ active, children }) {
  return (
    <div className="setwrap">
      <nav className="setnav"><h2>Settings</h2>{SETTINGS_NAV.map(([k, l, ic]) => { const to = k.startsWith('/') ? k : `/settings?tab=${k}`; return <A key={k} to={to} className={active === k ? 'on' : ''}><Ico n={ic} s={16} />{l}</A>; })}</nav>
      <div className="setbody">{children}</div>
    </div>
  );
}
function HomeWrap() {
  const { me } = useAdmin();
  const ops = useLoad(() => call('/dashboard?days=30'), []);
  return <Home call={call} useLoad={useLoad} me={me} go={go} A={A} Badge={Badge} date={date} fmt={fmt} ops={ops.data} />;
}
function AnalyticsWrap() { const { me } = useAdmin(); return <Analytics call={call} useLoad={useLoad} go={go} A={A} me={me} />; }
function route(path) {
  let m;
  if (path === '/' || path === '') return <HomeDashboard />;
  if (path === '/performance') return <HomeWrap />;
  if (path === '/analytics') return <AnalyticsWrap key={location.search} />;
  if (path === '/orders') return <Orders key={location.search} />;
  if ((m = path.match(/^\/orders\/(\d+)$/))) return <OrderView id={m[1]} />;
  if (path === '/tracking') return <Tracking key={location.search} />;
  if (path === '/notifications') return <Notifications key={location.search} />;
  if (path === '/media') return <MediaPage />;
  if (path === '/emails') return <EmailTemplates key={location.search} />;
  if (path === '/reviews') return <Reviews />;
  if (path === '/inbox') return <Inbox key={location.search} />;
  if (path === '/products') return <Products key={location.search} />;
  if ((m = path.match(/^\/products\/(\w+)$/))) return <ProductEdit id={m[1]} key={m[1]} />;
  if (path === '/categories') return <Categories />;
  if (path === '/brands') return <Brands />;
  if ((m = path.match(/^\/brands\/(\w+)$/))) return <BrandEdit id={m[1]} key={m[1]} />;
  if (path === '/customers') return <Customers />;
  if ((m = path.match(/^\/customers\/(\d+)$/))) return <CustomerView id={m[1]} />;
  if (path === '/markets') return <Markets />;
  if (path === '/discounts') return <Discounts />;
  if (path === '/theme') return <Theme />;
  if (path === '/pages') return <Pages />;
  if ((m = path.match(/^\/pages\/(\w+)$/))) return <PageEdit id={m[1]} key={m[1]} />;
  if (path === '/navigation') return <Navigation />;
  if (path === '/settings') { const t = new URLSearchParams(location.search).get('tab') || 'general'; return <SettingsShell active={t}><SettingsPage key={t} tab={t} /></SettingsShell>; }
  if (path === '/settings/countries') return <SettingsShell active="/settings/countries"><Countries /></SettingsShell>;
  if (path === '/settings/shipping') return <SettingsShell active="/settings/shipping"><ShippingMethods /></SettingsShell>;
  if (path === '/settings/redirects') return <SettingsShell active="/settings/redirects"><Redirects /></SettingsShell>;
  if (path === '/settings/staff') return <SettingsShell active="/settings/staff"><Staff /></SettingsShell>;
  if (path === '/import') return <SettingsShell active="/import"><Importer /></SettingsShell>;
  return <Empty>Page not found</Empty>;
}

function FirebaseCheck() {
  const [d, setD] = useState(null), [busy, setBusy] = useState(false);
  const run = async () => { setBusy(true); try { setD(await call('/auth-check')); } catch (e) { setD({ error: e.message }); } setBusy(false); };
  const steps = (
    <ol className="small fbsteps">
      <li><a href={`https://console.firebase.google.com/project/${d?.projectId || 'your-firebase-project'}/authentication/providers`} target="_blank" rel="noreferrer">Firebase → Authentication → Sign-in method</a>: <b>Google</b> → Enable (choose a support e-mail) → Save. <b>Phone</b> → Enable → Save.</li>
      <li><a href={`https://console.firebase.google.com/project/${d?.projectId || 'your-firebase-project'}/authentication/settings`} target="_blank" rel="noreferrer">Authentication → Settings → Authorized domains</a> → Add domain → <code>{d?.site || location.hostname}</code> (and <code>www.{(d?.site || location.hostname).replace(/^www\./, '')}</code>).</li>
      <li>Phone (SMS) codes need the <b>Blaze</b> (pay-as-you-go) plan: Firebase → ⚙ → Usage and billing → Modify plan. Then Authentication → Settings → <b>SMS region policy</b> → allow the countries you sell to.</li>
      <li>Google Cloud → APIs & Services → Credentials → your <b>Browser key</b>: under "Website restrictions" add <code>https://{d?.site || location.hostname}/*</code> (or leave it unrestricted).</li>
    </ol>
  );
  return (
    <Card title="Check Firebase (Google + mobile sign-in)" actions={<button className="btn" disabled={busy} onClick={run}>{busy ? 'Checking…' : 'Check now'}</button>}>
      {d ? (d.error ? <p className="red small">Could not check: {d.error}</p> : <dl className="kv">
        <div><dt>Project</dt><dd>{d.projectId}</dd></div>
        <div><dt>This website</dt><dd>{d.site}</dd></div>
        <div><dt>Website allowed in Firebase</dt><dd className={d.domainOk ? '' : 'red'}>{d.domainOk ? '✔ yes' : '✘ not in the authorized domains'}</dd></div>
        <div><dt>Authorized domains</dt><dd><small>{d.domains.join(', ')}</small></dd></div>
        {d.providers ? <div><dt>Providers</dt><dd><small>{d.providers.map((p) => `${p.provider}${p.enabled ? ' ✔' : ' ✘'}`).join(', ')}</small></dd></div> : null}
      </dl>) : <p className="muted small">Shows whether Firebase allows sign-in on your website.</p>}
      <p className="small"><b>“Google / Mobile sign-in is not available”</b> on the login page means Firebase has that method switched off. It is switched on in the Firebase console (the store can't do it for you):</p>
      {steps}
    </Card>
  );
}

function InstallBtn() {
  const [ok, setOk] = useState(!!window.__ydInstall);
  useEffect(() => { const on = () => setOk(true); window.addEventListener('yd-installable', on); return () => window.removeEventListener('yd-installable', on); }, []);
  if (!ok) return null;
  return <button type="button" className="btn ghost" title="Install the admin as an app on this device" onClick={async () => { const e = window.__ydInstall; if (!e) return; e.prompt(); await e.userChoice.catch(() => null); window.__ydInstall = null; setOk(false); }}><Ico n="device" s={16} /> Install app</button>;
}

function Bell() {
  const [d, setD] = useState({ rows: [], unseen: 0 });
  const [open, setOpen] = useState(false);
  const load = () => call('/notices').then(setD).catch(() => {});
  useEffect(() => { load(); const t = setInterval(load, 60000); return () => clearInterval(t); }, []);
  const toggle = async () => { setOpen(!open); if (!open && d.unseen) { await call('/notices/seen', {}).catch(() => {}); setD({ ...d, unseen: 0 }); } };
  return (
    <div className="bell">
      <button type="button" className="btn ghost icon" title="Alerts" onClick={toggle}><Ico n="bell" />{d.unseen ? <em>{d.unseen > 9 ? '9+' : d.unseen}</em> : null}</button>
      {open ? <div className="bellpop" onMouseLeave={() => setOpen(false)}><b>Alerts</b>{d.rows.length ? d.rows.map((r) => <a key={r.id} href={r.link ? r.link : '#'} onClick={(e) => { if (r.link?.startsWith('/admin')) { e.preventDefault(); setOpen(false); go(r.link.slice(6)); } }} className={r.seen ? '' : 'new'}><span>{r.title}</span><small>{date(r.created_at)}</small></a>) : <p className="muted small">Nothing yet.</p>}<A to="/notifications">Notification settings</A></div> : null}
    </div>
  );
}

function Login({ setup, onDone }) {
  const [f, setF] = useState({ email: '', password: '', name: '', store_name: '' });
  const [err, setErr] = useState('');
  const submit = async (e) => { e.preventDefault(); setErr(''); try { await call(setup ? '/setup' : '/login', f); onDone(); } catch (x) { setErr(x.message); } };
  return (
    <div className="login"><form onSubmit={submit}>
      <img src="/t/yd-logo-icon-filled.png?v=ds2" alt="" width="48" /><h1>{setup ? 'Create your admin account' : 'Sign in to your store'}</h1>
      {setup ? <><Input label="Store name" value={f.store_name} onChange={(v) => setF({ ...f, store_name: v })} placeholder="Desi Store" /><Input label="Your name" value={f.name} onChange={(v) => setF({ ...f, name: v })} /></> : null}
      <Input label="Email" type="email" value={f.email} onChange={(v) => setF({ ...f, email: v })} required autoFocus /><Input label="Password" type="password" value={f.password} onChange={(v) => setF({ ...f, password: v })} required minLength={setup ? 8 : undefined} />
      {err ? <p className="err">{err}</p> : null}<button className="btn primary wide">{setup ? 'Create account' : 'Sign in'}</button>
    </form></div>
  );
}

function Admin() {
  const [path, setPath] = useState(location.pathname.replace(/^\/admin/, '') || '/');
  const [me, setMe] = useState(undefined);
  const [setup, setSetup] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(location.search);
  const [cmd, setCmd] = useState(false);
  useEffect(() => { const k = (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setCmd((v) => !v); } }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, []);
  const load = async () => { try { setMe(await call('/me')); } catch { const s = await call('/setup').catch(() => ({ needed: false })); setSetup(s.needed); setMe(null); } };
  useEffect(() => {
    load();
    // the query string matters too (settings tabs, ?status=… links), so keep it in state as well
    const nav = () => { setPath(location.pathname.replace(/^\/admin/, '') || '/'); setSearch(location.search); setMenu(false); window.scrollTo(0, 0); };
    window.addEventListener('admin-nav', nav); window.addEventListener('popstate', nav); window.addEventListener('admin-logout', () => setMe(null));
    return () => { window.removeEventListener('admin-nav', nav); window.removeEventListener('popstate', nav); };
  }, []);
  const toast = (msg, err) => { const id = Math.random(); setToasts((t) => [...t, { id, msg, err }]); setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), err ? 6000 : 2500); };
  if (me === undefined) return <Empty>Loading…</Empty>;
  if (!me) return <Login setup={setup} onDone={() => { setSetup(false); load(); }} />;
  const base = '/' + (path.split('/')[1] || '');
  return (
    <Ctx.Provider value={{ me, toast }}>
      <div className={`shell${menu ? ' menu-open' : ''}`}>
        <aside className="side">
          <div className="store side-brand"><img src="/t/yd-logo-icon-filled.png?v=ds2" alt="" className="store-icon" /><div><b>{/^desi\s?store/i.test(me.store || '') ? <>Desi<em>Store</em></> : me.store}</b><small>Store Admin</small></div></div>
          <nav>{NAV.map(([group, items]) => <div key={group} className="navgrp"><span className="navlbl">{group}</span>{items.map(([to, ic, l]) => { const n = to === '/orders' ? me.badges?.orders : to === '/inbox' ? me.badges?.inbox : 0; return <A key={to} to={to} className={base === to || (to === '/' && path === '/') ? 'on' : ''}><Ico n={ic} />{l}{n ? <span className="nav-badge">{n > 99 ? '99+' : n}</span> : null}</A>; })}</div>)}</nav>
          <div className="side-foot">
            <A to="/settings" className={base === '/settings' || base === '/import' ? 'on' : ''}><Ico n="gear" />Settings</A>
            <a href="/" target="_blank" rel="noreferrer" className="view-store"><Ico n="globe" />View Store<span className="sp" /><Ico n="external" s={15} /></a>
            <a href="/" target="_blank" rel="noreferrer" className="side-store-card"><img src="/t/yd-logo-icon-filled.png?v=ds2" alt="" /><div><b>{me.store}</b><small><span className="livedot" /> Live</small></div><Ico n="external" s={15} /></a>
          </div>
        </aside>
        <div className="side-veil" onClick={() => setMenu(false)} />
        <div className="main">
          <header className="top">
            <button className="burger" onClick={() => setMenu(!menu)} aria-label="Menu"><Ico n="menu" s={22} /></button>
            <button type="button" className="gsearch" onClick={() => setCmd(true)}><Ico n="search" s={16} /><span>Search orders, products, customers, pages…</span><kbd>{/Mac/.test(navigator.platform) ? '⌘' : 'Ctrl'} K</kbd></button>
            <span className="sp" />
            <InstallBtn />
            <Bell />
            <button type="button" className="btn ghost icon top-help" title="Help – search anything (Ctrl K)" onClick={() => setCmd(true)}><Ico n="help" s={21} /></button>
            <div className="me" title={me.admin.email}><span className="avatar">{(me.admin.name || me.admin.email).split(/[\s@._-]+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('')}</span><div className="me-t"><b>{me.admin.name || me.admin.email.split('@')[0]}</b><small>{me.admin.role === 'staff' ? 'Staff' : 'Store Owner'}</small></div></div>
            <button className="btn ghost icon" title="Log out" onClick={async () => { await call('/logout', {}); setMe(null); }}><Ico n="logout" /></button>
          </header>
          <div className={`content${path === '/theme' ? ' full' : ''}`}>{route(path, search)}</div>
        </div>
      </div>
      <CommandPalette open={cmd} onClose={() => setCmd(false)} go={go} commands={COMMANDS} />
      <nav className="bottomnav">{[['/', 'home', 'Home'], ['/orders', 'orders', 'Orders'], ['/products', 'tag', 'Products'], ['/analytics', 'chart', 'Analytics']].map(([to, ic, l]) => <A key={to} to={to} className={base === to || (to === '/' && path === '/') ? 'on' : ''}><Ico n={ic} s={20} /><span>{l}</span></A>)}<button type="button" onClick={() => setMenu(true)}><Ico n="menu" s={20} /><span>More</span></button></nav>
      <div className="toasts">{toasts.map((t) => <div key={t.id} className={`toast${t.err ? ' err' : ''}`}>{t.msg}</div>)}</div>
    </Ctx.Provider>
  );
}

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('/sw.js').catch(() => {});
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); window.__ydInstall = e; window.dispatchEvent(new Event('yd-installable')); });
createRoot(document.getElementById('admin')).render(<Admin />);
