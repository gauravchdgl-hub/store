// Which payment methods a customer sees (per country / currency), and PayPal (REST API v2, no package).
//
//   stripe  – cards, Apple Pay, Google Pay (Stripe Checkout)
//   klarna  – Klarna through your Stripe account (turn Klarna on in Stripe → Settings → Payment methods)
//   paypal  – PayPal Checkout (client ID + secret from developer.paypal.com → Apps & Credentials)
//   manual  – bank transfer, confirmed by you in the admin
//
// Each method has its own country list in Admin → Settings → Payments (empty = every country).
import { db, now } from './db.js';
import { setting, settings } from './store.js';
import { fail, readBody, json } from './util.js';
import { markPaid, markFailed, refundOrder } from './orders.js';

export const KLARNA_COUNTRIES = 'AT,BE,CH,CZ,DE,DK,ES,FI,FR,GB,GR,IE,IT,NL,NO,PL,PT,SE,US,CA,AU,NZ';
const KLARNA_CUR = ['EUR', 'GBP', 'USD', 'DKK', 'NOK', 'SEK', 'CHF', 'CZK', 'PLN', 'AUD', 'CAD', 'NZD', 'RON'];
export const PAYPAL_CUR = ['AUD', 'BRL', 'CAD', 'CNY', 'CZK', 'DKK', 'EUR', 'HKD', 'HUF', 'ILS', 'JPY', 'MYR', 'MXN', 'TWD', 'NZD', 'NOK', 'PHP', 'PLN', 'GBP', 'SGD', 'SEK', 'CHF', 'THB', 'USD'];
const PP_ZERO = ['HUF', 'JPY', 'TWD'];

const list = (v) => String(v || '').toUpperCase().split(/[\s,;]+/).filter(Boolean);
const inList = (v, c) => { const a = list(v); return !a.length || a.includes(String(c || '').toUpperCase()); };
export const paypalReady = () => !!(setting('paypal_client_id') && setting('paypal_secret'));

/** payment methods for this country + currency, in the order they are shown */
export function payMethods(ctx) {
  const s = settings();
  const c = ctx?.country, cur = String(ctx?.currency || '').toUpperCase();
  const out = [];
  if (s.stripe_secret && s.pay_stripe !== '0' && inList(s.pay_stripe_countries, c)) out.push({ id: 'stripe', label: 'Card', note: 'Visa, Mastercard, Amex, Apple Pay, Google Pay' });
  if (s.stripe_secret && s.pay_klarna === '1' && inList(s.pay_klarna_countries || KLARNA_COUNTRIES, c) && KLARNA_CUR.includes(cur)) out.push({ id: 'klarna', label: 'Klarna', note: 'Pay later or in instalments' });
  if (paypalReady() && s.pay_paypal !== '0' && inList(s.pay_paypal_countries, c) && PAYPAL_CUR.includes(cur)) out.push({ id: 'paypal', label: 'PayPal', note: 'Pay with your PayPal account or card' });
  if (s.manual_payment === '1' && inList(s.pay_manual_countries, c) && (!out.length || s.manual_with_online === '1')) out.push({ id: 'manual', label: 'Bank transfer', note: s.manual_payment_text || '' });
  return out;
}

// ---------- PayPal ----------
const ppBase = () => (setting('paypal_mode') === 'sandbox' ? 'https://api-m.sandbox.paypal.com' : 'https://api-m.paypal.com');
let tok = { key: '', v: '', exp: 0 };
async function ppToken() {
  const id = setting('paypal_client_id'), secret = setting('paypal_secret');
  if (!id || !secret) fail(400, 'PayPal is not set up (Settings → Payments).');
  const key = `${ppBase()}|${id}`;
  if (tok.key === key && tok.exp > Date.now() + 60e3) return tok.v;
  const r = await fetch(`${ppBase()}/v1/oauth2/token`, { method: 'POST', headers: { Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}`, 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=client_credentials', signal: AbortSignal.timeout(20000) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) fail(502, `PayPal login failed: ${j.error_description || j.error || `HTTP ${r.status}`}`);
  tok = { key, v: j.access_token, exp: Date.now() + (Number(j.expires_in) || 3000) * 1000 };
  return tok.v;
}
export async function pp(path, body, method = 'POST', headers = {}) {
  const r = await fetch(`${ppBase()}${path}`, { method, headers: { Authorization: `Bearer ${await ppToken()}`, 'Content-Type': 'application/json', Prefer: 'return=representation', ...headers }, body: method === 'GET' ? undefined : JSON.stringify(body || {}), signal: AbortSignal.timeout(30000) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const d = (j.details || []).map((x) => x.description || x.issue).filter(Boolean).join(' ');
    throw Object.assign(new Error(`PayPal: ${d || j.message || j.name || `HTTP ${r.status}`}`), { status: 502, body: j, issue: j.details?.[0]?.issue || j.name });
  }
  return j;
}
const ppAmount = (v, cur) => (PP_ZERO.includes(cur) ? String(Math.round(v)) : (Math.round(v * 100) / 100).toFixed(2));

/** create the PayPal order → URL where the customer approves the payment */
export async function paypalCheckout(order, t, ctx, base) {
  const cur = ctx.currency.toUpperCase();
  if (!PAYPAL_CUR.includes(cur)) fail(400, `PayPal does not take ${cur}.`);
  const j = await pp('/v2/checkout/orders', {
    intent: 'CAPTURE',
    purchase_units: [{ reference_id: order.number, custom_id: order.number, invoice_id: order.number, description: `Order ${order.number} – ${setting('store_name')}`.slice(0, 127), amount: { currency_code: cur, value: ppAmount(t.total, cur) } }],
    payment_source: { paypal: { experience_context: { brand_name: String(setting('store_name') || 'Store').slice(0, 127), user_action: 'PAY_NOW', shipping_preference: 'NO_SHIPPING', return_url: `${base}/paypal/return?o=${order.token}`, cancel_url: `${base}/paypal/return?o=${order.token}&cancel=1` } } },
  }, 'POST', { 'PayPal-Request-Id': `ds-${order.number}` });
  await db.update('orders', { payment_ref: j.id }, 'id = ?', [order.id]);
  const link = (j.links || []).find((l) => l.rel === 'payer-action' || l.rel === 'approve');
  if (!link) fail(502, 'PayPal did not give a payment link.');
  return link.href;
}

/** check a capture against the order (same currency, full amount) and mark it paid */
async function paidFromCapture(o, cap, via) {
  const cur = String(cap.amount?.currency_code || '').toUpperCase();
  const amt = Number(cap.amount?.value || 0);
  if (cur !== String(o.currency).toUpperCase() || amt + 0.01 < Number(o.total)) {
    await db.insert('order_events', { source: 'payment', order_id: o.id, kind: 'note', message: `PayPal capture ${cap.id} does not match the order (${cur} ${amt} vs ${o.currency} ${o.total}) – check it in PayPal.`, created_at: now() });
    return o;
  }
  return markPaid(o.number, cap.id, `Paid with PayPal (${cap.id})${via ? ` – ${via}` : ''}`, { provider: 'paypal', amount: amt, currency: cur, raw: { capture: cap.id, status: cap.status } });
}

/** customer came back from PayPal (or admin pressed "Check payment"): capture if approved, then verify */
export async function capturePaypal(o, via = '') {
  if (!o || o.payment_method !== 'paypal' || o.payment_status !== 'pending' || !o.payment_ref) return o;
  let j = await pp(`/v2/checkout/orders/${encodeURIComponent(o.payment_ref)}`, null, 'GET');
  if (j.status === 'APPROVED') {
    try { j = await pp(`/v2/checkout/orders/${encodeURIComponent(o.payment_ref)}/capture`, {}, 'POST', { 'PayPal-Request-Id': `cap-${o.payment_ref}` }); } catch (e) {
      if (e.issue === 'INSTRUMENT_DECLINED') return o; // customer can pick another funding source
      if (e.issue !== 'ORDER_ALREADY_CAPTURED') throw e;
      j = await pp(`/v2/checkout/orders/${encodeURIComponent(o.payment_ref)}`, null, 'GET');
    }
  }
  const cap = j.purchase_units?.[0]?.payments?.captures?.[0];
  if (j.status === 'COMPLETED' && cap?.status === 'COMPLETED') return paidFromCapture(o, cap, via);
  if (cap?.status === 'DECLINED' || cap?.status === 'FAILED') return markFailed(o.number, cap.id, 'PayPal payment declined');
  if (j.status === 'VOIDED') return markFailed(o.number, j.id, 'PayPal order voided');
  return o; // CREATED / PAYER_ACTION_REQUIRED / PENDING capture – the webhook finishes it
}

export async function paypalRefund(o, amt, reason) {
  if (!o.payment_ref) fail(400, 'No PayPal capture on this order.');
  const r = await pp(`/v2/payments/captures/${encodeURIComponent(o.payment_ref)}/refund`, { amount: { value: ppAmount(amt, o.currency), currency_code: o.currency }, note_to_payer: String(reason || 'Refund').slice(0, 255) }, 'POST', { 'PayPal-Request-Id': `rf-${o.number}-${Date.now()}` });
  if (!['COMPLETED', 'PENDING'].includes(r.status)) fail(502, `PayPal refund ${r.status || 'failed'}`);
  return r;
}

/** GET /paypal/return?o=<token> – capture and show the order */
export async function paypalReturn(req, res, query) {
  const o = await db.get('SELECT * FROM orders WHERE token = ?', [String(query.o || '')]);
  const go = (to) => { res.writeHead(302, { Location: to }); res.end(); };
  if (!o) return go('/');
  if (query.cancel) return go('/checkout?cancelled=1');
  try { await capturePaypal(o, 'customer returned'); } catch (e) { console.error('PayPal capture', o.number, e.message); }
  return go(`/orders/${o.token}?paid=1`);
}

/** POST /paypal/webhook – checked with PayPal (verify-webhook-signature) before anything is done */
export async function paypalWebhook(req, res) {
  const raw = (await readBody(req, 1024 * 1024)).toString('utf8');
  const hookId = setting('paypal_webhook_id');
  let ev; try { ev = JSON.parse(raw); } catch { return json(res, { error: 'bad json' }, 400); }
  if (!hookId || !paypalReady()) return json(res, { error: 'PayPal webhook not configured' }, 400);
  const h = (k) => String(req.headers[k] || '');
  try {
    const v = await pp('/v1/notifications/verify-webhook-signature', { auth_algo: h('paypal-auth-algo'), cert_url: h('paypal-cert-url'), transmission_id: h('paypal-transmission-id'), transmission_sig: h('paypal-transmission-sig'), transmission_time: h('paypal-transmission-time'), webhook_id: hookId, webhook_event: ev });
    if (v.verification_status !== 'SUCCESS') return json(res, { error: 'bad signature' }, 401);
  } catch (e) { console.error('PayPal webhook verify', e.message); return json(res, { error: 'verify failed' }, 401); }
  const r = ev.resource || {};
  try {
    if (ev.event_type === 'CHECKOUT.ORDER.APPROVED') {
      const o = await db.get("SELECT * FROM orders WHERE payment_method = 'paypal' AND payment_ref = ?", [r.id]);
      if (o) await capturePaypal(o, 'webhook');
    } else if (ev.event_type === 'PAYMENT.CAPTURE.COMPLETED') {
      const o = await db.get("SELECT * FROM orders WHERE payment_method = 'paypal' AND number = ?", [String(r.custom_id || r.invoice_id || '')]);
      if (o && o.payment_status === 'pending' && (o.payment_ref === r.supplementary_data?.related_ids?.order_id || o.payment_ref === r.id)) await paidFromCapture(o, r, 'webhook');
    } else if (ev.event_type === 'PAYMENT.CAPTURE.DENIED') {
      const o = await db.get("SELECT * FROM orders WHERE payment_method = 'paypal' AND number = ?", [String(r.custom_id || r.invoice_id || '')]);
      if (o && o.payment_status === 'pending') await markFailed(o.number, r.id, 'PayPal payment denied');
    } else if (ev.event_type === 'PAYMENT.CAPTURE.REFUNDED' || ev.event_type === 'PAYMENT.REFUND.COMPLETED' || ev.event_type === 'PAYMENT.CAPTURE.REVERSED') {
      // refunds made in the PayPal dashboard are copied to the order
      const capId = ((r.links || []).find((l) => l.rel === 'up')?.href || '').split('/').pop();
      const o = capId ? await db.get("SELECT * FROM orders WHERE payment_method = 'paypal' AND payment_ref = ?", [capId]) : null;
      if (o && r.id && r.amount?.value) await refundOrder(o, { amount: Number(r.amount.value), reason: 'Refunded in PayPal', providerRefund: { id: r.id } }).catch(() => {});
    }
  } catch (e) { console.error('PayPal webhook', ev.event_type, e.message); }
  json(res, { ok: true });
}

/** Settings → "Test PayPal" */
export async function testPaypal() {
  tok = { key: '', v: '', exp: 0 };
  await ppToken();
  return { ok: true, message: `PayPal ${setting('paypal_mode') === 'sandbox' ? 'sandbox' : 'live'} login works.` };
}
