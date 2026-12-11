// Order screen parts: status, payment (verified only), invoice, messages sent.
import React, { useState } from 'react';
import { call, Card, Input, Area, Select, Check, Badge, useToast, fmt, date } from './kit.jsx';
import { ORDER_STATUSES } from '../shared/order-status.js';

const FLOW = ['confirmed', 'processing', 'packed', 'shipped', 'out_for_delivery', 'delivered'];

export function StatusCard({ id, o, reload, hasShipments }) {
  const toast = useToast();
  const [f, setF] = useState({ status: o.status, note: '', notify: true });
  const [busy, setBusy] = useState(false);
  const next = FLOW[FLOW.indexOf(o.status) + 1];
  const save = async (extra = {}) => {
    const body = { ...f, ...extra };
    if (body.status === 'cancelled' && o.status !== 'cancelled' && !confirm('Cancel this order?')) return;
    if (body.status === 'refunded' && o.status !== 'refunded' && !confirm('Refund the full amount and mark the order refunded?')) return;
    setBusy(true);
    try { await call(`/orders/${id}`, body); toast('Order updated'); setF({ ...f, note: '' }); reload(); } catch (e) { toast(e.message, true); }
    setBusy(false);
  };
  return (
    <Card title="Order status">
      <ol className="flow">{FLOW.map((s, i) => <li key={s} className={FLOW.indexOf(o.status) >= i ? 'on' : ''}>{ORDER_STATUSES[s]}</li>)}</ol>
      {next && !['cancelled', 'refunded', 'failed'].includes(o.status) && (o.payment_status === 'paid' || o.payment_status === 'cod' || o.payment_method !== 'stripe') ? (
        <button className="btn primary block" disabled={busy} onClick={() => save({ status: next })}>Mark as {ORDER_STATUSES[next]}</button>
      ) : null}
      <div className="row2">
        <Select label="Set status" value={f.status} onChange={(v) => setF({ ...f, status: v })} options={Object.entries(ORDER_STATUSES)} />
      </div>
      <Check label="Send the customer a message about this change" value={f.notify} onChange={(v) => setF({ ...f, notify: v })} help={f.status === 'shipped' && hasShipments ? 'Shipments send their own “on its way” message.' : 'E-mail / WhatsApp / SMS as set in Notifications.'} />
      <Area label="Internal note (only staff see it)" rows={2} value={f.note} onChange={(v) => setF({ ...f, note: v })} />
      <button className="btn" disabled={busy} onClick={() => save()}>Save</button>
    </Card>
  );
}

export function PaymentCard({ id, o, payments, statuses, stripe, reload }) {
  const toast = useToast();
  const [mode, setMode] = useState('');
  const [f, setF] = useState({ reference: '', amount: '', confirm: false, reason: '', restock: true });
  const [busy, setBusy] = useState(false);
  const charges = payments.filter((p) => p.kind === 'charge' && p.status === 'success').reduce((s, p) => s + Number(p.amount), 0);
  const refunds = payments.filter((p) => p.kind === 'refund' && p.status === 'success').reduce((s, p) => s + Number(p.amount), 0);
  const left = Math.max(0, charges - refunds);
  const act = async (body, ok) => { setBusy(true); try { const r = await call(`/orders/${id}`, body); toast(ok || 'Done'); setMode(''); reload(); return r; } catch (e) { toast(e.message, true); } finally { setBusy(false); } };
  const paid = ['paid', 'partially_refunded'].includes(o.payment_status);
  return (
    <Card title="Payment" actions={<Badge s={`pay-${o.payment_status || 'pending'}`} />}>
      <dl className="kv">
        <div><dt>Method</dt><dd>{o.payment_method === 'stripe' ? 'Card (Stripe)' : o.payment_method === 'cod' ? 'Cash on delivery' : 'Bank transfer / manual'}</dd></div>
        <div><dt>Amount</dt><dd>{fmt(o.total, o.currency)}</dd></div>
        {charges ? <div><dt>Received</dt><dd>{fmt(charges, o.currency)}</dd></div> : null}
        {refunds ? <div><dt>Refunded</dt><dd className="red">−{fmt(refunds, o.currency)}</dd></div> : null}
        {o.payment_ref ? <div><dt>Reference</dt><dd><code>{o.payment_ref}</code></dd></div> : null}
      </dl>
      {payments.length ? <table className="tbl mini"><tbody>{payments.map((p) => <tr key={p.id}><td>{p.kind === 'refund' ? 'Refund' : 'Payment'}<br /><small className="muted">{date(p.created_at)}</small></td><td><Badge s={p.status === 'success' ? 'paid' : 'failed'} label={p.status} /></td><td><small><code>{p.txn_id || '—'}</code>{p.by_admin ? <><br />{p.by_admin}</> : null}{p.note ? <><br /><span className="muted">{p.note}</span></> : null}</small></td><td className="r">{p.kind === 'refund' ? '−' : ''}{fmt(p.amount, p.currency)}</td></tr>)}</tbody></table> : <p className="muted small">No payment received yet.</p>}
      <div className="row wrap">
        {o.payment_status === 'pending' && o.payment_method === 'stripe' && stripe ? <button className="btn" disabled={busy} onClick={() => act({ action: 'check_payment' }, 'Checked with Stripe')}>Check payment with Stripe</button> : null}
        {['pending', 'failed', 'cod'].includes(o.payment_status) && o.payment_method !== 'stripe' ? <button className="btn primary" onClick={() => setMode(mode === 'paid' ? '' : 'paid')}>Confirm payment received…</button> : null}
        {paid && left > 0 ? <button className="btn danger ghost" onClick={() => setMode(mode === 'refund' ? '' : 'refund')}>Refund…</button> : null}
      </div>
      {mode === 'paid' ? (
        <div className="subform">
          <Input label="Bank transfer / receipt reference" value={f.reference} onChange={(v) => setF({ ...f, reference: v })} placeholder="e.g. UTR or bank reference" />
          <Input label={`Amount received (${o.currency}) – leave empty for the full total`} type="number" value={f.amount} onChange={(v) => setF({ ...f, amount: v })} placeholder={String(o.total)} />
          {Number(f.amount) > Number(o.total) + 0.01 ? <p className="err small">This is more than the order total ({fmt(o.total, o.currency)}). Check the number.</p> : null}
          <Check label="I checked my bank account / receipt and the money has arrived" value={f.confirm} onChange={(v) => setF({ ...f, confirm: v })} />
          <button className="btn primary" disabled={busy || !f.confirm || f.reference.trim().length < 3 || Number(f.amount) > Number(o.total) + 0.01} onClick={() => act({ action: 'mark_paid', reference: f.reference, amount: f.amount, confirm: f.confirm }, 'Payment recorded')}>Record payment</button>
          <p className="muted small">The order is confirmed, stock goes down, an invoice number is created and the customer gets the “payment received” message.</p>
        </div>
      ) : null}
      {mode === 'refund' ? (
        <div className="subform">
          <Input label={`Amount to refund (max ${fmt(left, o.currency)})`} type="number" value={f.amount} onChange={(v) => setF({ ...f, amount: v })} placeholder={left.toFixed(2)} />
          <Input label="Reason (the customer does not see it)" value={f.reason} onChange={(v) => setF({ ...f, reason: v })} />
          <Check label="Put the items back in stock (full refund only)" value={f.restock} onChange={(v) => setF({ ...f, restock: v })} />
          <button className="btn danger" disabled={busy} onClick={() => { if (confirm(`Refund ${f.amount || left.toFixed(2)} ${o.currency}?${o.payment_method === 'stripe' ? ' The money goes back to the card through Stripe.' : ' Remember to send the money back by bank.'}`)) act({ action: 'refund', amount: f.amount || left, reason: f.reason, restock: f.restock }, 'Refunded'); }}>Refund</button>
        </div>
      ) : null}
    </Card>
  );
}

export function InvoiceCard({ id, o, channels, reload }) {
  const toast = useToast();
  const [busy, setBusy] = useState('');
  const send = async (ch) => { setBusy(ch); try { await call(`/orders/${id}`, { action: 'send_invoice', channels: [ch] }); toast(`Invoice sent by ${ch === 'email' ? 'e-mail' : 'WhatsApp'}`); reload(); } catch (e) { toast(e.message, true); } setBusy(''); };
  const create = async () => { setBusy('c'); try { await call(`/orders/${id}`, { action: 'create_invoice' }); toast('Invoice number created'); reload(); } catch (e) { toast(e.message, true); } setBusy(''); };
  const url = `/api/admin/orders/${id}/invoice`;
  return (
    <Card title="Invoice" actions={o.invoice_number ? <code>{o.invoice_number}</code> : <span className="muted small">not issued yet</span>}>
      <div className="btngrid">
        <a className="btn" href={url} target="_blank" rel="noreferrer">Preview</a>
        <a className="btn" href={url} target="_blank" rel="noreferrer" onClick={(e) => { e.preventDefault(); const w = window.open(url, '_blank'); if (w) w.addEventListener('load', () => w.print()); }}>Print</a>
        <a className="btn" href={`${url}.pdf?dl=1`}>Download PDF</a>
        <button className="btn" disabled={!!busy} onClick={() => send('email')} title={channels.email ? '' : 'Set up e-mail (SMTP) first'}>{busy === 'email' ? 'Sending…' : 'E-mail to customer'}</button>
        <button className="btn" disabled={!!busy} onClick={() => send('whatsapp')} title={channels.whatsapp ? '' : 'Set up WhatsApp first'}>{busy === 'whatsapp' ? 'Sending…' : 'Send on WhatsApp'}</button>
        {!o.invoice_number ? <button className="btn ghost" disabled={!!busy} onClick={create}>Create invoice number now</button> : null}
      </div>
      {!o.invoice_number ? <p className="muted small">The invoice number is created automatically when the payment is confirmed. Before that the PDF is an “order summary”.</p> : null}
    </Card>
  );
}

const CH = { email: 'E-mail', whatsapp: 'WhatsApp', sms: 'SMS', admin: 'Admin' };
export function MessagesCard({ id, messages, events, reload }) {
  const toast = useToast();
  const [ev, setEv] = useState('');
  const resend = async () => { if (!window.confirm(`Send "${notifyEvents[ev] || ev}" to the customer again?`)) return; try { const r = await call(`/orders/${id}`, { action: 'resend', event: ev }); const bad = r.results.filter((x) => !x.ok); toast(bad.length ? bad.map((x) => `${x.channel}: ${x.error}`).join(' · ') : 'Sent', !!bad.length); reload(); } catch (e) { toast(e.message, true); } };
  return (
    <Card title="Messages to the customer">
      {messages.length ? <ul className="msglog">{messages.map((m) => <li key={m.id} className={m.status}><span className={`dot ${m.status}`} /><div><b>{events[m.event] || m.event.replace(/_/g, ' ')}</b> · {CH[m.channel]}<br /><small className="muted">{date(m.created_at)} · {m.recipient}{m.error ? ` · ${m.error}` : ''}</small></div></li>)}</ul> : <p className="muted small">No messages sent yet.</p>}
      <div className="row"><select value={ev} onChange={(e) => setEv(e.target.value)}><option value="">Send again…</option>{Object.entries(events).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select><button className="btn" disabled={!ev} onClick={resend}>Send</button></div>
    </Card>
  );
}
