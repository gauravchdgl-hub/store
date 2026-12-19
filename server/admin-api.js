// Admin JSON API – everything the dashboard can change.
import { db, now } from './db.js';
import { getAdmin, startSession, endSession, isApp } from './auth.js';
import { readJSON, readBody, parseMultipart, json, fail, limit, clientIp, hashPassword, checkPassword, slugify, parseJSON } from './util.js';
import { invalidate, settings, setting, siteBase, siteHost, MARKETS, verificationMode, storeMarket, pub } from './store.js';
import { refreshProduct, refreshCounts, setProductCategory } from './products.js';
import { rebuildMainMenu } from './seed.js';
import { importShopify, importBrands, seedFile, exportShopify, requestImportStop } from './importer.js';
import { saveFile, resetImageHosts } from './files.js';
import { updateRates, fxStatus } from './fx.js';
import { deleteAllProducts } from './cleanup.js';
import { r2Status, moveToR2, stopR2Move, deleteFromR2 } from './r2move.js';
import { packs124 } from './packs.js';
import { launchStatus, setLaunch, emailLaunch, launchSignups, ensureLaunchCoupon } from './launch.js';
import { r2Enabled, r2Test } from './r2.js';
import { changeDomain } from './domain.js';
import { copyImages, jobStatus, brandLogosFromShopify, stopImages, setDownloads, downloadsOn, importPictureZip } from './media.js';
import { ORDER_STATUSES, markPaid, stripe, sendMail, verifyStripeOrder, refundOrder, restockOrder } from './orders.js';
import { notify, notifyLater, STATUS_EVENT, EVENTS as NOTIFY_EVENTS, CHANNELS as NOTIFY_CHANNELS, VARIABLES as NOTIFY_VARS, allTemplates, saveTemplate, resetTemplate, preview as notifyPreview, BLOCKS as NOTIFY_BLOCKS } from './notify.js';
import { ICONS as EMAIL_ICONS } from './email-design.js';
import { assignInvoice, invoiceHtml, invoicePdf, invoiceFileName } from './invoice.js';
import SCHEMAS from '../seed/theme/schemas.json' with { type: 'json' };
import { orderReturns, updateReturn, RETURN_STATUSES } from './customer-account.js';
import { overview as aOverview, report as aReport, orderSources } from './analytics.js';
import { SHIP_STATUSES_ADMIN, partners, DEFAULT_PARTNERS, adminLink, addShipment, updateShipment, deleteShipment, addEvent, sync17, syncDue, getShipment, orderShipments } from './tracking.js';

import { SECRET_KEYS, fromEnv } from './secrets.js';
import { capturePaypal, paypalReady, testPaypal, checkCashfree, cashfreeReady, testCashfree } from './payments.js';
import { marketsData, saveCountry, saveRules, savePayment, saveMethod, preview as marketPreview, productSearch, exportMarkets, importMarkets } from './markets.js';
import { sgReady, sendToShipGlobal, cancelAtShipGlobal, shipGlobalInfo, syncShipGlobal, syncShipGlobalDue, testLogin as sgTestLogin } from './shipglobal.js';
import { dashboard as dashboardData } from './dashboard.js';
import { addressesOf } from './customer-account.js';
import { messagesOf, addMessage, agentReply } from './chat.js';
import { clearMethods } from './cart.js';
import { REVIEW_STATUSES, setReviewStatus, syncProductReviews } from './account-extra.js';
import { aiReady, aiChat } from './ai.js';
import { getDraft, saveDraft, dropDraft, draftKeys, PREVIEW_SETTINGS } from './preview.js';
import { SALE, TO_SHIP, IN_TRANSIT, sqlList, PAYMENT_STATUSES } from '../src/shared/order-status.js';
const R = [];
const route = (method, path, fn, open = false) => R.push({ method, re: new RegExp(`^${path.replace(/:(\w+)/g, '(?<$1>[^/]+)')}$`), fn, open });
const pageOf = (q) => Math.max(1, Number(q.page) || 1);

// ---------- auth ----------
route('GET', '/setup', async () => ({ needed: !(await db.val('SELECT COUNT(*) FROM admins')) }), true);
route('POST', '/setup', async ({ body, res }) => {
  if (await db.val('SELECT COUNT(*) FROM admins')) fail(403, 'Already set up');
  if (!/^\S+@\S+\.\S+$/.test(body.email || '') || String(body.password || '').length < 8) fail(400, 'Valid email and a password of 8+ characters please.');
  const id = await db.insert('admins', { email: body.email.toLowerCase(), name: body.name || '', password_hash: hashPassword(body.password), role: 'owner', created_at: now() });
  if (body.store_name) { await db.upsert('settings', { k: 'store_name', v: body.store_name }, ['k']); await invalidate(); }
  await startSession(res, 'admin', id, 14);
  return { ok: true };
}, true);
route('POST', '/login', async ({ body, req, res }) => {
  limit(`alogin:${clientIp(req)}`, 8);
  const a = await db.get('SELECT * FROM admins WHERE email = ?', [String(body.email || '').toLowerCase()]);
  if (!a || !checkPassword(body.password, a.password_hash)) fail(401, 'Email or password is wrong.');
  const token = await startSession(res, 'admin', a.id, 14);
  return { ok: true, ...(isApp(req) ? { token } : {}) };
}, true);
route('POST', '/logout', async ({ req, res }) => { await endSession(req, res, 'admin'); return { ok: true }; }, true);
route('GET', '/me', async ({ admin }) => {
  // sidebar badges: orders waiting to be shipped, chats with unread messages
  const badges = {
    orders: Number(await db.val("SELECT COUNT(*) FROM orders WHERE status IN ('confirmed','processing','packed')").catch(() => 0)) || 0,
    inbox: Number(await db.val('SELECT COUNT(*) FROM conversations WHERE unread > 0').catch(() => 0)) || 0,
  };
  return { admin, store: settings().store_name, logo: settings().logo || '', base: settings().base_currency || 'USD', statuses: ORDER_STATUSES, badges, domain: String(settings().public_url || '').replace(/^https?:\/\//, '').replace(/\/.*$/, '') };
});

// ---------- dashboard ----------
route('GET', '/home', async ({ q }) => dashboardData(q));
route('GET', '/dashboard', async ({ q }) => {
  const days = Math.min(365, Number(q.days) || 30);
  const since = new Date(Date.now() - (days - 1) * 86400000).toISOString().slice(0, 10) + ' 00:00:00';
  const paid = `status IN ${sqlList(SALE)}`;
  const series = await db.all(`SELECT substr(created_at,1,10) AS d, SUM(total_base) AS s, COUNT(*) AS n FROM orders WHERE ${paid} AND created_at >= ? GROUP BY substr(created_at,1,10) ORDER BY d`, [since]);
  return {
    days, series: series.map((r) => ({ d: r.d, s: Number(r.s), n: Number(r.n) })), base: setting('base_currency'),
    sales: Number(await db.val(`SELECT COALESCE(SUM(total_base),0) FROM orders WHERE ${paid} AND created_at >= ?`, [since])),
    orders: Number(await db.val(`SELECT COUNT(*) FROM orders WHERE ${paid} AND created_at >= ?`, [since])),
    pending: Number(await db.val("SELECT COUNT(*) FROM orders WHERE status = 'pending' AND created_at >= ?", [since])),
    toShip: Number(await db.val(`SELECT COUNT(*) FROM orders WHERE status IN ${sqlList(TO_SHIP)}`)),
    customers: Number(await db.val('SELECT COUNT(*) FROM customers')), products: Number(await db.val("SELECT COUNT(*) FROM products WHERE status = 'active'")),
    byCountry: (await db.all(`SELECT country, COUNT(*) AS n, SUM(total_base) AS s FROM orders WHERE ${paid} AND created_at >= ? GROUP BY country ORDER BY s DESC LIMIT 10`, [since])).map((r) => ({ ...r, n: Number(r.n), s: Number(r.s) })),
    recent: await db.all('SELECT id, number, email, status, total, currency, country, created_at FROM orders ORDER BY id DESC LIMIT 8'),
    top: await db.all(`SELECT i.title, SUM(i.qty) AS q FROM order_items i JOIN orders o ON o.id = i.order_id WHERE o.${paid} AND o.created_at >= ? GROUP BY i.title ORDER BY q DESC LIMIT 6`, [since]),
    low: await db.all("SELECT v.id, v.title, v.stock, p.id AS pid, p.title AS ptitle FROM variants v JOIN products p ON p.id = v.product_id WHERE v.track = 1 AND v.continue_selling = 0 AND v.stock <= 3 AND p.status = 'active' ORDER BY v.stock LIMIT 10"),
  };
});

// ---------- orders ----------
route('GET', '/orders', async ({ q }) => {
  const w = ['1=1'], p = [];
  if (q.status) { w.push('status = ?'); p.push(q.status); }
  if (q.payment) { w.push('payment_status = ?'); p.push(q.payment); }
  if (q.q) { w.push('(number LIKE ? OR email LIKE ? OR shipping_address LIKE ?)'); p.push(`%${q.q}%`, `%${q.q}%`, `%${q.q}%`); }
  const total = Number(await db.val(`SELECT COUNT(*) FROM orders WHERE ${w.join(' AND ')}`, p));
  const rows = await db.all(`SELECT id, number, email, status, payment_status, payment_method, invoice_number, country, currency, total, shipping_address, created_at FROM orders WHERE ${w.join(' AND ')} ORDER BY id DESC LIMIT 50 OFFSET ${(pageOf(q) - 1) * 50}`, p);
  const src = await orderSources(rows.map((o) => o.id));
  return { total, rows: rows.map((o) => ({ ...o, name: [parseJSON(o.shipping_address, {}).first_name, parseJSON(o.shipping_address, {}).last_name].join(' '), shipping_address: undefined, source: src[o.id] || null })) };
});
route('GET', '/orders/:id', async ({ params }) => {
  const o = await db.get('SELECT * FROM orders WHERE id = ?', [params.id]) || fail(404, 'Order not found');
  return { order: { ...o, shipping_address: parseJSON(o.shipping_address, {}) }, items: await db.all('SELECT * FROM order_items WHERE order_id = ?', [o.id]), events: await db.all('SELECT * FROM order_events WHERE order_id = ? ORDER BY id DESC', [o.id]), shipments: (await orderShipments(o.id)).map(shipOut), tracking: trackingMeta(), source: (await orderSources([o.id]))[o.id] || null, returns: await orderReturns(o.id), returnStatuses: RETURN_STATUSES,
    payments: await db.all('SELECT * FROM payments WHERE order_id = ? ORDER BY id DESC', [o.id]), paymentStatuses: PAYMENT_STATUSES,
    messages: await db.all('SELECT id, event, channel, recipient, status, error, created_at FROM notify_log WHERE order_id = ? ORDER BY id DESC LIMIT 60', [o.id]),
    notifyEvents: Object.fromEntries(Object.entries(NOTIFY_EVENTS).filter(([, e]) => ['Orders', 'Delivery', 'Payments'].includes(e.group)).map(([k, e]) => [k, e.label])),
    channels: { email: !!(setting('smtp_host') && setting('smtp_pass')), whatsapp: !!(setting('wa_token') && setting('wa_phone_id')), sms: !!(setting('twilio_sid') || setting('vonage_key') || setting('sms_http_url')) },
    stripe: !!setting('stripe_secret'), paypal: paypalReady(), cashfree: cashfreeReady() };
});
route('POST', '/orders/:id', async ({ params, body, admin }) => {
  const o = await db.get('SELECT * FROM orders WHERE id = ?', [params.id]) || fail(404, 'Order not found');
  const st = body.status;
  // ---- payment actions (an order is only "paid" with a real proof) ----
  if (body.action === 'mark_paid') {
    if (o.payment_method === 'stripe') fail(400, 'Card orders are marked paid automatically by Stripe. Use "Check payment with Stripe".');
    if (o.payment_method === 'paypal') fail(400, 'PayPal orders are marked paid automatically. Use "Check payment with PayPal".');
    if (o.payment_method === 'cashfree') fail(400, 'Cashfree orders are marked paid automatically. Use "Check payment with Cashfree".');
    const ref = String(body.reference || '').trim();
    if (ref.length < 3 || !body.confirm) fail(400, 'Enter the bank transfer / receipt reference and tick the confirmation box.');
    if (body.amount !== undefined && body.amount !== '' && body.amount !== null) {
      const amt = Number(String(body.amount).replace(',', '.'));
      if (!(amt > 0)) fail(400, 'Enter the amount you received, or leave it empty for the full order total.');
      if (amt > Number(o.total) + 0.01) fail(400, `The amount received (${o.currency} ${amt.toFixed(2)}) is more than the order total (${o.currency} ${Number(o.total).toFixed(2)}). Check the number – leave it empty for the full total.`);
    }
    await markPaid(o.number, ref, `Payment confirmed by ${admin.email} – ref. ${ref}`, { provider: o.payment_method || 'manual', amount: Number(body.amount) > 0 ? Number(body.amount) : undefined, by: admin.email });
    return { ok: true };
  }
  if (body.action === 'check_payment') { const r = o.payment_method === 'paypal' ? await capturePaypal(o, `checked by ${admin.email}`) : o.payment_method === 'cashfree' ? await checkCashfree(o, `checked by ${admin.email}`) : await verifyStripeOrder(o); return { ok: true, payment_status: r?.payment_status }; }
  if (body.action === 'refund') { await refundOrder(o, { amount: body.amount, reason: body.reason, by: admin.email, restock: body.restock !== false }); return { ok: true }; }
  if (body.action === 'create_invoice') { return { ok: true, invoice: await assignInvoice(o.id) }; }
  if (body.action === 'send_invoice') return sendInvoice(o, body.channels || ['email']);
  if (body.action === 'resend') { if (!NOTIFY_EVENTS[body.event]) fail(400, 'Unknown message'); return { ok: true, results: await notify(body.event, { order: o, only: body.channels, force: true }) }; }
  if (st && st !== o.status && ORDER_STATUSES[st]) {
    if (st === 'refunded') { await refundOrder(o, { reason: body.reason || 'Order refunded', by: admin.email }); return { ok: true }; }
    if (st === 'pending' || st === 'new') fail(400, 'An order cannot go back to "new" or "pending payment".');
    if (SALE.includes(st) && !['paid', 'cod'].includes(o.payment_status) && ['stripe', 'paypal', 'cashfree'].includes(o.payment_method)) fail(400, 'This online order is not paid yet. Check the payment first.');
    // stock goes back when a paid order that has not left is cancelled
    if (st === 'cancelled' && o.paid_at && TO_SHIP.includes(o.status)) await restockOrder(o.id);
    await db.update('orders', { status: st }, 'id = ?', [o.id]);
    await db.insert('order_events', { source: 'admin', order_id: o.id, kind: st, message: `${ORDER_STATUSES[st]} (${admin.email})`, created_at: now() });
    if (body.notify !== false && STATUS_EVENT[st]) {
      const ships = await db.all('SELECT id, notified FROM shipments WHERE order_id = ?', [o.id]);
      // shipments send their own "on its way" message – only send here when there is no shipment yet
      if (!(st === 'shipped' && ships.length)) {
        for (const sh of ships) if (['out_for_delivery', 'delivered'].includes(st)) await db.update('shipments', { notified: [...String(sh.notified || '').split(',').filter(Boolean), st].join(',') }, 'id = ?', [sh.id]);
        notifyLater(STATUS_EVENT[st], { order: await db.get('SELECT * FROM orders WHERE id = ?', [o.id]) });
      }
    }
  }
  const upd = {};
  if (body.tracking !== undefined && body.tracking !== o.tracking) upd.tracking = body.tracking;
  if (body.carrier !== undefined && body.carrier !== o.carrier) upd.carrier = body.carrier;
  if (Object.keys(upd).length) await db.update('orders', upd, 'id = ?', [o.id]);
  if (body.note) await db.insert('order_events', { source: 'admin', order_id: o.id, kind: 'note', message: `${body.note} (${admin.email})`, created_at: now() });
  return { ok: true };
});

// ---------- invoices ----------
route('GET', '/orders/:id/invoice', async ({ params, res }) => {
  const o = await db.get('SELECT * FROM orders WHERE id = ?', [params.id]) || fail(404, 'Order not found');
  const html = await invoiceHtml(o, { pdfUrl: `/api/admin/orders/${o.id}/invoice.pdf?dl=1` });
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(html);
});
route('GET', '/orders/:id/invoice.pdf', async ({ params, res, q }) => {
  const o = await db.get('SELECT * FROM orders WHERE id = ?', [params.id]) || fail(404, 'Order not found');
  const pdf = await invoicePdf(o);
  res.writeHead(200, { 'Content-Type': 'application/pdf', 'Content-Disposition': `${q.dl ? 'attachment' : 'inline'}; filename="${invoiceFileName(o)}"`, 'Cache-Control': 'no-store' });
  res.end(pdf);
});
async function sendInvoice(o, channels) {
  if (!o.invoice_number && ['paid', 'partially_refunded', 'refunded', 'cod'].includes(o.payment_status)) await assignInvoice(o.id);
  const fresh = await db.get('SELECT * FROM orders WHERE id = ?', [o.id]);
  const pdf = await invoicePdf(fresh);
  const base = siteBase();
  const results = await notify('invoice', { order: fresh, only: channels, force: true,
    attachments: [{ filename: invoiceFileName(fresh), type: 'application/pdf', content: pdf }],
    waDocument: base.startsWith('https://') ? { link: `${base}/invoice/${fresh.token}.pdf`, filename: invoiceFileName(fresh) } : undefined });
  const bad = results.filter((r) => !r.ok);
  if (!results.length) fail(400, 'The invoice message is switched off for these channels.');
  if (bad.length === results.length) fail(400, bad.map((r) => `${r.channel}: ${r.error}`).join(' · '));
  return { ok: true, results };
}

// ---------- notifications ----------
route('GET', '/notify', async () => ({
  events: Object.fromEntries(Object.entries(NOTIFY_EVENTS).map(([k, e]) => [k, { label: e.label, group: e.group, admin: !!e.admin_email }])), channels: NOTIFY_CHANNELS, variables: NOTIFY_VARS, blocks: NOTIFY_BLOCKS, icons: EMAIL_ICONS,
  templates: await allTemplates(),
  providers: {
    email: { ready: !!(setting('smtp_host') && setting('smtp_user') && setting('smtp_pass')), from: setting('smtp_from') || setting('smtp_user') },
    whatsapp: { ready: !!(setting('wa_token') && setting('wa_phone_id')), phone_id: setting('wa_phone_id') ? `…${String(setting('wa_phone_id')).slice(-4)}` : '' },
    sms: { ready: !!(setting('twilio_sid') || setting('vonage_key') || setting('sms_http_url')), provider: setting('sms_provider') || (setting('twilio_sid') ? 'twilio' : setting('vonage_key') ? 'vonage' : setting('sms_http_url') ? 'http' : '') },
  },
  env: fromEnv(),
  log: await db.all('SELECT * FROM notify_log ORDER BY id DESC LIMIT 100'),
}));
route('POST', '/notify/template', async ({ body }) => { await saveTemplate(body); return { ok: true }; });
route('POST', '/notify/reset', async ({ body }) => { await resetTemplate(body.event, body.channel); return { ok: true }; });
route('POST', '/notify/preview', async ({ body }) => notifyPreview(body));
route('POST', '/notify/test', async ({ body, admin }) => {
  const to = { email: body.email || admin.email, phone: body.phone || '', country: body.country || '' };
  if (body.channel !== 'email' && body.channel !== 'admin' && !to.phone) fail(400, 'Enter a phone number with country code, e.g. +1 555 123 4567');
  const o = body.orderId ? await db.get('SELECT * FROM orders WHERE id = ?', [body.orderId]) : await db.get('SELECT * FROM orders ORDER BY id DESC LIMIT 1');
  const fake = o ? { ...o, email: to.email, phone: to.phone || o.phone } : null;
  const r = await notify(body.event, { order: fake, to, only: [body.channel], force: true, vars: o ? {} : { name: 'Test Customer', first_name: 'Test', order_number: 'TEST123', otp: '123456' } });
  if (!r[0]?.ok) fail(400, r[0]?.error || 'Not sent');
  return { ok: true, to: r[0].to };
});
route('GET', '/notices', async () => ({ rows: await db.all('SELECT * FROM admin_notices ORDER BY id DESC LIMIT 40'), unseen: Number(await db.val('SELECT COUNT(*) FROM admin_notices WHERE seen = 0')) }));
route('POST', '/notices/seen', async () => { await db.run('UPDATE admin_notices SET seen = 1 WHERE seen = 0'); return { ok: true }; });

// ---------- analytics ----------
route('GET', '/analytics/overview', async ({ q }) => aOverview(q));
route('GET', '/analytics/:kind', async ({ params, q }) => aReport(params.kind, q));

// ---------- shipments / tracking ----------
const shipOut = (sh) => ({ ...sh, events: parseJSON(sh.events, []), statusLabel: SHIP_STATUSES_ADMIN[sh.status] || sh.status, carrierName: (partners().find((p) => p.key === sh.carrier) || {}).name || sh.carrier, link: adminLink(sh) });
const trackingMeta = () => ({ partners: partners(), statuses: SHIP_STATUSES_ADMIN, auto: !!setting('track17_key'), push: !!setting('tracking_push_secret'), shipglobal: sgReady() });
route('POST', '/orders/:id/shipments', async ({ params, body, admin }) => {
  const id = await addShipment(Number(params.id), { carrier: body.carrier, number: body.number, source: body.source, notify: body.notify !== false, by: admin.email });
  return { ok: true, id };
});
route('GET', '/shipments', async ({ q }) => {
  const w = ['1=1'], p = [];
  if (q.status === 'active') w.push("s.status NOT IN ('delivered','expired')");
  else if (q.status === 'problem') w.push("s.status IN ('exception','delivery_failed','not_found','expired')");
  else if (q.status) { w.push('s.status = ?'); p.push(q.status); }
  if (q.carrier) { w.push('s.carrier = ?'); p.push(q.carrier); }
  if (q.q) { w.push('(s.number LIKE ? OR o.number LIKE ? OR o.email LIKE ?)'); p.push(`%${q.q}%`, `%${q.q}%`, `%${q.q}%`); }
  const where = w.join(' AND ');
  const total = Number(await db.val(`SELECT COUNT(*) FROM shipments s JOIN orders o ON o.id = s.order_id WHERE ${where}`, p));
  const rows = await db.all(`SELECT s.id, s.order_id, s.carrier, s.number, s.source, s.status, s.sub_status, s.eta, s.last_event, s.last_sync, s.updated_at, s.created_at, o.number AS order_number, o.email, o.country FROM shipments s JOIN orders o ON o.id = s.order_id WHERE ${where} ORDER BY s.updated_at DESC, s.id DESC LIMIT 50 OFFSET ${(pageOf(q) - 1) * 50}`, p);
  const counts = Object.fromEntries((await db.all('SELECT status, COUNT(*) AS n FROM shipments GROUP BY status')).map((r) => [r.status, Number(r.n)]));
  return { total, rows: rows.map((r) => ({ ...r, statusLabel: SHIP_STATUSES_ADMIN[r.status] || r.status, carrierName: (partners().find((x) => x.key === r.carrier) || {}).name || r.carrier, link: adminLink(r) })), counts, ...trackingMeta() };
});
route('POST', '/shipments/sync', async () => ({ updated: (await syncDue({ force: true, limitN: 400 })) + (await syncShipGlobalDue({ force: true, limitN: 200 }).catch(() => 0)) }));
// ---------- ShipGlobal ----------
route('GET', '/orders/:id/shipglobal', async ({ params }) => shipGlobalInfo(await db.get('SELECT * FROM orders WHERE id = ?', [params.id]) || fail(404, 'Order not found')));
route('POST', '/orders/:id/shipglobal', async ({ params, body, admin }) => {
  const o = await db.get('SELECT * FROM orders WHERE id = ?', [params.id]) || fail(404, 'Order not found');
  if (body.action === 'cancel') return cancelAtShipGlobal(o, { by: admin.email });
  const over = Object.fromEntries(['weight', 'length', 'breadth', 'height'].map((k) => [k, Number(body[k]) > 0 ? Math.min(Number(body[k]), k === 'weight' ? 500 : 300) : undefined]));
  if (body.service) over.service = String(body.service).slice(0, 80);
  const r = await sendToShipGlobal(o, { by: admin.email, over });
  return { ok: true, awb: r.awb, reference: r.reference };
});
route('POST', '/shipglobal/test', async () => sgTestLogin());
route('POST', '/shipments/:id', async ({ params, body, admin }) => {
  const id = Number(params.id);
  if (body.action === 'delete') { await deleteShipment(id, admin.email); return { ok: true }; }
  if (body.action === 'sync') {
    const sh = await getShipment(id) || fail(404, 'Shipment not found');
    if (sh.source === 'shipglobal') await syncShipGlobal([sh]);
    else if (sh.source !== '17track') fail(400, 'This shipment gets its updates by hand or from your own app.');
    else await sync17([sh]);
    return { ok: true, shipment: shipOut(await getShipment(id)) };
  }
  if (body.action === 'event') { await addEvent(id, body); return { ok: true }; }
  await updateShipment(id, body, admin.email);
  return { ok: true };
});
route('GET', '/tracking/defaults', async () => ({ partners: DEFAULT_PARTNERS }));

// ---------- products ----------
// products → Shopify-style CSV (re-importable).  ?status=active|draft  ?ids=1,2,3
route('GET', '/products/export', async ({ q, res }) => {
  const status = ['active', 'draft'].includes(q.status) ? q.status : null;
  const ids = String(q.ids || '').split(',').map(Number).filter(Boolean).slice(0, 5000);
  const day = new Date().toISOString().slice(0, 10);
  res.writeHead(200, { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="products_export_${status || 'all'}_${day}.csv"`, 'Cache-Control': 'no-store' });
  await exportShopify((chunk) => res.write(chunk), { status, ids });
  res.end();
});
/** WHERE clause for the admin product list filters (also used by bulk "apply to all matching") */
function productFilter(q = {}) {
  const w = ['1=1'], p = [];
  if (q.q) { w.push('(p.title LIKE ? OR p.handle LIKE ? OR p.search_text LIKE ?)'); p.push(`%${q.q}%`, `%${q.q}%`, `%${String(q.q).toLowerCase()}%`); }
  if (q.status) { w.push('p.status = ?'); p.push(q.status); }
  if (q.category) { w.push('p.id IN (SELECT product_id FROM product_categories WHERE category_id = ?)'); p.push(q.category); }
  if (q.brand) { w.push('p.brand_id = ?'); p.push(q.brand); }
  if (q.stock === 'out') w.push('p.available = 0');
  if (q.verify === '1' || q.verify === '0') { w.push('p.verify_visible = ?'); p.push(Number(q.verify)); }
  if (q.market === 'hidden') w.push("p.markets = ''");
  else if (MARKETS.includes(q.market)) { w.push('p.markets LIKE ?'); p.push(`%${q.market}%`); }
  if (q.public === '1') w.push(pub());
  return { w, p };
}
route('GET', '/products', async ({ q }) => {
  const { w, p } = productFilter(q);
  const total = Number(await db.val(`SELECT COUNT(*) FROM products p WHERE ${w.join(' AND ')}`, p));
  const rows = await db.all(`SELECT p.id, p.title, p.handle, p.status, p.markets, p.verify_visible, p.image, p.price_min, p.total_stock, p.available, p.variant_count, b.name AS brand, c.title AS category FROM products p LEFT JOIN brands b ON b.id = p.brand_id LEFT JOIN categories c ON c.id = p.category_id WHERE ${w.join(' AND ')} ORDER BY p.id DESC LIMIT 50 OFFSET ${(pageOf(q) - 1) * 50}`, p);
  return { total, rows };
});
route('GET', '/products/:id', async ({ params }) => {
  if (params.id === 'new') return { product: { id: 0, title: '', handle: '', body_html: '', status: 'active', markets: 'EU,UK', verify_visible: 0, tax_class: 'standard', tags: '', info: {}, option_names: [], seo_title: '', seo_description: '' }, variants: [], images: [] };
  const p = await db.get('SELECT * FROM products WHERE id = ?', [params.id]) || fail(404, 'Product not found');
  return { product: { ...p, info: parseJSON(p.info, {}), option_names: parseJSON(p.option_names, []) }, variants: await db.all('SELECT * FROM variants WHERE product_id = ? ORDER BY sort, id', [p.id]), images: await db.all('SELECT * FROM product_images WHERE product_id = ? ORDER BY sort, id', [p.id]) };
});
route('POST', '/products', async ({ body }) => {
  const p = body.product || {};
  if (!String(p.title || '').trim()) fail(400, 'Title is required.');
  let id = Number(p.id) || 0;
  let handle = slugify(p.handle || p.title);
  if (await db.get('SELECT id FROM products WHERE handle = ? AND id <> ?', [handle, id])) handle += '-' + Math.random().toString(36).slice(2, 6);
  const data = { title: p.title.trim(), handle, body_html: p.body_html || '', brand_id: p.brand_id || null, category_id: p.category_id || null, product_type: p.product_type || '', tags: p.tags || '', status: p.status === 'draft' ? 'draft' : 'active', tax_class: ['standard', 'reduced', 'zero'].includes(p.tax_class) ? p.tax_class : 'standard', info: JSON.stringify(p.info || {}), option_names: JSON.stringify(p.option_names || []), seo_title: p.seo_title || '', seo_description: p.seo_description || '', hsn: String(p.hsn || '').replace(/[^\d]/g, '').slice(0, 12) || null, gst_rate: p.gst_rate === '' || p.gst_rate == null || !(Number(p.gst_rate) >= 0 && Number(p.gst_rate) <= 40) ? null : Number(p.gst_rate), updated_at: now() };
  if (p.markets !== undefined) data.markets = MARKETS.filter((m) => String(p.markets || '').toUpperCase().includes(m)).join(',');
  if (p.verify_visible !== undefined) data.verify_visible = p.verify_visible ? 1 : 0;
  await db.tx(async (t) => {
    if (id) await db.update('products', data, 'id = ?', [id], t); else id = await db.insert('products', { ...data, created_at: now() }, t);
    await setProductCategory(id, data.category_id, t);
    const keep = [];
    let sort = 0;
    for (const v of body.variants || []) {
      if (!String(v.title || '').trim() && (v.price === '' || v.price == null)) continue;
      const vd = { product_id: id, title: String(v.title || 'Default').trim() || 'Default', option1: v.option1 || null, option2: v.option2 || null, option3: v.option3 || null, sku: v.sku || null, barcode: v.barcode || null, price: Number(v.price) || 0, compare_at: v.compare_at === '' || v.compare_at == null ? null : Number(v.compare_at), cost: v.cost === '' || v.cost == null ? null : Number(v.cost), stock: Number(v.stock) || 0, track: v.track ? 1 : 0, continue_selling: v.continue_selling ? 1 : 0, weight_g: Number(v.weight_g) || 0, image: v.image || null, sort: sort++ };
      if (v.id && (await t.get('SELECT id FROM variants WHERE id = ? AND product_id = ?', [v.id, id]))) { await db.update('variants', vd, 'id = ?', [v.id], t); keep.push(Number(v.id)); } else keep.push(await db.insert('variants', vd, t));
    }
    if (!keep.length) keep.push(await db.insert('variants', { product_id: id, title: 'Default', price: 0, stock: 0, track: 1, sort: 0 }, t));
    await t.run(`DELETE FROM variants WHERE product_id = ? AND id NOT IN (${keep.join(',')})`, [id]);
    await t.run('DELETE FROM product_images WHERE product_id = ?', [id]);
    let i = 0;
    for (const im of body.images || []) if (im.url) await db.insert('product_images', { product_id: id, url: im.url, alt: im.alt || data.title, sort: i++ }, t);
    await refreshProduct(id, t);
  });
  await refreshCounts(); await invalidate();
  if (id) await dropDraft(`product:${id}`);
  return { ok: true, id };
});
route('POST', '/products/bulk', async ({ body }) => {
  if (body.action === 'stock') {
    const stock = Math.floor(Number(body.stock));
    if (!(stock >= 0 && stock <= 1000000)) fail(400, 'Stock must be a number from 0 to 1,000,000.');
    let ids;
    if (body.all) { const { w, p } = productFilter(body.filter || {}); ids = (await db.all(`SELECT p.id FROM products p WHERE ${w.join(' AND ')}`, p)).map((r) => r.id); }
    else ids = (body.ids || []).map(Number).filter(Boolean);
    let variants = 0;
    for (let i = 0; i < ids.length; i += 1000) {   // chunks keep each query small on MySQL
      const list = ids.slice(i, i + 1000).join(',');
      const r = await db.run(`UPDATE variants SET stock = ?, track = 1 WHERE product_id IN (${list})`, [stock]);
      variants += Number(r?.changes ?? r?.affectedRows ?? 0);
      await db.run(`UPDATE products SET total_stock = (SELECT COALESCE(SUM(v.stock), 0) FROM variants v WHERE v.product_id = products.id AND v.track = 1),
        available = CASE WHEN EXISTS (SELECT 1 FROM variants v WHERE v.product_id = products.id AND (v.track = 0 OR v.continue_selling = 1 OR v.stock > 0)) THEN 1 ELSE 0 END
        WHERE id IN (${list})`);
    }
    await invalidate();
    return { ok: true, products: ids.length, variants };
  }
  const ids = (body.ids || []).map(Number).filter(Boolean);
  if (!ids.length) return { ok: true };
  const inList = ids.join(',');
  if (body.action === 'delete') { for (const t of ['variants', 'product_images', 'product_categories']) await db.run(`DELETE FROM ${t} WHERE product_id IN (${inList})`); await db.run(`DELETE FROM products WHERE id IN (${inList})`); }
  if (body.action === 'active' || body.action === 'draft') await db.run(`UPDATE products SET status = ? WHERE id IN (${inList})`, [body.action]);
  await refreshCounts(); await invalidate();
  return { ok: true };
});
// Verification Visible / Markets for the selected products – or every product matching the list filter (body.all)
route('POST', '/products/visibility', async ({ body }) => {
  let ids;
  if (body.all) { const { w, p } = productFilter(body.filter || {}); ids = (await db.all(`SELECT p.id FROM products p WHERE ${w.join(' AND ')}`, p)).map((r) => r.id); }
  else ids = (body.ids || []).map(Number).filter(Boolean);
  const set = {};
  if (body.verify_visible !== undefined) set.verify_visible = body.verify_visible ? 1 : 0;
  if (body.markets !== undefined) set.markets = MARKETS.filter((m) => String(body.markets || '').toUpperCase().includes(m)).join(',');
  if (!Object.keys(set).length) fail(400, 'Nothing to change.');
  const cols = Object.keys(set);
  for (let i = 0; i < ids.length; i += 1000) await db.run(`UPDATE products SET ${cols.map((c) => `${c} = ?`).join(', ')} WHERE id IN (${ids.slice(i, i + 1000).join(',')})`, cols.map((c) => set[c]));
  await refreshCounts(); await invalidate();
  return { ok: true, products: ids.length };
});
// Payment-gateway Verification Mode: ON = only products with Verification Visible = YES are public
route('GET', '/verification-mode', async () => verificationStatus());
route('POST', '/verification-mode', async ({ body }) => {
  await db.upsert('settings', { k: 'verification_mode', v: body.on ? '1' : '0' }, ['k']);
  if (body.market !== undefined) await db.upsert('settings', { k: 'store_market', v: String(body.market).toUpperCase() === 'UK' ? 'UK' : 'EU' }, ['k']);
  await invalidate(); await refreshCounts(); await invalidate();
  return verificationStatus();
});
async function verificationStatus() {
  const n = async (where) => Number(await db.val(`SELECT COUNT(*) FROM products p WHERE ${where}`));
  return { on: verificationMode(), market: storeMarket(), total: await n('1=1'), active: await n("p.status = 'active'"),
    marked: await n('p.verify_visible = 1'), markedActive: await n("p.verify_visible = 1 AND p.status = 'active'"), public: await n(pub()) };
}

// ---------- categories ----------
route('GET', '/categories', async () => ({ rows: await db.all('SELECT * FROM categories ORDER BY level, sort, title') }));
route('POST', '/categories', async ({ body }) => {
  const id = Number(body.id) || 0;
  if (body.action === 'delete') {
    if (await db.val('SELECT COUNT(*) FROM categories WHERE parent_id = ?', [id])) fail(400, 'Move or delete its sub-categories first.');
    await db.run('DELETE FROM product_categories WHERE category_id = ?', [id]); await db.run('UPDATE products SET category_id = NULL WHERE category_id = ?', [id]); await db.run('DELETE FROM categories WHERE id = ?', [id]);
  } else if (body.action === 'order') {
    for (const [i, cid] of (body.ids || []).entries()) await db.run('UPDATE categories SET sort = ? WHERE id = ?', [i, cid]);
  } else {
    if (!String(body.title || '').trim()) fail(400, 'Name is required.');
    const parent = Number(body.parent_id) || null;
    if (parent && parent === id) fail(400, 'A category cannot be its own parent.');
    const level = parent ? Number(await db.val('SELECT level FROM categories WHERE id = ?', [parent])) + 1 : 1;
    let handle = slugify(body.handle || body.title);
    if (await db.get('SELECT id FROM categories WHERE handle = ? AND id <> ?', [handle, id])) handle += '-' + Math.random().toString(36).slice(2, 5);
    const d = { title: body.title.trim(), handle, parent_id: parent, level, description: body.description || '', image: body.image || null, banner: body.banner || null, banner_mobile: body.banner_mobile || null, seo_title: body.seo_title || '', seo_description: body.seo_description || '' };
    if (id) await db.update('categories', d, 'id = ?', [id]); else await db.insert('categories', { ...d, sort: 999 });
  }
  if (setting('menu_auto', '1') === '1') await rebuildMainMenu(true);
  await refreshCounts(); await invalidate();
  if (id) await dropDraft(`category:${id}`);
  return { ok: true };
});

// ---------- brands ----------
route('GET', '/brands', async ({ q }) => {
  const w = q.q ? 'WHERE name LIKE ?' : '';
  return { total: Number(await db.val(`SELECT COUNT(*) FROM brands ${w}`, q.q ? [`%${q.q}%`] : [])), rows: await db.all(`SELECT id, name, handle, logo, product_count FROM brands ${w} ORDER BY name LIMIT 100 OFFSET ${(pageOf(q) - 1) * 100}`, q.q ? [`%${q.q}%`] : []) };
});
route('GET', '/brands/all', async () => ({ rows: await db.all('SELECT id, name FROM brands ORDER BY name') }));
route('GET', '/brands/:id', async ({ params }) => {
  if (params.id === 'new') return { brand: { id: 0, name: '', handle: '', data: {} } };
  const b = await db.get('SELECT * FROM brands WHERE id = ?', [params.id]) || fail(404, 'Brand not found');
  return { brand: { ...b, data: parseJSON(b.data, {}) } };
});
route('POST', '/brands', async ({ body }) => {
  const id = Number(body.id) || 0;
  if (body.action === 'delete') { await db.run('UPDATE products SET brand_id = NULL WHERE brand_id = ?', [id]); await db.run('DELETE FROM brands WHERE id = ?', [id]); await invalidate(); return { ok: true }; }
  if (!String(body.name || '').trim()) fail(400, 'Name is required.');
  let handle = slugify(body.handle || body.name);
  if (await db.get('SELECT id FROM brands WHERE handle = ? AND id <> ?', [handle, id])) handle += '-' + Math.random().toString(36).slice(2, 5);
  const d = { name: body.name.trim(), handle, tagline: body.tagline || '', description: body.description || '', logo: body.logo || null, banner: body.banner || null, data: JSON.stringify(body.data || {}), seo_title: body.seo_title || '', seo_description: body.seo_description || '' };
  const nid = id ? (await db.update('brands', d, 'id = ?', [id]), id) : await db.insert('brands', d);
  await invalidate();
  if (nid) await dropDraft(`brand:${nid}`);
  return { ok: true, id: nid };
});

// ---------- customers, subscribers, messages ----------
route('GET', '/returns', async ({ q }) => ({ returns: (await db.all(`SELECT r.id, r.order_id, r.reason, r.status, r.items, r.created_at, o.number, o.email FROM returns r JOIN orders o ON o.id = r.order_id ${q.status ? 'WHERE r.status = ?' : ''} ORDER BY r.id DESC LIMIT 200`, q.status ? [q.status] : [])).map((r) => ({ ...r, items: parseJSON(r.items, []) })), statuses: RETURN_STATUSES }));
route('POST', '/returns/:id', async ({ params, body, admin }) => { await updateReturn(Number(params.id), body, admin.email); return { ok: true }; });
route('GET', '/customers', async ({ q }) => {
  const cond = [], p = [];
  if (q.q) { cond.push('(email LIKE ? OR first_name LIKE ? OR last_name LIKE ? OR phone LIKE ?)'); p.push(...Array(4).fill(`%${q.q}%`)); }
  if (['active', 'blocked', 'disabled'].includes(q.status)) { cond.push('status = ?'); p.push(q.status); }
  const w = cond.length ? `WHERE ${cond.join(' AND ')}` : '';
  const rows = await db.all(`SELECT id, email, first_name, last_name, phone, country, status, orders_count, total_spent, accepts_marketing, login_methods, email_verified, phone_verified, last_login_at, last_seen_at, created_at FROM customers ${w} ORDER BY id DESC LIMIT 50 OFFSET ${(pageOf(q) - 1) * 50}`, p);
  return { total: Number(await db.val(`SELECT COUNT(*) FROM customers ${w}`, p)), rows: rows.map((c) => ({ ...c, email: /@phone\.local$/.test(c.email) ? '' : c.email })) };
});
route('GET', '/customers/:id', async ({ params }) => {
  const c = await db.get('SELECT * FROM customers WHERE id = ?', [params.id]) || fail(404, 'Not found');
  const realEmail = /@phone\.local$/.test(c.email) ? '' : c.email;
  const orders = await db.all(`SELECT id, number, status, payment_status, total, total_base, currency, shipping_address, billing_address, created_at FROM orders WHERE customer_id = ?${realEmail ? ' OR email = ?' : ''} ORDER BY id DESC`, realEmail ? [c.id, realEmail] : [c.id]);
  const ids = orders.map((o) => o.id);
  const inIds = ids.length ? `(${ids.map(() => '?').join(',')})` : '(0)';
  const paid = orders.filter((o) => ['paid', 'partially_refunded'].includes(o.payment_status));
  const lastOrder = orders[0];
  const wl = parseJSON(c.wishlist, []);
  const conv = await db.all(`SELECT id, channel, status, last_text, last_at FROM conversations WHERE customer_id = ?${realEmail ? ' OR email = ?' : ''}${c.phone ? ' OR phone = ?' : ''} ORDER BY last_at DESC LIMIT 20`, [c.id, ...(realEmail ? [realEmail] : []), ...(c.phone ? [c.phone] : [])]);
  const { password_hash, ...safe } = c;
  return {
    customer: { ...safe, email: realEmail, has_password: !!password_hash, firebase_uid: c.firebase_uid ? `…${String(c.firebase_uid).slice(-6)}` : '' },
    addresses: addressesOf(c),
    billing: parseJSON(c.billing_address, null) || (lastOrder ? parseJSON(lastOrder.billing_address, null) || parseJSON(lastOrder.shipping_address, null) : null),
    shipping: (addressesOf(c).find((a) => a.default) || addressesOf(c)[0]) || (lastOrder ? parseJSON(lastOrder.shipping_address, null) : null),
    orders: orders.map(({ shipping_address, billing_address, ...o }) => o),
    stats: { orders: orders.length, paid: paid.length, spent: paid.reduce((x, o) => x + Number(o.total_base), 0), base: setting('base_currency'), avg: paid.length ? paid.reduce((x, o) => x + Number(o.total_base), 0) / paid.length : 0, first: orders.length ? orders[orders.length - 1].created_at : null, last: lastOrder?.created_at || null },
    wishlist: wl.length ? await db.all(`SELECT id, title, handle, image FROM products WHERE handle IN (${wl.map(() => '?').join(',')})`, wl) : [],
    reviews: await db.all('SELECT r.id, r.rating, r.title_text, r.body, r.status, r.created_at, p.title AS product FROM reviews r LEFT JOIN products p ON p.id = r.product_id WHERE r.customer_id = ? ORDER BY r.id DESC', [c.id]),
    returns: (await db.all(`SELECT r.id, r.status, r.reason, r.items, r.created_at, o.number FROM returns r JOIN orders o ON o.id = r.order_id WHERE r.order_id IN ${inIds} ORDER BY r.id DESC`, ids)).map((r) => ({ ...r, items: parseJSON(r.items, []) })),
    refunds: await db.all(`SELECT p.amount, p.currency, p.txn_id, p.note, p.created_at, o.number, o.id AS order_id FROM payments p JOIN orders o ON o.id = p.order_id WHERE p.kind = 'refund' AND p.order_id IN ${inIds} ORDER BY p.id DESC`, ids),
    conversations: conv,
    contact: realEmail ? await db.all('SELECT id, subject, body, created_at FROM messages WHERE email = ? ORDER BY id DESC LIMIT 20', [realEmail]) : [],
    subscribed: realEmail ? !!(await db.get('SELECT email FROM subscribers WHERE email = ?', [realEmail])) : false,
  };
});
// account status: active · blocked (cannot sign in or order) · disabled (closed account). Orders are never deleted.
route('POST', '/customers/:id/status', async ({ params, body, admin }) => {
  const c = await db.get('SELECT id, status FROM customers WHERE id = ?', [params.id]) || fail(404, 'Not found');
  const st = String(body.status || '');
  if (!['active', 'blocked', 'disabled'].includes(st)) fail(400, 'Unknown status');
  const note = String(body.note || '').trim().slice(0, 250);
  await db.update('customers', { status: st, status_note: note || null, status_at: now() }, 'id = ?', [c.id]);
  if (st !== 'active') await db.run("DELETE FROM sessions WHERE kind = 'customer' AND user_id = ?", [c.id]);
  await db.insert('admin_notices', { event: 'customer_status', title: `Customer #${c.id} ${st}`.slice(0, 255), body: `${admin.email}${note ? ` – ${note}` : ''}`.slice(0, 2000), link: `/admin/customers/${c.id}`, created_at: now() }).catch(() => {});
  return { ok: true };
});
route('POST', '/customers/:id/email', async ({ params, body }) => {
  const c = await db.get('SELECT * FROM customers WHERE id = ?', [params.id]) || fail(404, 'Not found');
  if (/@phone\.local$/.test(c.email)) fail(400, 'This customer has no e-mail address yet.');
  const message = String(body.message || '').trim();
  if (!message) fail(400, 'Write a message.');
  const r = await notify('support_reply', { customer: c, only: ['email'], force: true, vars: { message: message.slice(0, 5000), ...(body.subject ? {} : {}) } });
  if (!r[0]?.ok) fail(400, r[0]?.error || 'Not sent');
  return { ok: true };
});
route('POST', '/orders/:id/email', async ({ params, body }) => {
  const o = await db.get('SELECT * FROM orders WHERE id = ?', [params.id]) || fail(404, 'Order not found');
  const message = String(body.message || '').trim();
  if (!message) fail(400, 'Write a message.');
  const r = await notify('support_reply', { order: o, only: ['email'], force: true, vars: { message: message.slice(0, 5000) } });
  if (!r[0]?.ok) fail(400, r[0]?.error || 'Not sent');
  await db.insert('order_events', { source: 'admin', order_id: o.id, kind: 'note', message: `E-mail sent to customer: ${message.slice(0, 300)}`, created_at: now() });
  return { ok: true };
});
route('POST', '/customers/:id', async ({ params, body }) => {
  const c = await db.get('SELECT id, email FROM customers WHERE id = ?', [params.id]) || fail(404, 'Not found');
  const upd = {};
  for (const k of ['first_name', 'last_name', 'note', 'tags']) if (body[k] !== undefined) upd[k] = String(body[k] || '').slice(0, k === 'note' ? 5000 : 255);
  if (body.country !== undefined) upd.country = String(body.country || '').toUpperCase().slice(0, 2) || null;
  if (body.accepts_marketing !== undefined) upd.accepts_marketing = body.accepts_marketing ? 1 : 0;
  if (body.billing_address !== undefined) upd.billing_address = body.billing_address ? JSON.stringify(body.billing_address) : null;
  if (Object.keys(upd).length) await db.update('customers', upd, 'id = ?', [c.id]);
  return { ok: true };
});
route('GET', '/subscribers', async () => ({ rows: await db.all('SELECT * FROM subscribers ORDER BY created_at DESC LIMIT 5000') }));
route('GET', '/messages', async () => ({ rows: await db.all('SELECT * FROM messages ORDER BY id DESC LIMIT 500') }));

// ---------- discounts ----------
route('GET', '/discounts', async () => {
  const rows = await db.all('SELECT * FROM discounts ORDER BY code');
  const used = Object.fromEntries((await db.all("SELECT discount_code AS c, COUNT(*) AS n FROM orders WHERE discount_code IS NOT NULL AND status NOT IN ('pending','failed','cancelled') GROUP BY discount_code")).map((r) => [r.c, Number(r.n)]));
  return { rows: rows.map((d) => ({ ...d, used: used[d.code] || 0 })), categories: await db.all('SELECT id, title FROM categories ORDER BY title'), brands: await db.all('SELECT id, name FROM brands ORDER BY name') };
});
route('POST', '/discounts', async ({ body }) => {
  const code = String(body.code || '').toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  if (!code) fail(400, 'Code is required.');
  if (body.action !== 'delete') {
    const v = Number(body.value) || 0;
    if (body.type === 'percent' && !(v > 0 && v <= 100)) fail(400, 'Percent off must be between 1 and 100.');
    if (body.type === 'fixed' && !(v > 0)) fail(400, 'Enter the amount off.');
    if (body.starts_at && body.ends_at && String(body.ends_at) < String(body.starts_at)) fail(400, 'The end date is before the start date.');
    // products are chosen by their URL handle (…/products/<handle>)
    if (body.applies_to === 'products' && body.target_handles !== undefined) {
      const hs = String(body.target_handles || '').split(/[,\s]+/).map((x) => x.trim().replace(/^.*\/products\//, '').replace(/[?#].*$/, '')).filter(Boolean);
      const found = hs.length ? await db.all(`SELECT id, handle FROM products WHERE handle IN (${hs.map(() => '?').join(',')})`, hs) : [];
      const missing = hs.filter((h) => !found.some((f) => f.handle === h));
      if (missing.length) fail(400, `Product not found: ${missing.slice(0, 5).join(', ')}`);
      body.target_ids = found.map((f) => f.id);
    }
    if (body.applies_to && body.applies_to !== 'all' && ![].concat(body.target_ids || []).length) fail(400, 'Choose at least one category, brand or product for this code.');
  }
  if (body.action === 'delete') await db.run('DELETE FROM discounts WHERE code = ?', [code]);
  else await db.upsert('discounts', { code, type: ['percent', 'fixed', 'free_shipping'].includes(body.type) ? body.type : 'percent', value: Number(body.value) || 0, min_subtotal: Number(body.min_subtotal) || 0, first_order_only: body.first_order_only ? 1 : 0, usage_limit: Number(body.usage_limit) || 0, starts_at: body.starts_at || null, ends_at: body.ends_at || null, active: body.active ? 1 : 0,
    once_per_customer: body.once_per_customer ? 1 : 0, max_discount: Math.max(0, Number(body.max_discount) || 0),
    countries: String(body.countries || '').toUpperCase().split(/[,\s]+/).filter((x) => /^[A-Z]{2}$/.test(x)).join(',') || null,
    applies_to: ['all', 'categories', 'brands', 'products'].includes(body.applies_to) ? body.applies_to : 'all',
    target_ids: [].concat(body.target_ids || []).map(Number).filter(Boolean).join(',') || null, note: String(body.note || '').slice(0, 250) || null }, ['code']);
  return { ok: true };
});

// ---------- pages, theme sections, menus ----------
route('GET', '/pages', async () => ({ rows: await db.all('SELECT id, handle, title, template, published, updated_at FROM pages ORDER BY title') }));
route('GET', '/pages/:id', async ({ params }) => {
  if (params.id === 'new') return { page: { id: 0, handle: '', title: '', body: '', template: 'page', sections: [], published: 1 } };
  const p = await db.get('SELECT * FROM pages WHERE id = ?', [params.id]) || fail(404, 'Not found');
  return { page: { ...p, sections: parseJSON(p.sections, []) } };
});
route('POST', '/pages', async ({ body }) => {
  const id = Number(body.id) || 0;
  if (body.action === 'delete') { await db.run('DELETE FROM pages WHERE id = ?', [id]); await invalidate(); return { ok: true }; }
  if (!String(body.title || '').trim()) fail(400, 'Title is required.');
  let handle = slugify(body.handle || body.title);
  if (await db.get('SELECT id FROM pages WHERE handle = ? AND id <> ?', [handle, id])) handle += '-2';
  const d = { title: body.title, handle, body: body.body || '', template: body.template === 'sections' ? 'sections' : 'page', sections: JSON.stringify(body.sections || []), seo_title: body.seo_title || '', seo_description: body.seo_description || '', published: body.published ? 1 : 0, updated_at: now() };
  const nid = id ? (await db.update('pages', d, 'id = ?', [id]), id) : await db.insert('pages', d);
  await invalidate();
  if (nid) await dropDraft(`page:${nid}`);
  return { ok: true, id: nid, handle };
});
route('GET', '/schemas', async () => ({ schemas: SCHEMAS }));
route('GET', '/templates/:k', async ({ params }) => ({ sections: parseJSON(await db.val('SELECT data FROM templates WHERE k = ?', [params.k]), []) }));
route('POST', '/templates/:k', async ({ params, body }) => {
  if (!['index', 'header', 'footer', 'product', 'collection', 'cart', 'search'].includes(params.k)) fail(400, 'Unknown template');
  await db.upsert('templates', { k: params.k, data: JSON.stringify(body.sections || []), updated_at: now() }, ['k']);
  await invalidate();
  return { ok: true };
});
// ---------- drafts: edit → live preview → publish (or reset) ----------
const DRAFT_KEY = /^(tpl:(index|header|footer|product|collection|cart|search)|settings|menu:[\w-]{1,60}|(product|brand|category|page):\d{1,12})$/;
const TPL_KEYS = ['index', 'header', 'footer', 'product', 'collection', 'cart', 'search'];
route('GET', '/drafts', async () => ({ rows: await draftKeys() }));
route('GET', '/drafts/:k', async ({ params }) => { if (!DRAFT_KEY.test(params.k)) fail(400, 'Unknown draft'); return { draft: await getDraft(params.k) }; });
route('POST', '/drafts/:k', async ({ params, body, admin }) => {
  if (!DRAFT_KEY.test(params.k)) fail(400, 'Unknown draft');
  let data = body.data;
  if (params.k === 'settings') data = Object.fromEntries(Object.entries(data || {}).filter(([k]) => PREVIEW_SETTINGS.includes(k)).map(([k, v]) => [k, String(v ?? '')]));
  if (JSON.stringify(data ?? null).length > 2_000_000) fail(400, 'Too big');
  await saveDraft(params.k, data, admin.email);
  return { ok: true };
});
route('POST', '/drafts/:k/discard', async ({ params }) => { if (!DRAFT_KEY.test(params.k)) fail(400, 'Unknown draft'); await dropDraft(params.k); return { ok: true }; });
route('POST', '/drafts/:k/publish', async ({ params }) => {
  const k = params.k;
  const d = await getDraft(k);
  if (!d) fail(404, 'Nothing to publish');
  if (k.startsWith('tpl:')) { const t = k.slice(4); if (!TPL_KEYS.includes(t)) fail(400, 'Unknown template'); await db.upsert('templates', { k: t, data: JSON.stringify(d.data || []), updated_at: now() }, ['k']); }
  else if (k === 'settings') { for (const [sk, v] of Object.entries(d.data || {})) if (PREVIEW_SETTINGS.includes(sk)) await db.upsert('settings', { k: sk, v: String(v ?? '') }, ['k']); }
  else if (k.startsWith('menu:')) { const h = k.slice(5); const old = await db.get('SELECT title FROM menus WHERE handle = ?', [h]); await db.upsert('menus', { handle: h, title: old?.title || h, items: JSON.stringify(d.data || []) }, ['handle']); if (h === 'main-menu') await db.upsert('settings', { k: 'menu_auto', v: '0' }, ['k']); }
  else fail(400, 'Publish this from its editor');
  await dropDraft(k);
  await invalidate();
  return { ok: true };
});

route('GET', '/menus', async () => ({ rows: (await db.all('SELECT * FROM menus')).map((m) => ({ ...m, items: parseJSON(m.items, []) })) }));
route('POST', '/menus', async ({ body }) => {
  if (body.action === 'rebuild') { await rebuildMainMenu(true); await invalidate(); return { ok: true }; }
  const handle = slugify(body.handle || body.title);
  if (body.action === 'delete') await db.run('DELETE FROM menus WHERE handle = ?', [handle]);
  else await db.upsert('menus', { handle, title: body.title || handle, items: JSON.stringify(body.items || []) }, ['handle']);
  if (handle === 'main-menu') await db.upsert('settings', { k: 'menu_auto', v: '0' }, ['k']);
  await invalidate();
  return { ok: true };
});

// ---------- Markets & Pricing ----------
route('GET', '/markets', async () => marketsData());
route('POST', '/markets/country', async ({ body }) => saveCountry(body.country || {}));
route('POST', '/markets/rules', async ({ body }) => saveRules(body.country, body.rules));
route('POST', '/markets/payment', async ({ body }) => savePayment(body.country, body.method, !!body.on));
route('POST', '/markets/method', async ({ body }) => saveMethod(body));
route('POST', '/markets/preview', async ({ body }) => marketPreview(body));
route('GET', '/markets/products', async ({ q }) => ({ rows: await productSearch(q.q) }));
route('GET', '/markets/export', async () => exportMarkets());
route('POST', '/markets/import', async ({ body }) => importMarkets(body.data));

// ---------- countries, currencies, settings, redirects ----------
route('GET', '/countries', async () => ({ countries: await db.all('SELECT * FROM countries ORDER BY active DESC, sort, name'), currencies: await db.all('SELECT * FROM currencies ORDER BY code') }));
// states / provinces: tax and price change per state
route('GET', '/regions', async ({ q }) => ({ regions: await db.all('SELECT * FROM regions WHERE country = ? ORDER BY name', [String(q.country || '').toUpperCase()]) }));
route('POST', '/regions', async ({ body }) => {
  const country = String(body.country || '').toUpperCase();
  if (!/^[A-Z]{2}$/.test(country)) fail(400, 'Choose a country');
  const num = (v) => (v === '' || v == null ? null : Number(v));
  for (const r of body.regions || []) {
    const code = String(r.code || '').trim().toUpperCase();
    if (!/^[A-Z0-9-]{1,10}$/.test(code) || !String(r.name || '').trim()) continue;
    if (r.delete) { await db.run('DELETE FROM regions WHERE country = ? AND code = ?', [country, code]); continue; }
    const tax = num(r.tax_rate), red = num(r.tax_reduced);
    if ((tax != null && !(tax >= 0 && tax <= 50)) || (red != null && !(red >= 0 && red <= 50))) fail(400, `Tax for ${r.name} must be between 0 and 50 %.`);
    await db.upsert('regions', { country, code, name: String(r.name).trim().slice(0, 80), tax_rate: tax, tax_reduced: red, price_adjust: Math.max(-90, Math.min(500, Number(r.price_adjust) || 0)), active: r.active === 0 || r.active === false ? 0 : 1 }, ['country', 'code']);
  }
  await invalidate();
  return { ok: true };
});
route('POST', '/countries', async ({ body }) => {
  for (const c of body.countries || []) {
    const code = String(c.code || '').toUpperCase();
    if (!/^[A-Z]{2}$/.test(code) || !c.name) continue;
    await db.upsert('countries', { code, name: c.name, currency: String(c.currency || 'USD').toUpperCase(), tax_rate: Number(c.tax_rate) || 0, tax_reduced: Number(c.tax_reduced) || 0, price_adjust: Math.max(-90, Math.min(500, Number(c.price_adjust) || 0)), min_order: Math.max(0, Number(c.min_order) || 0), tax_included: c.tax_included ? 1 : 0, tax_label: c.tax_label || 'Tax', shipping_fee: Number(c.shipping_fee) || 0, free_over: Number(c.free_over) || 0, delivery_days: c.delivery_days || '', active: c.active ? 1 : 0, sort: Number(c.sort) || 100 }, ['code']);
  }
  let added = false;
  for (const c of body.currencies || []) {
    const code = String(c.code || '').toUpperCase();
    if (!/^[A-Z]{3}$/.test(code)) continue;
    // rates are automatic (server/fx.js): a save never overwrites the stored rate; a new currency gets its rate right away
    const ex = await db.get('SELECT rate FROM currencies WHERE code = ?', [code]);
    if (!ex) added = true;
    await db.upsert('currencies', { code, symbol: c.symbol || code, rate: code === 'USD' ? 1 : ex ? Number(ex.rate) : 1, decimals: Number(c.decimals) || 0, rounding: ['none', '0.99', 'whole'].includes(c.rounding) ? c.rounding : 'none', active: 1 }, ['code']);
  }
  if (added) await updateRates({ reason: 'new currency' });
  await invalidate();
  return { ok: true };
});
route('POST', '/currencies/update-rates', async () => {
  const r = await updateRates({ reason: 'admin' });
  if (!r.ok) fail(502, r.error);
  return { ok: true, updated: r.updated, date: r.date, source: r.source, kept: r.kept, missing: r.missing, status: await fxStatus() };
});
route('GET', '/fx/status', async () => fxStatus());

// ---------- change the store's domain everywhere (logic in server/domain.js) ----------
route('GET', '/domain', async () => ({ url: siteBase(), host: siteHost(), env: process.env.PUBLIC_URL || '', old: String(setting('old_domains') || '').split(',').filter(Boolean) }));
route('POST', '/domain', async ({ body }) => changeDomain(body.url, { emails: !!body.emails }));
route('GET', '/settings', async () => {
  const s = { ...settings() };
  for (const k of SECRET_KEYS) s[k] = s[k] ? '••••••••' : '';
  return { settings: s, env: fromEnv() };
});
route('POST', '/settings', async ({ body }) => {
  for (const [k, v] of Object.entries(body.settings || {})) {
    if (SECRET_KEYS.includes(k) && (v === '••••••••' || v === undefined)) continue;
    if (!/^[a-z0-9_]{1,100}$/.test(k)) continue;
    if (k === 'base_currency' || k.startsWith('fx_') || k === 'old_domains' || k === 'public_url' || k === 'r2_cdn' || k === 'maintenance_mode') continue; // public_url: Change domain button // base is always USD; fx_* are written by the rate job
    await db.upsert('settings', { k, v: v == null ? '' : String(v) }, ['k']);
  }
  await invalidate();
  if (['verification_mode', 'store_market'].some((k) => k in (body.settings || {}))) { await refreshCounts(); await invalidate(); }
  return { ok: true };
});
// checks the Firebase project with the public web key: which domains may use Google / phone sign-in
route('GET', '/auth-check', async ({ req }) => {
  const s = settings();
  const out = { projectId: s.firebase_project_id, apiKey: !!s.firebase_api_key, authDomain: s.firebase_auth_domain, site: '', domains: [], domainOk: null, providers: null, error: '' };
  try { out.site = new URL(siteBase() || `https://${req.headers.host}`).hostname; } catch { /* */ }
  if (!s.firebase_api_key) { out.error = 'No Firebase web API key in Settings → Login.'; return out; }
  try {
    const r = await fetch(`https://www.googleapis.com/identitytoolkit/v3/relyingparty/getProjectConfig?key=${encodeURIComponent(s.firebase_api_key)}`, { headers: { Referer: `https://${out.site}/` }, signal: AbortSignal.timeout(10000) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { out.error = j.error?.message || `HTTP ${r.status}`; return out; }
    out.projectId = j.projectId || out.projectId;
    out.domains = j.authorizedDomains || [];
    out.domainOk = out.domains.some((d) => d === out.site || out.site.endsWith(`.${d}`));
    if (Array.isArray(j.idpConfig)) out.providers = j.idpConfig.map((p) => ({ provider: p.provider, enabled: p.enabled !== false }));
  } catch (e) { out.error = e.message; }
  return out;
});
route('POST', '/settings/test-paypal', async () => testPaypal());
route('POST', '/settings/test-cashfree', async () => testCashfree());
route('POST', '/settings/test-mail', async ({ admin }) => {
  const ok = await sendMail(setting('notify_email') || admin.email, `Test e-mail from ${setting('store_name')}`, '<p>Your store e-mail works.</p>');
  if (!ok) fail(400, 'Fill in the SMTP settings first.');
  return { ok: true };
});
route('GET', '/redirects', async () => ({ rows: await db.all('SELECT * FROM redirects ORDER BY from_path LIMIT 5000') }));
route('POST', '/redirects', async ({ body }) => {
  if (body.action === 'delete') await db.run('DELETE FROM redirects WHERE from_path = ?', [body.from_path]);
  else for (const r of body.rows || [{ from_path: body.from_path, to_path: body.to_path }]) {
    const from = '/' + String(r.from_path || '').replace(/^https?:\/\/[^/]+/, '').replace(/^\/+/, '');
    if (from.length > 1 && r.to_path) await db.upsert('redirects', { from_path: from.slice(0, 190), to_path: r.to_path, code: 301 }, ['from_path']);
  }
  return { ok: true };
});

// ---------- admin users ----------
route('GET', '/admins', async () => ({ rows: await db.all('SELECT id, email, name, role, created_at FROM admins') }));
route('POST', '/admins', async ({ body, admin }) => {
  if (admin.role !== 'owner') fail(403, 'Only the owner can manage staff.');
  if (body.action === 'delete') { if (Number(body.id) === admin.id) fail(400, 'You cannot remove yourself.'); await db.run('DELETE FROM admins WHERE id = ?', [body.id]); return { ok: true }; }
  if (body.password) {
    if (String(body.password).length < 8) fail(400, 'Password: 8+ characters.');
    const ex = await db.get('SELECT id FROM admins WHERE email = ?', [String(body.email).toLowerCase()]);
    if (ex) await db.update('admins', { password_hash: hashPassword(body.password), name: body.name || '' }, 'id = ?', [ex.id]);
    else await db.insert('admins', { email: String(body.email).toLowerCase(), name: body.name || '', password_hash: hashPassword(body.password), role: body.role === 'owner' ? 'owner' : 'staff', created_at: now() });
  }
  return { ok: true };
});

// ---------- files + import ----------
route('POST', '/upload', async ({ req }) => {
  const { files } = parseMultipart(await readBody(req, 12 * 1024 * 1024), req.headers['content-type']);
  const out = [];
  for (const f of files) out.push(await saveFile(f));
  return { files: out };
});
// ---------- reviews ----------
route('GET', '/reviews', async ({ q }) => ({ rows: await db.all(`SELECT r.*, p.title AS product, p.handle, c.email FROM reviews r LEFT JOIN products p ON p.id = r.product_id LEFT JOIN customers c ON c.id = r.customer_id ${q.status ? 'WHERE r.status = ?' : ''} ORDER BY r.id DESC LIMIT 200`, q.status ? [q.status] : []), statuses: REVIEW_STATUSES }));
route('POST', '/reviews/:id', async ({ params, body }) => {
  if (body.action === 'delete') { const r = await db.get('SELECT product_id FROM reviews WHERE id = ?', [params.id]); await db.run('DELETE FROM reviews WHERE id = ?', [params.id]); if (r) await syncProductReviews(r.product_id); return { ok: true }; }
  return setReviewStatus(Number(params.id), body.status);
});

// ---------- shipping methods ----------
route('GET', '/shipping-methods', async () => ({ rows: await db.all('SELECT * FROM shipping_methods ORDER BY sort, id'), base: setting('base_currency') }));
route('POST', '/shipping-methods', async ({ body }) => {
  const id = Number(body.id) || 0;
  if (body.action === 'delete') await db.run('DELETE FROM shipping_methods WHERE id = ?', [id]);
  else {
    if (!String(body.name || '').trim()) fail(400, 'Name is required.');
    const d = { name: String(body.name).trim().slice(0, 120), description: String(body.description || '').slice(0, 255), countries: String(body.countries || '*').toUpperCase().replace(/[^A-Z*,\s]/g, '').slice(0, 2000) || '*',
      price: Number(body.price) || 0, per_kg: Number(body.per_kg) || 0, free_over: Number(body.free_over) || 0, min_days: Number(body.min_days) || 0, max_days: Number(body.max_days) || 0, active: body.active === false || body.active === 0 ? 0 : 1, sort: Number(body.sort) || 0 };
    if (id) await db.update('shipping_methods', d, 'id = ?', [id]); else await db.insert('shipping_methods', d);
  }
  clearMethods();
  return { ok: true };
});

// ---------- inbox: website chat + WhatsApp + contact form ----------
route('GET', '/inbox', async ({ q }) => {
  const w = ['1=1'], p = [];
  if (q.status) { w.push('status = ?'); p.push(q.status); }
  if (q.channel) { w.push('channel = ?'); p.push(q.channel); }
  if (q.q) { w.push('(name LIKE ? OR email LIKE ? OR phone LIKE ? OR last_text LIKE ?)'); p.push(...Array(4).fill(`%${q.q}%`)); }
  const rows = await db.all(`SELECT id, channel, status, name, email, phone, last_text, unread, last_at, customer_id FROM conversations WHERE ${w.join(' AND ')} ORDER BY last_at DESC LIMIT 100`, p);
  const counts = Object.fromEntries((await db.all('SELECT status, COUNT(*) AS n FROM conversations GROUP BY status')).map((r) => [r.status, Number(r.n)]));
  return { rows, counts, contact: Number(await db.val('SELECT COUNT(*) FROM messages')), ai: aiReady() };
});
route('GET', '/inbox/contact', async () => ({ rows: await db.all('SELECT * FROM messages ORDER BY id DESC LIMIT 200') }));
route('GET', '/inbox/:id', async ({ params, q }) => {
  const c = await db.get('SELECT * FROM conversations WHERE id = ?', [params.id]) || fail(404, 'Not found');
  if (c.unread) await db.update('conversations', { unread: 0 }, 'id = ?', [c.id]);
  const orders = c.customer_id ? await db.all('SELECT id, number, status, total, currency, created_at FROM orders WHERE customer_id = ? ORDER BY id DESC LIMIT 5', [c.customer_id]) : c.email ? await db.all('SELECT id, number, status, total, currency, created_at FROM orders WHERE email = ? ORDER BY id DESC LIMIT 5', [c.email]) : [];
  return { conv: c, messages: await messagesOf(c.id, q.after), orders };
});
route('POST', '/inbox/:id', async ({ params, body, admin }) => {
  const id = Number(params.id);
  if (body.action === 'reply') return agentReply(id, body.text, admin.email);
  if (body.action === 'close') { await db.update('conversations', { status: 'closed', unread: 0 }, 'id = ?', [id]); await addMessage(id, 'system', 'Chat closed by the team. Write again any time.'); return { ok: true }; }
  if (body.action === 'bot') { await db.update('conversations', { status: 'bot' }, 'id = ?', [id]); await addMessage(id, 'system', 'The store assistant is answering again.'); return { ok: true }; }
  if (body.action === 'open') { await db.update('conversations', { status: 'open', assigned: admin.email }, 'id = ?', [id]); return { ok: true }; }
  fail(400, 'Unknown action');
});
route('POST', '/inbox-test-ai', async ({ body }) => {
  if (!aiReady()) fail(400, 'Add an AI key first (AI_API_KEY in Hostinger, or here) and switch the AI on.');
  let r;
  try { r = await aiChat('You are a test. Reply with one short friendly sentence.', [{ role: 'user', content: String(body.text || 'Say hello') }], { maxTokens: 200 }); }
  catch (e) { console.error('[AI test]', e.message); fail(400, /abort|timeout/i.test(e.message) ? 'The AI provider did not answer in time – try again.' : /fetch failed|ENOTFOUND|ECONNREFUSED/i.test(e.message) ? 'The server could not reach the AI provider – try again in a minute.' : e.message.startsWith('AI:') ? e.message : `AI: ${e.message}`); }
  if (!r) fail(400, 'AI answered with empty text – check the model name (or leave Model empty for the default).');
  return { ok: true, reply: r };
});

// ---------- media library (picker with thumbnails) ----------
const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/svg+xml': 'svg', 'image/avif': 'avif', 'image/x-icon': 'ico', 'image/vnd.microsoft.icon': 'ico' };
route('GET', '/media', async ({ q }) => {
  const per = 60, page = pageOf(q), term = String(q.q || '').trim();
  if (q.source === 'products') {
    const w = term ? 'WHERE p.title LIKE ?' : '';
    const pr = term ? [`%${term}%`] : [];
    const rows = await db.all(`SELECT i.url, p.title AS name, p.id AS product_id FROM product_images i JOIN products p ON p.id = i.product_id ${w} ORDER BY p.id DESC, i.sort LIMIT ${per} OFFSET ${(page - 1) * per}`, pr);
    const total = Number(await db.val(`SELECT COUNT(*) FROM product_images i JOIN products p ON p.id = i.product_id ${w}`, pr));
    return { total, rows };
  }
  if (q.source === 'brands') {
    const rows = await db.all(`SELECT logo AS url, name FROM brands WHERE logo IS NOT NULL AND logo <> '' ${term ? 'AND name LIKE ?' : ''} ORDER BY name LIMIT ${per} OFFSET ${(page - 1) * per}`, term ? [`%${term}%`] : []);
    return { total: rows.length < per ? (page - 1) * per + rows.length : page * per + 1, rows };
  }
  const w = term ? 'WHERE name LIKE ?' : '';
  const pr = term ? [`%${term}%`] : [];
  const rows = await db.all(`SELECT id, name, mime, size, created_at FROM files ${w} ORDER BY created_at DESC LIMIT ${per} OFFSET ${(page - 1) * per}`, pr);
  return { total: Number(await db.val(`SELECT COUNT(*) FROM files ${w}`, pr)), rows: rows.map((f) => ({ ...f, url: `/files/${f.id}.${EXT[f.mime] || 'bin'}` })) };
});
route('POST', '/media/delete', async ({ body }) => {
  const ids = (body.ids || []).map(String).filter((x) => /^[A-Za-z0-9_-]{6,40}$/.test(x)).slice(0, 200);
  if (ids.length) await deleteFromR2(`id IN (${ids.map(() => '?').join(',')})`, ids);
  for (const id of ids) await db.run('DELETE FROM files WHERE id = ?', [id]);
  return { ok: true, deleted: ids.length };
});
route('POST', '/media/rename', async ({ body }) => { await db.run('UPDATE files SET name = ? WHERE id = ?', [String(body.name || '').slice(0, 250), String(body.id || '')]); return { ok: true }; });
route('POST', '/import/shopify', async ({ req }) => {
  const { fields, files } = parseMultipart(await readBody(req, 300 * 1024 * 1024), req.headers['content-type']);
  const prod = files.find((f) => f.field === 'products');
  if (!prod) fail(400, 'Choose the Shopify products CSV.');
  const map = files.find((f) => f.field === 'map');
  const stats = await importShopify(prod.data.toString('utf8'), map ? map.data.toString('utf8') : seedFile('product-map.csv'), Number(fields.fx) || 1);
  if (fields.brands === '1') stats.brands = await importBrands(seedFile('brands.csv'));
  await rebuildMainMenu(setting('menu_auto', '1') === '1'); await invalidate();
  resetImageHosts();
  // copy this file's pictures to our own server straight away (runs in the background)
  if (stats.ids.length && setting('packs_124') !== '0') { try { stats.packs = await packs124(stats.ids); } catch (e) { console.error('[packs]', e.message); } }
  if (fields.copy === '1' && stats.ids.length && (await downloadsOn())) stats.copying = copyImages({ productIds: stats.ids, force: true });
  return stats;
});
route('POST', '/products/delete-all', async ({ body, admin }) => {
  if (String(body.confirm || '') !== 'DELETE ALL') fail(400, 'Type DELETE ALL to confirm.');
  if (admin?.role && admin.role !== 'owner') fail(403, 'Only the store owner can do this.');
  const r = await deleteAllProducts();
  await rebuildMainMenu(setting('menu_auto', '1') === '1'); await invalidate();
  return { ok: true, ...r };
});
// ---------- Cloudflare R2 picture storage ----------
route('GET', '/r2/status', async () => r2Status());
route('POST', '/r2/test', async () => { if (!r2Enabled()) fail(400, 'R2 is not set up yet (environment variables).'); try { return { ok: await r2Test() }; } catch (e) { fail(400, `R2 error: ${e.message}`); } });
route('POST', '/r2/move', async () => ({ started: moveToR2() }));
route('POST', '/products/packs-124', async () => ({ changed: await packs124() }));
route('GET', '/launch', async () => launchStatus());
route('POST', '/launch', async ({ body }) => { await setLaunch(!!body.on); return launchStatus(); });
route('POST', '/launch/coupon', async () => ({ code: await ensureLaunchCoupon() }));
route('POST', '/launch/email', async () => emailLaunch());
route('GET', '/launch/signups', async () => ({ rows: await launchSignups() }));
route('POST', '/r2/cdn', async ({ body }) => {
  const on = !!body.on;
  if (on) {
    const st = await r2Status();
    if (!st.enabled) fail(400, 'Set up R2 first.');
    if (!st.cdnUrl) fail(400, 'Add R2_PUBLIC_URL (e.g. https://cdn.desistore.eu) to the server environment and redeploy.');
    if (st.inDb || st.noSizes) fail(400, `First press "Move pictures to R2" – ${st.inDb + st.noSizes} pictures still need it.`);
  }
  await db.upsert('settings', { k: 'r2_cdn', v: on ? '1' : '0' }, ['k']);
  await invalidate();
  return { ok: true, on };
});
route('POST', '/r2/stop', async () => ({ ok: true, stopping: await stopR2Move() }));
route('POST', '/import/stop', async () => ({ ok: true, stopping: await requestImportStop(false) }));
route('GET', '/import/status', async () => ({ job: await jobStatus('import') }));
route('POST', '/media/stop', async () => ({ ok: true, stopping: await stopImages() }));
route('POST', '/media/downloads', async ({ body }) => { await setDownloads(!!body.on); return { ok: true, on: !!body.on }; });
route('POST', '/media/upload-zip', async ({ req }) => {
  const { files } = parseMultipart(await readBody(req, 220 * 1024 * 1024), req.headers['content-type']);
  const f = files.find((x) => /\.zip$/i.test(x.filename || '')) || files[0];
  if (!f) fail(400, 'Choose a .zip file.');
  return importPictureZip(f.data);
});
route('POST', '/media/copy', async ({ body }) => ({ started: copyImages({ force: !!body.force }) }));
route('GET', '/media/status', async () => ({ job: await jobStatus('images'), downloads: await downloadsOn(), external: Number(await db.val("SELECT COUNT(DISTINCT url) FROM product_images WHERE url LIKE 'http%' AND url NOT LIKE '%/files/%'")), noLogo: Number(await db.val("SELECT COUNT(*) FROM brands WHERE (logo IS NULL OR logo = '') AND product_count > 0")) }));
route('POST', '/media/brand-logos', async ({ body }) => brandLogosFromShopify(body.url));
route('POST', '/import/brands', async ({ req }) => {
  const { files } = parseMultipart(await readBody(req, 20 * 1024 * 1024), req.headers['content-type']);
  const f = files[0];
  const n = await importBrands(f ? f.data.toString('utf8') : seedFile('brands.csv'));
  await invalidate();
  return { brands: n };
});

export async function handleAdminApi(req, res, path, query) {
  const r = R.find((x) => x.method === req.method && x.re.test(path));
  if (!r) return json(res, { error: 'Not found' }, 404);
  try {
    const admin = await getAdmin(req);
    if (!r.open && !admin) return json(res, { error: 'Please sign in', auth: false }, 401);
    if (req.method === 'POST' && !r.open) {
      // only our own admin page may send changes (CSRF guard)
      const origin = req.headers.origin || '';
      if (origin && origin.replace(/^https?:\/\//, '') !== req.headers.host) return json(res, { error: 'Bad origin' }, 403);
      if (req.headers['x-requested-with'] !== 'admin') return json(res, { error: 'Bad request' }, 403);
    }
    const isUpload = /multipart\/form-data/.test(req.headers['content-type'] || '');
    const body = req.method === 'POST' && !isUpload ? await readJSON(req) : {};
    const out = await r.fn({ req, res, body, q: query, params: r.re.exec(path).groups || {}, admin });
    if (!res.writableEnded) json(res, out ?? { ok: true });
  } catch (e) {
    if (!e.status) console.error(e);
    if (!res.writableEnded) json(res, { error: e.status ? e.message : 'Something went wrong – check the server log.' }, e.status || 500);
  }
}
