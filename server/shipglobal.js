// ShipGlobal (app.shipglobal.in) – direct API, no 17TRACK needed for these parcels.
//
//   • send an order   POST /apiv1/order/add            (invoice, package, address, items with HSN)
//   • tracking        POST /apiv1/tools/tracking        (events with SGE_… codes → our shipment statuses)
//   • cancel          POST /apiv1/order/cancelRefundOrder
//
// Login: your ShipGlobal e-mail + password. Put them in Hostinger → Environment variables
// (SHIPGLOBAL_EMAIL, SHIPGLOBAL_PASSWORD) – or in Admin → Settings → ShipGlobal. They are never sent
// to the browser and never written into the code.
import { db, now } from './db.js';
import { setting, settings } from './store.js';
import { fail, parseJSON } from './util.js';
import { addShipment, getShipment, saveTracking, deleteShipment } from './tracking.js';

const BASE = 'https://app.shipglobal.in/apiv1';
export const SG_CURRENCIES = ['AED', 'AUD', 'CAD', 'EUR', 'GBP', 'INR', 'SAR', 'USD'];
const EU = ['AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE'];

export const sgReady = () => !!(setting('shipglobal_user') && setting('shipglobal_pass'));

// ---------- API ----------
export function sgMessage(j) {
  if (!j || typeof j !== 'object') return '';
  const parts = [];
  const add = (v) => {
    if (v == null || v === '') return;
    if (Array.isArray(v)) v.forEach(add);
    else if (typeof v === 'object') Object.entries(v).forEach(([k, x]) => (typeof x === 'string' ? parts.push(/^\d+$/.test(k) ? x : `${k}: ${x}`) : add(x)));
    else parts.push(String(v));
  };
  add(j.msg ?? j.message ?? j.error ?? j.errors ?? j.data?.msg ?? j.data?.errors);
  return [...new Set(parts)].join(' · ').slice(0, 480);
}
export async function sg(path, body, { timeout = 30000 } = {}) {
  const user = setting('shipglobal_user'), pass = setting('shipglobal_pass');
  if (!user || !pass) fail(400, 'Add your ShipGlobal login in Settings → ShipGlobal (or SHIPGLOBAL_EMAIL / SHIPGLOBAL_PASSWORD in Hostinger) first.');
  let r;
  try {
    r = await fetch(BASE + path, {
      method: 'POST',
      // the docs show both: Basic auth and "Username / Password" headers – we send both
      headers: { 'Content-Type': 'application/json', Accept: 'application/json', Username: user, Password: pass, Authorization: `Basic ${Buffer.from(`${user}:${pass}`).toString('base64')}` },
      body: JSON.stringify(body || {}), signal: AbortSignal.timeout(timeout),
    });
  } catch (e) { fail(502, `ShipGlobal did not answer (${e.name === 'TimeoutError' ? 'timeout' : e.message}).`); }
  const text = await r.text();
  let j; try { j = JSON.parse(text); } catch { j = { success: false, msg: text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 300) }; }
  if (!r.ok || j.success === false || j.status === false) {
    const e = new Error(sgMessage(j) || `ShipGlobal error (HTTP ${r.status})`);
    e.status = r.status === 401 || r.status === 403 ? 400 : 502; e.body = j; e.http = r.status;
    throw e;
  }
  return j;
}

// ---------- order → ShipGlobal ----------
const money2 = (v) => (Math.round(Number(v || 0) * 100) / 100).toFixed(2);
const digits = (v) => String(v || '').replace(/[^\d]/g, '');

/** everything ShipGlobal needs for this order; `over` = values typed in the admin (weight, box, service) */
export async function buildPayload(o, over = {}) {
  const s = settings();
  const a = parseJSON(o.shipping_address, {});
  const items = await db.all('SELECT oi.*, p.hsn, p.gst_rate, v.weight_g FROM order_items oi LEFT JOIN products p ON p.id = oi.product_id LEFT JOIN variants v ON v.id = oi.variant_id WHERE oi.order_id = ? ORDER BY oi.id', [o.id]);
  if (!items.length) fail(400, 'This order has no items.');
  const problems = [];
  // weight: product weights × quantity + packaging (or the weight typed in the admin)
  const itemsKg = items.reduce((t, i) => t + (Number(i.weight_g) || 0) * Number(i.qty), 0) / 1000;
  const packKg = (Number(s.shipglobal_pack_g) || 0) / 1000;
  const weight = Number(over.weight) > 0 ? Number(over.weight) : itemsKg > 0 ? itemsKg + packKg : 0;
  if (!(weight > 0)) problems.push('No weight: add weights to the products (Products → variants → Weight g) or type the parcel weight.');
  const dim = (k, d) => { const v = Number(over[k]) > 0 ? Number(over[k]) : Number(s[`shipglobal_box_${k[0]}`]) > 0 ? Number(s[`shipglobal_box_${k[0]}`]) : d; return v; };
  // prices: the order currency if ShipGlobal takes it, otherwise the base currency
  let cur = String(o.currency || '').toUpperCase(), rate = 1;
  if (!SG_CURRENCIES.includes(cur)) {
    const base = String(s.base_currency || 'USD').toUpperCase();
    if (!SG_CURRENCIES.includes(base)) fail(400, `ShipGlobal does not take ${cur} or ${base}. Supported: ${SG_CURRENCIES.join(', ')}.`);
    cur = base; rate = 1 / (Number(o.fx_rate) || 1);
  }
  // the invoice value is what the customer paid for the goods (order discount spread over the items)
  const sub = Number(o.subtotal) || 0;
  const factor = sub > 0 ? Math.max(0, (sub - Number(o.discount || 0)) / sub) : 1;
  const lines = items.map((i) => {
    const hsn = digits(i.hsn) || digits(s.shipglobal_hsn);
    if (!hsn) problems.push(`HSN code missing for “${i.title}” – add it on the product (Organization → HSN code) or a default HSN in Settings → ShipGlobal.`);
    const tax = i.gst_rate != null && i.gst_rate !== '' ? Number(i.gst_rate) : Number(s.shipglobal_tax_rate || 0);
    const line = {
      vendor_order_item_name: `${i.title}${i.variant_title ? ` - ${i.variant_title}` : ''}`.slice(0, 150),
      vendor_order_item_quantity: String(i.qty),
      vendor_order_item_unit_price: money2(Number(i.price) * factor * rate),
      vendor_order_item_hsn: hsn,
      vendor_order_item_tax_rate: String(Number.isFinite(tax) ? tax : 0),
    };
    if (i.sku) line.vendor_order_item_sku = String(i.sku).slice(0, 60);
    return line;
  });
  const phone = digits(a.phone || o.phone);
  if (!phone) problems.push('The delivery address has no phone number – add it in the order (customer) before sending.');
  for (const [k, l] of [['address1', 'street'], ['city', 'city'], ['zip', 'postal code'], ['country', 'country']]) if (!String(a[k] || '').trim()) problems.push(`The delivery address has no ${l}.`);
  // a cancelled ShipGlobal order keeps its invoice / reference – a new attempt gets "-2", "-3"…
  const tries = Number(await db.val("SELECT COUNT(*) FROM carrier_orders WHERE order_id = ? AND provider = 'shipglobal' AND status IN ('created','cancelled')", [o.id]));
  const suffix = tries ? `-${tries + 1}` : '';
  const p = {
    invoice_no: `${o.invoice_number || o.number}${suffix}`,
    invoice_date: String(o.paid_at || o.created_at || new Date().toISOString()).slice(0, 10),
    order_reference: `${o.number}${suffix}`,
    service: String(over.service || s.shipglobal_service || 'Shipglobal Direct'),
    package_weight: String(Math.round(weight * 1000) / 1000),
    package_length: String(dim('length', 10)),
    package_breadth: String(dim('breadth', 10)),
    package_height: String(dim('height', 10)),
    currency_code: cur,
    csb5_status: Number(s.shipglobal_csb5 || 0) ? 1 : 0,
    customer_shipping_firstname: String(a.first_name || '').slice(0, 60),
    customer_shipping_lastname: String(a.last_name || '').slice(0, 60) || '.',
    customer_shipping_mobile: phone,
    customer_shipping_email: o.email,
    customer_shipping_address: String(a.address1 || '').slice(0, 100),
    customer_shipping_address_2: String(a.address2 || '').slice(0, 100),
    customer_shipping_address_3: String(a.company || '').slice(0, 100),
    customer_shipping_city: String(a.city || '').slice(0, 60),
    customer_shipping_postcode: String(a.zip || '').trim(),
    customer_shipping_country_code: String(a.country || o.country || '').toUpperCase(),
    customer_shipping_state: String(a.province || '').slice(0, 60),
    vendor_order_items: lines,
  };
  if (s.shipglobal_high_value === '1') p['csb5-limit-confirmation'] = 1;
  if (s.shipglobal_pickup) p.address_nickname = s.shipglobal_pickup;
  if (s.shipglobal_customer_nickname) p.customer_nickname = s.shipglobal_customer_nickname;
  if (s.shipglobal_ioss && EU.includes(p.customer_shipping_country_code)) p.ioss_number = s.shipglobal_ioss;
  return { payload: p, problems: [...new Set(problems)], weight, itemsKg };
}

/** find the AWB / tracking number in ShipGlobal's answer (the field name is not fixed in the docs) */
export function findAwb(j) {
  const want = /^(awb(_?number|_no)?|tracking(_?number|_no|_id)?|awbno|awb_code|shipment_awb)$/i;
  let hit = '';
  const walk = (v, depth = 0) => {
    if (hit || depth > 6 || v == null) return;
    if (Array.isArray(v)) return v.forEach((x) => walk(x, depth + 1));
    if (typeof v === 'object') {
      for (const [k, x] of Object.entries(v)) if (!hit && want.test(k) && (typeof x === 'string' || typeof x === 'number') && String(x).trim().length >= 6) hit = String(x).trim();
      for (const x of Object.values(v)) walk(x, depth + 1);
    }
  };
  walk(j);
  if (!hit) hit = (JSON.stringify(j || {}).match(/\bSG\d{9,}\b/) || [''])[0];
  return hit;
}

const busy = new Set();
/** create the order at ShipGlobal and add the shipment (tracking then runs by itself) */
export async function sendToShipGlobal(o, { by = '', over = {}, auto = false } = {}) {
  if (busy.has(o.id)) fail(409, 'This order is being sent to ShipGlobal right now.');
  busy.add(o.id);
  try {
    const done = await db.get("SELECT * FROM carrier_orders WHERE order_id = ? AND provider = 'shipglobal' AND status = 'created' ORDER BY id DESC", [o.id]);
    if (done) fail(400, `Already sent to ShipGlobal${done.awb ? ` (AWB ${done.awb})` : ''}. Cancel it there first to send again.`);
    if (['cancelled', 'refunded', 'failed'].includes(o.status)) fail(400, 'This order is closed – it cannot be shipped.');
    const { payload, problems } = await buildPayload(o, over);
    if (problems.length) {
      if (auto) await db.insert('order_events', { source: 'shipping', order_id: o.id, kind: 'note', message: `ShipGlobal not sent automatically: ${problems.join(' ')}`, created_at: now() });
      fail(400, problems.join(' '));
    }
    const rowId = await db.insert('carrier_orders', { order_id: o.id, provider: 'shipglobal', status: 'sending', reference: payload.order_reference, request: JSON.stringify(payload), by_admin: by || (auto ? 'automatic' : null), created_at: now(), updated_at: now() });
    let j;
    try { j = await sg('/order/add', payload, { timeout: 45000 }); } catch (e) {
      await db.update('carrier_orders', { status: 'error', error: String(e.message).slice(0, 500), response: e.body ? JSON.stringify(e.body).slice(0, 20000) : null, updated_at: now() }, 'id = ?', [rowId]);
      await db.insert('order_events', { source: 'shipping', order_id: o.id, kind: 'note', message: `ShipGlobal refused the order: ${e.message}`, created_at: now() });
      throw e;
    }
    const awb = findAwb(j);
    await db.update('carrier_orders', { status: 'created', awb: awb || null, response: JSON.stringify(j).slice(0, 20000), updated_at: now() }, 'id = ?', [rowId]);
    await db.insert('order_events', { source: 'shipping', order_id: o.id, kind: 'shipment', message: `Order created at ShipGlobal (ref. ${payload.order_reference}${awb ? `, AWB ${awb}` : ''})${by ? ` – ${by}` : auto ? ' – automatic' : ''}`, created_at: now() });
    let shipmentId = null;
    if (awb && !(await db.get('SELECT id FROM shipments WHERE order_id = ? AND number = ?', [o.id, awb]))) {
      shipmentId = await addShipment(o.id, { carrier: 'shipglobal', number: awb, source: 'shipglobal', label: true, by: by || 'ShipGlobal' });
    }
    return { ok: true, awb, reference: payload.order_reference, shipmentId, response: j };
  } finally { busy.delete(o.id); }
}

/** called after a payment is confirmed (Settings → ShipGlobal → "Send automatically") */
export async function autoSend(o) {
  if (setting('shipglobal_auto') !== 'paid' || !sgReady() || !o) return;
  if (await db.get("SELECT id FROM carrier_orders WHERE order_id = ? AND provider = 'shipglobal' AND status IN ('created','sending')", [o.id])) return;
  await sendToShipGlobal(o, { auto: true }).catch((e) => console.error('ShipGlobal auto-send', o.number, e.message));
}

export async function cancelAtShipGlobal(o, { by = '' } = {}) {
  const row = await db.get("SELECT * FROM carrier_orders WHERE order_id = ? AND provider = 'shipglobal' AND status = 'created' ORDER BY id DESC", [o.id]);
  if (!row) fail(400, 'This order was not sent to ShipGlobal.');
  if (!row.awb) fail(400, 'No AWB number was saved for this ShipGlobal order – cancel it in the ShipGlobal panel.');
  const j = await sg('/order/cancelRefundOrder', { tracking: row.awb });
  await db.update('carrier_orders', { status: 'cancelled', response: JSON.stringify(j).slice(0, 20000), updated_at: now() }, 'id = ?', [row.id]);
  for (const sh of await db.all("SELECT id FROM shipments WHERE order_id = ? AND number = ? AND source = 'shipglobal'", [o.id, row.awb])) await deleteShipment(sh.id, by);
  await db.insert('order_events', { source: 'shipping', order_id: o.id, kind: 'note', message: `ShipGlobal order ${row.awb} cancelled: ${sgMessage(j) || 'done'}${by ? ` – ${by}` : ''}`, created_at: now() });
  return { ok: true, message: sgMessage(j) };
}

// ---------- tracking ----------
const CODE = {
  SGE_001: 'pending', SGE_002: 'pending', SGE_101: 'pending', SGE_102: 'pending', SGE_103: 'pending',
  SGE_104: 'in_transit', SGE_105: 'in_transit', SGE_106: 'in_transit', SGE_107: 'in_transit',
  SGE_201: 'in_transit', SGE_202: 'in_transit', SGE_203: 'in_transit', SGE_204: 'in_transit', SGE_205: 'in_transit', SGE_206: 'in_transit', SGE_207: 'in_transit', SGE_208: 'in_transit',
  SGE_301: 'in_transit', SGE_302: 'in_transit', SGE_305: 'in_transit', SGE_303: 'out_for_delivery', SGE_304: 'delivered',
  SGE_401: 'exception', SGE_402: 'exception', SGE_403: 'delivery_failed',
  SGE_501: 'available_for_pickup', SGE_502: 'exception', SGE_503: 'exception', SGE_504: 'exception', SGE_505: 'exception', SGE_506: 'exception',
  SGERROR_101: 'delivery_failed', SGERROR_102: 'delivery_failed', SGERROR_103: 'delivery_failed', SGERROR_104: 'exception',
};
export const sgStatus = (code) => CODE[String(code || '').toUpperCase()] || '';

/** ShipGlobal times have no zone – they are India time unless set otherwise */
function sgTime(v) {
  const t = String(v || '').trim();
  if (!t) return '';
  if (/[zZ]|[+-]\d\d:?\d\d$/.test(t)) return new Date(t).toISOString();
  const tz = /^[+-]\d\d:\d\d$/.test(setting('shipglobal_tz', '')) ? setting('shipglobal_tz') : '+05:30';
  const d = new Date(`${t.replace(' ', 'T')}${tz}`);
  return Number.isNaN(d.getTime()) ? '' : d.toISOString();
}

/** ShipGlobal tracking answer → our shipment data */
export function fromShipGlobal(data) {
  const info = data?.awbInfo || {};
  const raw = Array.isArray(data?.awbEvents) ? data.awbEvents : [];
  const events = raw.map((e) => {
    const code = e.awb_event_code || e.eventCode || '';
    const d = String(e.awb_history_comment ?? e.comment ?? '').trim();
    const l = String(e.awb_history_location ?? e.location ?? '').trim();
    return { t: sgTime(e.awb_history_datetime || e.datetime), d: d || code, l: l === '-' ? '' : l.replace(/^,\s*/, ''), s: sgStatus(code) || '', code };
  }).filter((e) => e.t && (e.d || e.s));
  events.sort((a, b) => b.t.localeCompare(a.t));
  // status = newest event that has a known code; else the text of the AWB status
  const top = events.find((e) => e.s);
  const infoStatus = String(info.awb_status || info.status || '').trim();
  let status = top?.s || '';
  if (!status && infoStatus) status = /deliver/i.test(infoStatus) && !/out|un|fail/i.test(infoStatus) ? 'delivered' : '';
  const lastMile = String(info.partner_lastmile_display || info.lastMileDisplay || '').trim();
  const lmAwb = String(info.partner_lastmile_awb || info.lastMileAWB || '').trim();
  const url = String(info.partner_lastmile_tracking_url || info.lastMileTrackingURL || '').trim();
  return {
    status: status || undefined,
    sub: [infoStatus, lastMile && lmAwb && !/^X+$/.test(lmAwb) ? `last mile ${lastMile} ${lmAwb}` : ''].filter(Boolean).join(' · ') || undefined,
    events: events.map(({ code, ...e }) => e),
    providers: [lastMile].filter(Boolean),
    trackingUrl: /^https:\/\//i.test(url) ? url.slice(0, 500) : '',
  };
}

export async function trackAwb(awb) {
  const j = await sg('/tools/tracking', { tracking: String(awb).trim() });
  return fromShipGlobal(j.data || {});
}

/** refresh these ShipGlobal shipments (one call each) */
export async function syncShipGlobal(list) {
  let n = 0;
  for (const sh0 of list) {
    if (!sh0?.number || sh0.source !== 'shipglobal') continue;
    try {
      const t = await trackAwb(sh0.number);
      const sh = await getShipment(sh0.id);
      if (!sh) continue;
      if (t.trackingUrl && !sh.tracking_url) await db.update('shipments', { tracking_url: t.trackingUrl }, 'id = ?', [sh.id]);
      await saveTracking({ ...sh, tracking_url: t.trackingUrl || sh.tracking_url }, { status: t.status, sub: t.sub, events: t.events, providers: t.providers });
      n++;
    } catch (e) {
      await db.update('shipments', { last_sync: now() }, 'id = ?', [sh0.id]).catch(() => {});
      console.error('ShipGlobal tracking', sh0.number, e.message);
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  return n;
}

let running = false;
export async function syncShipGlobalDue({ force = false, limitN = 150 } = {}) {
  if (running || !sgReady()) return 0;
  running = true;
  try {
    const hours = Math.max(1, Number(setting('shipglobal_poll_hours', '3')) || 3);
    const sql = (d) => new Date(Date.now() - d).toISOString().slice(0, 19).replace('T', ' ');
    const rows = await db.all(`SELECT * FROM shipments WHERE source = 'shipglobal' AND number IS NOT NULL AND status NOT IN ('delivered','expired') AND created_at > ? ${force ? '' : 'AND (last_sync IS NULL OR last_sync < ?)'} ORDER BY last_sync LIMIT ${Number(limitN) || 150}`,
      force ? [sql(120 * 86400e3)] : [sql(120 * 86400e3), sql(hours * 3600e3)]);
    return await syncShipGlobal(rows);
  } finally { running = false; }
}
export function startShipGlobalJobs() {
  setTimeout(() => syncShipGlobalDue().catch((e) => console.error('ShipGlobal sync', e.message)), 90e3).unref();
  setInterval(() => syncShipGlobalDue().catch((e) => console.error('ShipGlobal sync', e.message)), 30 * 60e3).unref();
}

/** admin: what was sent, and what would be sent now */
export async function shipGlobalInfo(o) {
  const rows = (await db.all("SELECT id, status, reference, awb, error, by_admin, created_at, updated_at FROM carrier_orders WHERE order_id = ? AND provider = 'shipglobal' ORDER BY id DESC", [o.id]));
  let preview = null;
  try { preview = await buildPayload(o); } catch (e) { preview = { problems: [e.message] }; }
  const s = settings();
  return {
    ready: sgReady(), auto: s.shipglobal_auto === 'paid', rows,
    sent: rows.find((r) => r.status === 'created') || null,
    weight: preview.weight || 0, itemsKg: preview.itemsKg || 0, problems: preview.problems || [],
    box: { length: Number(s.shipglobal_box_l) || 10, breadth: Number(s.shipglobal_box_b) || 10, height: Number(s.shipglobal_box_h) || 10 },
    service: s.shipglobal_service || 'Shipglobal Direct', currency: preview.payload?.currency_code || '',
  };
}

/** Settings → "Test login": ask for a tracking number that does not exist – a wrong login gives a login error instead */
export async function testLogin() {
  try {
    const j = await sg('/tools/tracking', { tracking: 'SG0000000000000' }, { timeout: 20000 });
    return { ok: true, message: `ShipGlobal answered: ${sgMessage(j) || 'OK'}` };
  } catch (e) {
    if (!e.http) return { ok: false, message: e.message };
    if (e.http === 401 || e.http === 403 || /unauth|credential|password|login|auth|forbidden|not allowed|invalid user/i.test(e.message)) return { ok: false, message: e.message };
    // "invalid AWB" style answers mean the login itself was accepted
    return { ok: true, message: `Login accepted. (ShipGlobal: ${e.message})` };
  }
}
