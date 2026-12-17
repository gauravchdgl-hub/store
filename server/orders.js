// Orders: create from cart, Stripe payment, mark paid, stock, emails, Meta Conversions API.
import crypto from 'node:crypto';
import tls from 'node:tls';
import net from 'node:net';
import { db, now } from './db.js';
import { setting, settings, money } from './store.js';
import { sha256, randomId, esc, fail } from './util.js';
import { config } from './config.js';
import { attributeOrder } from './analytics.js';
import { notify, notifyLater } from './notify.js';
import { assignInvoice, invoicePdfFor } from './invoice.js';

export { ORDER_STATUSES, PAYMENT_STATUSES } from '../src/shared/order-status.js';
const ZERO_DECIMAL = new Set(['JPY', 'KRW', 'VND', 'CLP', 'XAF', 'XOF']);

export async function createOrder({ cart, t, ctx, addr, email, phone, note, customerId, req, cookies, visitSid, pay }) {
  // pay = method chosen at checkout (stripe / klarna / paypal / cashfree / manual); older callers: Stripe when set up
  const method = pay || (setting('stripe_secret') ? 'stripe' : 'manual');
  const online = ['stripe', 'klarna', 'paypal', 'cashfree'].includes(method);
  if (!t.lines.length) fail(400, 'Your cart is empty.');
  const prefix = setting('order_prefix', 'DS');
  const number = `${prefix}${Date.now().toString(36).toUpperCase().slice(-6)}${crypto.randomBytes(1).toString('hex').toUpperCase()}`;
  const token = randomId(32);
  const orderId = await db.tx(async (tx) => {
    const id = await db.insert('orders', {
      number, token, customer_id: customerId || null, email: email.toLowerCase(), phone: phone || null, status: online ? 'pending' : 'new', payment_status: 'pending', country: ctx.country, currency: ctx.currency,
      fx_rate: ctx.fx, subtotal: t.subtotal, discount: t.discount, shipping: t.shipping, tax: t.tax, total: t.total, total_base: Math.round((t.total / ctx.fx) * 100) / 100,
      tax_included: ctx.taxIncluded ? 1 : 0, discount_code: t.code || null, shipping_method: t.methodName || null, shipping_address: JSON.stringify(addr), note: note || null,
      payment_method: method === 'klarna' ? 'stripe' : method, ip: req.socket.remoteAddress, user_agent: String(req.headers['user-agent'] || '').slice(0, 250),
      fbp: cookies._fbp || null, fbc: cookies._fbc || null, visit_sid: /^[A-Za-z0-9_-]{12,40}$/.test(String(visitSid || '')) ? visitSid : null, created_at: now(),
    }, tx);
    for (const l of t.lines) await db.insert('order_items', { order_id: id, product_id: l.productId, variant_id: l.variantId, title: l.title, variant_title: l.variant, sku: l.sku, image: l.image, qty: l.qty, price: l.unit, tax_rate: l.rate, total: l.total }, tx);
    await db.insert('order_events', { source: 'customer', order_id: id, kind: 'created', message: `Order placed${method === 'klarna' ? ' – customer chose Klarna' : method === 'paypal' ? ' – customer chose PayPal' : method === 'cashfree' ? ' – customer chose Cashfree' : ''}`, created_at: now() }, tx);
    return id;
  });
  return { id: orderId, number, token };
}

// ---------- Stripe (REST API, no package) ----------
export async function stripe(path, params, method = 'POST') {
  const body = new URLSearchParams();
  const add = (k, v) => { if (v == null) return; if (typeof v === 'object') for (const [kk, vv] of Object.entries(v)) add(`${k}[${kk}]`, vv); else body.append(k, String(v)); };
  for (const [k, v] of Object.entries(params || {})) add(k, v);
  const r = await fetch(`https://api.stripe.com/v1/${path}`, { method, headers: { Authorization: `Bearer ${setting('stripe_secret')}`, 'Content-Type': 'application/x-www-form-urlencoded' }, body: method === 'GET' ? undefined : body });
  const j = await r.json();
  if (j.error) throw Object.assign(new Error(j.error.message), { status: 400 });
  return j;
}
const minor = (v, cur) => (ZERO_DECIMAL.has(cur) ? Math.round(v) : Math.round(v * 100));

export async function stripeCheckout(order, t, ctx, base, { only } = {}) {
  const cur = ctx.currency.toLowerCase();
  // one line per product so the Stripe dashboard shows what was bought; discount/shipping/tax as their own lines
  const params = {
    mode: 'payment', customer_email: order.email, client_reference_id: order.number,
    success_url: `${base}/orders/${order.token}?paid=1`, cancel_url: `${base}/checkout?cancelled=1`,
    'metadata[order]': order.number, 'payment_intent_data[metadata][order]': order.number,
  };
  if (only) params['payment_method_types[0]'] = only; // e.g. Klarna only (must be switched on in the Stripe dashboard)
  const items = [];
  const discountFactor = t.subtotal > 0 ? (t.subtotal - t.discount) / t.subtotal : 1;
  for (const l of t.lines) items.push({ name: l.title + (l.variant ? ` – ${l.variant}` : ''), amount: l.total * discountFactor, image: l.image });
  if (t.shipping) items.push({ name: 'Shipping', amount: t.shipping });
  if (!ctx.taxIncluded && t.tax) items.push({ name: t.taxLabel, amount: t.tax });
  // amounts must add up to the order total exactly
  let sum = items.reduce((s, x) => s + minor(x.amount, ctx.currency), 0);
  const want = minor(t.total, ctx.currency);
  items[0].fix = want - sum;
  items.forEach((x, i) => {
    params[`line_items[${i}][quantity]`] = 1;
    params[`line_items[${i}][price_data][currency]`] = cur;
    params[`line_items[${i}][price_data][unit_amount]`] = minor(x.amount, ctx.currency) + (x.fix || 0);
    params[`line_items[${i}][price_data][product_data][name]`] = x.name.slice(0, 250);
    if (x.image && /^https:/.test(x.image)) params[`line_items[${i}][price_data][product_data][images][0]`] = x.image;
  });
  const s = await stripe('checkout/sessions', params);
  await db.update('orders', { payment_ref: s.id }, 'id = ?', [order.id]);
  return s.url;
}

export function verifyStripe(raw, header) {
  const secret = setting('stripe_webhook');
  if (!secret || !header) return false;
  const parts = Object.fromEntries(String(header).split(',').map((x) => x.split('=')));
  if (!parts.t || !parts.v1 || Math.abs(Date.now() / 1000 - Number(parts.t)) > 600) return false;
  const sig = crypto.createHmac('sha256', secret).update(`${parts.t}.${raw}`).digest('hex');
  return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(String(parts.v1).padEnd(sig.length).slice(0, sig.length)));
}

/** Payment VERIFIED (Stripe webhook / Stripe API check, or a person confirmed a bank transfer with its reference)
 *  → payment status paid, order confirmed, stock down, invoice number, messages, Meta Purchase (once).
 *  Never call this without a real payment proof. */
export async function markPaid(number, ref, note, { provider, amount, currency, raw, by } = {}) {
  const o = await db.get('SELECT * FROM orders WHERE number = ?', [number]);
  if (!o) return null;
  if (['paid', 'refunded', 'partially_refunded'].includes(o.payment_status)) return o; // already done (webhooks can arrive twice)
  // only online payments wait in "pending" without a confirmation e-mail – every other order already got "order received"
  const wasPlaced = !['pending', 'failed'].includes(o.status);
  const next = ['new', 'pending', 'failed'].includes(o.status) ? 'confirmed' : o.status;
  await db.tx(async (tx) => {
    await db.update('orders', { status: next, payment_status: 'paid', paid_at: now(), payment_ref: ref || o.payment_ref }, 'id = ?', [o.id], tx);
    if (!o.paid_at) {
      for (const i of await tx.all('SELECT * FROM order_items WHERE order_id = ?', [o.id])) {
        await tx.run('UPDATE variants SET stock = stock - ? WHERE id = ? AND track = 1', [i.qty, i.variant_id]);
        await tx.run('UPDATE products SET sold = sold + ? WHERE id = ?', [i.qty, i.product_id]);
        await tx.run('UPDATE products SET available = (SELECT CASE WHEN COUNT(*) > 0 THEN 1 ELSE 0 END FROM variants v WHERE v.product_id = ? AND (v.track = 0 OR v.continue_selling = 1 OR v.stock > 0)) WHERE id = ?', [i.product_id, i.product_id]);
      }
      if (o.discount_code) await tx.run('UPDATE discounts SET used = used + 1 WHERE code = ?', [o.discount_code]);
      if (o.customer_id) await tx.run('UPDATE customers SET orders_count = orders_count + 1, total_spent = total_spent + ? WHERE id = ?', [o.total_base, o.customer_id]);
    }
    await db.insert('payments', { order_id: o.id, provider: provider || o.payment_method || 'stripe', kind: 'charge', status: 'success', amount: amount ?? o.total, currency: currency || o.currency, txn_id: ref || o.payment_ref || null, note: note || null, raw: raw ? JSON.stringify(raw).slice(0, 8000) : null, by_admin: by || null, created_at: now() }, tx);
    await db.insert('order_events', { source: 'payment', order_id: o.id, kind: 'paid', message: note || 'Payment received', created_at: now() }, tx);
    if (next !== o.status) await db.insert('order_events', { source: 'payment', order_id: o.id, kind: next, message: 'Order confirmed', created_at: now() }, tx);
  });
  await assignInvoice(o.id);
  const paid = await db.get('SELECT * FROM orders WHERE id = ?', [o.id]);
  (async () => {
    const pdf = await invoicePdfFor(paid).catch(() => null);
    const att = pdf ? [{ filename: `Invoice-${paid.invoice_number || paid.number}.pdf`, type: 'application/pdf', content: pdf }] : [];
    if (wasPlaced) await notify('payment_received', { order: paid, attachments: att });
    else { await notify('order_placed', { order: paid, attachments: att }); await notify('payment_received', { order: paid, only: ['admin'] }); }
  })().catch((e) => console.error('order messages', e.message));
  metaEvent('Purchase', paid, null).catch((e) => console.error('capi', e.message));
  attributeOrder(paid);
  // Settings → ShipGlobal → "send automatically when paid"
  import('./shipglobal.js').then((m) => m.autoSend(paid)).catch((e) => console.error('ShipGlobal auto', e.message));
  return paid;
}

/** online payment failed or expired – nothing was charged */
export async function markFailed(number, ref, reason) {
  const o = await db.get('SELECT * FROM orders WHERE number = ?', [number]);
  if (!o || o.payment_status !== 'pending') return o;
  await db.update('orders', { payment_status: 'failed', status: o.status === 'pending' ? 'failed' : o.status }, 'id = ?', [o.id]);
  await db.insert('payments', { order_id: o.id, provider: o.payment_method || 'stripe', kind: 'charge', status: 'failed', amount: o.total, currency: o.currency, txn_id: ref || o.payment_ref || null, note: String(reason || '').slice(0, 500), created_at: now() });
  await db.insert('order_events', { source: 'payment', order_id: o.id, kind: 'failed', message: reason || 'Payment failed', created_at: now() });
  const f = await db.get('SELECT * FROM orders WHERE id = ?', [o.id]);
  notifyLater('payment_failed', { order: f });
  return f;
}

/** ask Stripe directly whether a Checkout session is paid (used when the customer comes back, and by the admin "Check payment" button) */
export async function verifyStripeOrder(o) {
  if (!setting('stripe_secret') || !o || o.payment_status !== 'pending' || !/^cs_/.test(o.payment_ref || '')) return o;
  const ses = await stripe(`checkout/sessions/${encodeURIComponent(o.payment_ref)}`, null, 'GET');
  if ((ses.metadata?.order || ses.client_reference_id) !== o.number) return o;
  if (ses.payment_status === 'paid') return markPaid(o.number, ses.payment_intent || ses.id, `Paid with Stripe (${ses.payment_intent || ses.id}) – checked with Stripe`, { provider: 'stripe', amount: minorBack(ses.amount_total, ses.currency), currency: String(ses.currency || '').toUpperCase() });
  if (ses.status === 'expired') return markFailed(o.number, ses.id, 'Stripe checkout expired');
  return o;
}
const minorBack = (v, cur) => (ZERO_DECIMAL.has(String(cur).toUpperCase()) ? Number(v) : Number(v) / 100);

/** refund all or part of an order. Stripe orders are refunded through Stripe; others are recorded (you pay back by bank). */
export async function refundOrder(o, { amount, reason, by, restock = true, providerRefund } = {}) {
  const paidSum = Number(await db.val("SELECT COALESCE(SUM(amount),0) FROM payments WHERE order_id = ? AND kind = 'charge' AND status = 'success'", [o.id]));
  const refunded = Number(await db.val("SELECT COALESCE(SUM(amount),0) FROM payments WHERE order_id = ? AND kind = 'refund' AND status = 'success'", [o.id]));
  const left = Math.round((paidSum - refunded) * 100) / 100;
  if (!(o.payment_status === 'paid' || o.payment_status === 'partially_refunded') || left <= 0) fail(400, 'There is no payment left to refund on this order.');
  const amt = Math.round(Math.min(left, Number(amount) > 0 ? Number(amount) : left) * 100) / 100;
  let txn = providerRefund?.id || null;
  if (!providerRefund && o.payment_method === 'stripe' && /^pi_/.test(o.payment_ref || '') && setting('stripe_secret')) {
    const r = await stripe('refunds', { payment_intent: o.payment_ref, amount: minor(amt, o.currency), 'metadata[order]': o.number });
    txn = r.id;
  }
  if (!providerRefund && o.payment_method === 'paypal' && o.payment_ref) {
    const { paypalRefund, paypalReady } = await import('./payments.js');
    if (paypalReady()) txn = (await paypalRefund(o, amt, reason)).id;
  }
  if (!providerRefund && o.payment_method === 'cashfree' && o.payment_ref) {
    const { cashfreeRefund, cashfreeReady } = await import('./payments.js');
    if (cashfreeReady()) txn = (await cashfreeRefund(o, amt, reason)).id;
  }
  if (txn && await db.val("SELECT COUNT(*) FROM payments WHERE kind = 'refund' AND txn_id = ?", [txn])) return o;
  const full = amt >= left;
  await db.insert('payments', { order_id: o.id, provider: o.payment_method || 'manual', kind: 'refund', status: 'success', amount: amt, currency: o.currency, txn_id: txn, note: String(reason || '').slice(0, 500) || null, by_admin: by || null, created_at: now() });
  await db.update('orders', { payment_status: full ? 'refunded' : 'partially_refunded', ...(full ? { status: 'refunded' } : {}) }, 'id = ?', [o.id]);
  await db.insert('order_events', { source: 'payment', order_id: o.id, kind: full ? 'refunded' : 'note', message: `Refunded ${o.currency} ${amt.toFixed(2)}${txn ? ` (${txn})` : ''}${by ? ` – ${by}` : ''}`, created_at: now() });
  if (full && restock && o.paid_at) await restockOrder(o.id);
  const r = await db.get('SELECT * FROM orders WHERE id = ?', [o.id]);
  const cur = await db.get('SELECT symbol FROM currencies WHERE code = ?', [o.currency]);
  notifyLater('order_refunded', { order: r, vars: { refund_amount: `${cur?.symbol || o.currency + ' '}${amt.toFixed(2)}` } });
  return r;
}
export async function restockOrder(orderId) {
  for (const i of await db.all('SELECT * FROM order_items WHERE order_id = ?', [orderId])) {
    await db.run('UPDATE variants SET stock = stock + ? WHERE id = ? AND track = 1', [i.qty, i.variant_id]);
    if (i.product_id) await db.run('UPDATE products SET sold = CASE WHEN sold >= ? THEN sold - ? ELSE 0 END, available = (SELECT CASE WHEN COUNT(*) > 0 THEN 1 ELSE 0 END FROM variants v WHERE v.product_id = ? AND (v.track = 0 OR v.continue_selling = 1 OR v.stock > 0)) WHERE id = ?', [i.qty, i.qty, i.product_id, i.product_id]);
  }
}

// ---------- Meta Conversions API (server side, deduplicated with the browser Pixel by event_id) ----------
export async function metaEvent(name, order, extra) {
  const pixel = setting('meta_pixel_id'), token = setting('meta_capi_token');
  if (!pixel || !token) return;
  const a = order ? JSON.parse(order.shipping_address || '{}') : {};
  const norm = (s) => String(s || '').trim().toLowerCase();
  const ud = order ? {
    em: [sha256(norm(order.email))], ph: order.phone ? [sha256(String(order.phone).replace(/\D/g, ''))] : undefined,
    fn: a.first_name ? [sha256(norm(a.first_name))] : undefined, ln: a.last_name ? [sha256(norm(a.last_name))] : undefined,
    ct: a.city ? [sha256(norm(a.city).replace(/\s/g, ''))] : undefined, zp: a.zip ? [sha256(norm(a.zip).replace(/\s/g, ''))] : undefined,
    country: [sha256(norm(order.country))], client_ip_address: order.ip || undefined, client_user_agent: order.user_agent || undefined,
    fbp: order.fbp || undefined, fbc: order.fbc || undefined, external_id: order.customer_id ? [sha256(String(order.customer_id))] : undefined,
  } : extra.user_data;
  const items = order ? await db.all('SELECT product_id, qty, price FROM order_items WHERE order_id = ?', [order.id]) : [];
  const ev = {
    event_name: name, event_time: Math.floor(Date.now() / 1000), action_source: 'website', event_id: order ? `${name}-${order.number}` : extra.event_id,
    event_source_url: extra?.url || `${setting('public_url') || config.publicUrl}/`, user_data: ud,
    custom_data: order ? { currency: order.currency, value: Number(order.total), content_type: 'product', contents: items.map((i) => ({ id: String(i.product_id), quantity: i.qty, item_price: Number(i.price) })), order_id: order.number } : extra.custom_data,
  };
  const body = { data: [ev] };
  if (setting('meta_test_code')) body.test_event_code = setting('meta_test_code');
  const r = await fetch(`https://graph.facebook.com/v21.0/${pixel}/events?access_token=${encodeURIComponent(token)}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) console.error('Meta CAPI', r.status, await r.text());
}

// ---------- e-mail (plain SMTP over TLS, works with Hostinger mail, Gmail app passwords, Zoho, etc.) ----------
export async function sendMail(to, subject, html, { attachments = [], replyTo = '' } = {}) {
  const s = settings();
  if (!s.smtp_host || !s.smtp_user || !s.smtp_pass) return false;
  const port = Number(s.smtp_port || 465);
  const from = s.smtp_from || s.smtp_user;
  const sock = await new Promise((ok, bad) => {
    const c = port === 465 ? tls.connect({ host: s.smtp_host, port, servername: s.smtp_host }, () => ok(c)) : net.connect({ host: s.smtp_host, port }, () => ok(c));
    c.once('error', bad); c.setTimeout(20000, () => c.destroy(new Error('SMTP timeout')));
  });
  let conn = sock, buf = '';
  const read = () => new Promise((ok, bad) => {
    const done = () => { conn.off('data', on); conn.off('error', bad); };
    const on = (d) => { buf += d.toString(); const lines = buf.split('\r\n').filter(Boolean); const last = lines[lines.length - 1]; if (last && /^\d{3} /.test(last)) { done(); const r = buf; buf = ''; Number(r.slice(0, 3)) >= 400 ? bad(new Error(r.trim())) : ok(r); } };
    conn.on('data', on); conn.once('error', bad);
  });
  const cmd = async (c) => { conn.write(c + '\r\n'); return read(); };
  await read();
  await cmd(`EHLO ${s.smtp_host}`);
  if (port !== 465) { await cmd('STARTTLS'); conn = tls.connect({ socket: sock, servername: s.smtp_host }); await new Promise((ok) => conn.once('secureConnect', ok)); await cmd(`EHLO ${s.smtp_host}`); }
  await cmd('AUTH LOGIN'); await cmd(Buffer.from(s.smtp_user).toString('base64')); await cmd(Buffer.from(s.smtp_pass).toString('base64'));
  await cmd(`MAIL FROM:<${from.replace(/.*</, '').replace(/>.*/, '')}>`);
  for (const r of [].concat(to)) await cmd(`RCPT TO:<${r}>`);
  await cmd('DATA');
  const b64 = (buf) => Buffer.from(buf).toString('base64').replace(/.{76}/g, '$&\r\n');
  const head = [`From: =?UTF-8?B?${Buffer.from(String(s.store_name)).toString('base64')}?= <${from.replace(/.*</, '').replace(/>.*/, '')}>`, `To: ${[].concat(to).join(', ')}`, `Subject: =?UTF-8?B?${Buffer.from(subject).toString('base64')}?=`,
    ...(replyTo ? [`Reply-To: ${replyTo}`] : []), `Date: ${new Date().toUTCString()}`, `Message-ID: <${randomId(16)}@${s.smtp_host}>`, 'MIME-Version: 1.0'];
  let bodyPart;
  if (!attachments.length) bodyPart = ['Content-Type: text/html; charset=UTF-8', 'Content-Transfer-Encoding: base64', '', b64(html)];
  else {
    const bd = `=_yd_${randomId(12)}`;
    bodyPart = [`Content-Type: multipart/mixed; boundary="${bd}"`, '', `--${bd}`, 'Content-Type: text/html; charset=UTF-8', 'Content-Transfer-Encoding: base64', '', b64(html),
      ...attachments.flatMap((a) => [`--${bd}`, `Content-Type: ${a.type || 'application/octet-stream'}; name="${a.filename}"`, 'Content-Transfer-Encoding: base64', `Content-Disposition: attachment; filename="${a.filename}"`, '', b64(a.content)]), `--${bd}--`];
  }
  const msg = [...head, ...bodyPart, '.'].join('\r\n');
  await cmd(msg);
  await cmd('QUIT').catch(() => {});
  conn.end();
  return true;
}

/** kept for older code: same as the order confirmation notification */
export async function sendOrderEmails(o) { return notify('order_placed', { order: o }); }
