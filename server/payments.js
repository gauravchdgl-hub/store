// Which payment methods a customer sees (per country / currency), and PayPal (REST API v2, no package).
//
//   stripe  – cards, Apple Pay, Google Pay (Stripe Checkout)
//   klarna  – Klarna through your Stripe account (turn Klarna on in Stripe → Settings → Payment methods)
//   paypal  – PayPal Checkout (client ID + secret from developer.paypal.com → Apps & Credentials)
//   cashfree – Cashfree Payments (UPI, cards, net banking, wallets; App ID + Secret key from the Cashfree dashboard)
//   manual  – bank transfer, confirmed by you in the admin
//
// Each method has its own country list in Admin → Settings → Payments (empty = every country).
import crypto from 'node:crypto';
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
export const cashfreeReady = () => !!(setting('cashfree_app_id') && setting('cashfree_secret'));
const cfCurrencies = () => { const l = list(setting('cashfree_currencies') || 'INR'); return l.length ? l : ['INR']; };
export const paypalReady = () => !!(setting('paypal_client_id') && setting('paypal_secret'));

/** payment methods for this country + currency, in the order they are shown */
export function payMethods(ctx) {
  const s = settings();
  const c = ctx?.country, cur = String(ctx?.currency || '').toUpperCase();
  const out = [];
  if (s.stripe_secret && s.pay_stripe !== '0' && inList(s.pay_stripe_countries, c)) out.push({ id: 'stripe', label: 'Card', note: 'Visa, Mastercard, Amex, Apple Pay, Google Pay' });
  if (s.stripe_secret && s.pay_klarna === '1' && inList(s.pay_klarna_countries || KLARNA_COUNTRIES, c) && KLARNA_CUR.includes(cur)) out.push({ id: 'klarna', label: 'Klarna', note: 'Pay later or in instalments' });
  if (paypalReady() && s.pay_paypal !== '0' && inList(s.pay_paypal_countries, c) && PAYPAL_CUR.includes(cur)) out.push({ id: 'paypal', label: 'PayPal', note: 'Pay with your PayPal account or card' });
  if (cashfreeReady() && s.pay_cashfree !== '0' && inList(s.pay_cashfree_countries, c) && cfCurrencies().includes(cur)) out.push({ id: 'cashfree', label: 'UPI / Cards / Net banking', note: 'Pay securely with Cashfree – UPI, cards, net banking, wallets' });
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


// ---------- Cashfree (Payments Gateway REST API v2023-08-01, no package) ----------
// Flow: create order -> customer pays on Cashfree's page (opened by their JS SDK from /cashfree/pay) ->
// back to /cashfree/return and a signed webhook. Both only ask Cashfree "is this order PAID?" – nothing is trusted from the browser.
const CF_VERSION = '2023-08-01';
/** key prefix decides the environment (cfsk_ma_test_ = sandbox, cfsk_ma_prod_ = production); otherwise the Mode setting */
export const cashfreeMode = () => {
  const sk = String(setting('cashfree_secret') || '');
  if (/^cfsk_ma_test_/i.test(sk)) return 'sandbox';
  if (/^cfsk_ma_prod_/i.test(sk)) return 'production';
  return setting('cashfree_mode') === 'sandbox' ? 'sandbox' : 'production';
};
const cfBase = () => (cashfreeMode() === 'sandbox' ? 'https://sandbox.cashfree.com/pg' : 'https://api.cashfree.com/pg');
export async function cf(path, body, method = 'POST') {
  const id = String(setting('cashfree_app_id') || '').trim(), secret = String(setting('cashfree_secret') || '').trim();
  if (!id || !secret) fail(400, 'Cashfree is not set up (Settings → Payments).');
  const r = await fetch(`${cfBase()}${path}`, { method, headers: { 'Content-Type': 'application/json', 'x-api-version': CF_VERSION, 'x-client-id': id, 'x-client-secret': secret }, body: method === 'GET' || body == null ? undefined : JSON.stringify(body), signal: AbortSignal.timeout(30000) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(`Cashfree: ${j.message || j.code || `HTTP ${r.status}`}`), { status: r.status, code: j.code, body: j });
  return j;
}
const cfId = (v) => String(v || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 45);
const up = (v) => String(v || '').toUpperCase();

/** create the Cashfree order → page of ours that opens Cashfree's checkout */
export async function cashfreeCheckout(order, t, ctx, base, cust = {}) {
  const cur = up(ctx.currency);
  if (!cfCurrencies().includes(cur)) fail(400, `Cashfree does not take ${cur} on this store.`);
  const cfOrder = cfId(order.number);
  const digits = String(cust.phone || '').replace(/\D/g, '');
  const j = await cf('/orders', {
    order_id: cfOrder,
    order_amount: Math.round(Number(t.total) * 100) / 100,
    order_currency: cur,
    customer_details: {
      customer_id: 'c' + crypto.createHash('sha1').update(String(order.email || cust.email || order.number).toLowerCase()).digest('hex').slice(0, 24),
      customer_email: String(order.email || cust.email || '').slice(0, 100),
      customer_phone: digits.length >= 10 ? digits.slice(-10) : '9999999999', // Cashfree needs a 10-digit number
      customer_name: String(cust.name || 'Customer').trim().slice(0, 100) || 'Customer',
    },
    order_meta: { return_url: `${base}/cashfree/return?o=${order.token}`, notify_url: `${base}/cashfree/webhook` },
    order_note: `Order ${order.number} – ${setting('store_name') || 'Store'}`.slice(0, 200),
    order_expiry_time: new Date(Date.now() + 2 * 3600e3).toISOString(),
  });
  if (!j.payment_session_id) fail(502, 'Cashfree did not give a payment session.');
  await db.update('orders', { payment_ref: cfOrder }, 'id = ?', [order.id]);
  return `/cashfree/pay?o=${order.token}&s=${encodeURIComponent(j.payment_session_id)}`;
}

/** ask Cashfree whether the order is paid (return page, webhook, admin "Check payment") and mark it paid / failed */
export async function checkCashfree(o, via = '') {
  if (!o || o.payment_method !== 'cashfree' || o.payment_status !== 'pending' || !o.payment_ref) return o;
  const co = await cf(`/orders/${encodeURIComponent(o.payment_ref)}`, null, 'GET');
  if (co.order_status === 'PAID') {
    const cur = up(co.order_currency), amt = Number(co.order_amount || 0);
    if (cur !== up(o.currency) || amt + 0.01 < Number(o.total)) {
      await db.insert('order_events', { source: 'payment', order_id: o.id, kind: 'note', message: `Cashfree order ${o.payment_ref} does not match the order (${cur} ${amt} vs ${o.currency} ${o.total}) – check it in Cashfree.`, created_at: now() });
      return o;
    }
    let pid = '';
    try { const pays = await cf(`/orders/${encodeURIComponent(o.payment_ref)}/payments`, null, 'GET'); pid = ((Array.isArray(pays) ? pays : []).find((x) => x.payment_status === 'SUCCESS') || {}).cf_payment_id || ''; } catch { /* the id is only for the note */ }
    return markPaid(o.number, o.payment_ref, `Paid with Cashfree${pid ? ` (payment ${pid})` : ''}${via ? ` – ${via}` : ''}`, { provider: 'cashfree', amount: amt, currency: cur, raw: { order: o.payment_ref, payment: String(pid), status: co.order_status } });
  }
  if (co.order_status === 'EXPIRED' || co.order_status === 'TERMINATED') return markFailed(o.number, o.payment_ref, `Cashfree order ${String(co.order_status).toLowerCase()}`);
  return o;
}

export async function cashfreeRefund(o, amt, reason) {
  if (!o.payment_ref) fail(400, 'No Cashfree order on this order.');
  const rid = cfId(`rf_${o.number}_${Date.now()}`);
  const r = await cf(`/orders/${encodeURIComponent(o.payment_ref)}/refunds`, { refund_amount: Math.round(Number(amt) * 100) / 100, refund_id: rid, refund_note: String(reason || 'Refund').replace(/[^\w .,-]/g, ' ').trim().slice(0, 100).padEnd(3, '.') }, 'POST');
  if (!['SUCCESS', 'PENDING', 'ONHOLD'].includes(r.refund_status)) fail(502, `Cashfree refund ${r.refund_status || 'failed'}`);
  return { ...r, id: String(r.cf_refund_id || rid) };
}

/** GET /cashfree/pay?o=<token>&s=<payment session> – small page that opens Cashfree's checkout */
export async function cashfreePay(req, res, query) {
  const o = await db.get('SELECT * FROM orders WHERE token = ?', [String(query.o || '')]);
  const sid = String(query.s || '');
  const go = (to) => { res.writeHead(302, { Location: to }); res.end(); };
  if (!o) return go('/');
  if (o.payment_method !== 'cashfree' || o.payment_status !== 'pending' || !/^[A-Za-z0-9_=.-]{10,600}$/.test(sid)) return go(`/orders/${o.token}`);
  const esc = (v) => String(v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const js = JSON.stringify({ s: sid, m: cashfreeMode(), back: '/checkout?cancelled=1' }).replace(/</g, '\\u003c');
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' });
  res.end(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Secure payment – ${esc(setting('store_name') || 'Store')}</title><style>body{font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;background:#f7f7f8;color:#222;text-align:center}.b{padding:24px}.s{width:34px;height:34px;border:4px solid #ddd;border-top-color:#031B3D;border-radius:50%;animation:r 1s linear infinite;margin:0 auto 16px}@keyframes r{to{transform:rotate(360deg)}}a{color:#031B3D}</style></head><body><div class="b"><div class="s"></div><p id="m">Opening secure payment page…</p><noscript><p>Please enable JavaScript to pay.</p></noscript></div><script src="https://sdk.cashfree.com/js/v3/cashfree.js"></script><script>var C=${js};try{Cashfree({mode:C.m}).checkout({paymentSessionId:C.s,redirectTarget:"_self"})}catch(e){document.getElementById("m").innerHTML='The payment page could not be opened. <a href="'+C.back+'">Go back to checkout</a>'}</script></body></html>`);
}

/** GET /cashfree/return?o=<token> – customer came back from Cashfree: ask Cashfree, then show the order */
export async function cashfreeReturn(req, res, query) {
  const o = await db.get('SELECT * FROM orders WHERE token = ?', [String(query.o || '')]);
  const go = (to) => { res.writeHead(302, { Location: to }); res.end(); };
  if (!o) return go('/');
  let r = o;
  try { r = (await checkCashfree(o, 'customer returned')) || o; } catch (e) { console.error('Cashfree check', o.number, e.message); }
  if (r.payment_status === 'failed') return go('/checkout?cancelled=1');
  return go(`/orders/${o.token}?paid=1`);
}

/** POST /cashfree/webhook – signature (HMAC-SHA256 of timestamp + body, base64) is checked, then Cashfree is asked directly */
export async function cashfreeWebhook(req, res) {
  const raw = (await readBody(req, 1024 * 1024)).toString('utf8');
  const secret = String(setting('cashfree_secret') || '').trim();
  if (!secret) return json(res, { error: 'Cashfree webhook not configured' }, 400);
  const ts = String(req.headers['x-webhook-timestamp'] || ''), sig = String(req.headers['x-webhook-signature'] || '');
  const want = Buffer.from(crypto.createHmac('sha256', secret).update(ts + raw).digest('base64')), got = Buffer.from(sig);
  if (!sig || want.length !== got.length || !crypto.timingSafeEqual(want, got)) return json(res, { error: 'bad signature' }, 401);
  let ev; try { ev = JSON.parse(raw); } catch { return json(res, { error: 'bad json' }, 400); }
  try {
    const d = ev.data || {};
    const id = d.order?.order_id || d.refund?.order_id;
    const o = id ? await db.get("SELECT * FROM orders WHERE payment_method = 'cashfree' AND payment_ref = ?", [String(id)]) : null;
    if (o && /REFUND/i.test(String(ev.type)) && d.refund?.refund_status === 'SUCCESS' && d.refund.cf_refund_id) {
      // refunds made in the Cashfree dashboard are copied to the order
      await refundOrder(o, { amount: Number(d.refund.refund_amount), reason: 'Refunded in Cashfree', providerRefund: { id: String(d.refund.cf_refund_id) } }).catch(() => {});
    } else if (o) await checkCashfree(o, 'webhook');
  } catch (e) { console.error('Cashfree webhook', ev?.type, e.message); }
  return json(res, { ok: true });
}

/** Settings → "Save & test Cashfree": looks up an order that does not exist – 404 means the keys work */
export async function testCashfree() {
  if (!cashfreeReady()) fail(400, 'Add the Cashfree App ID and Secret key first.');
  const mode = cashfreeMode() === 'sandbox' ? 'sandbox (test)' : 'live';
  try { await cf('/orders/ds_key_test_0000', null, 'GET'); } catch (e) {
    if (e.status === 404 || e.code === 'order_not_found') return { ok: true, message: `Cashfree ${mode} keys work.` };
    if (e.status === 401) fail(400, `Cashfree rejected these keys on the ${mode} server. Test keys go with Sandbox, Live keys with Production – both from the same Cashfree account.`);
    if (e.status === 403) fail(400, `Cashfree blocked the request (${e.message}). If you use IP whitelisting in the Cashfree dashboard, allow this server's IP.`);
    throw e;
  }
  return { ok: true, message: `Cashfree ${mode} keys work.` };
}
