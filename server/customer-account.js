// Customer account extras (like Shopify customer accounts): address book, buy again, returns.
import { db, now } from './db.js';
import { setting, settings } from './store.js';
import { sendMail } from './orders.js';
import { parseJSON, randomId, fail, esc } from './util.js';

// ---------- address book (stored on the customer as JSON) ----------
const FIELDS = ['first_name', 'last_name', 'company', 'address1', 'address2', 'city', 'province', 'zip', 'country', 'phone'];
const clean = (a = {}) => Object.fromEntries(FIELDS.map((k) => [k, String(a[k] || '').trim().slice(0, 200)]));
export const addressesOf = (c) => {
  const list = parseJSON(c?.addresses, []);
  if (!Array.isArray(list)) return [];
  // also accepts Shopify-style address objects (country_code, numeric ids)
  return list.filter((a) => a && typeof a === 'object' && (a.address1 || a.city)).map((a, i) => ({ ...clean({ ...a, country: a.country_code || a.country }), id: String(a.id || `a${i}`), default: !!a.default }));
};
export const defaultAddress = (c) => { const l = addressesOf(c); return l.find((a) => a.default) || l[0] || null; };

export async function saveAddresses(customerId, body) {
  const c = await db.get('SELECT * FROM customers WHERE id = ?', [customerId]);
  if (!c) fail(401, 'Please sign in.');
  let list = addressesOf(c);
  const act = body.action || 'save';
  if (act === 'delete') list = list.filter((a) => a.id !== body.id);
  else if (act === 'default') list = list.map((a) => ({ ...a, default: a.id === body.id }));
  else {
    const a = clean(body.address);
    for (const k of ['first_name', 'address1', 'city', 'zip', 'country']) if (!a[k]) fail(400, 'Please fill in name, address, city, postcode and country.');
    a.country = a.country.toUpperCase().slice(0, 2);
    if (body.address?.id && list.some((x) => x.id === body.address.id)) list = list.map((x) => (x.id === body.address.id ? { ...x, ...a } : x));
    else { if (list.length >= 20) fail(400, 'You can save up to 20 addresses.'); list.push({ id: randomId(10), ...a, default: !list.length }); }
    if (body.makeDefault) { const id = body.address?.id || list[list.length - 1].id; list = list.map((x) => ({ ...x, default: x.id === id })); }
  }
  if (list.length && !list.some((a) => a.default)) list[0].default = true;
  await db.update('customers', { addresses: JSON.stringify(list) }, 'id = ?', [customerId]);
  return list;
}
/** after a first order: keep the delivery address so the next checkout is filled in */
export async function rememberAddress(customerId, addr) {
  const c = await db.get('SELECT * FROM customers WHERE id = ?', [customerId]);
  if (!c || addressesOf(c).length) return;
  await db.update('customers', { addresses: JSON.stringify([{ id: randomId(10), ...clean(addr), default: true }]) }, 'id = ?', [customerId]);
  if (!c.first_name && addr.first_name) await db.update('customers', { first_name: addr.first_name, last_name: addr.last_name || '' }, 'id = ?', [customerId]);
}

// ---------- buy again ----------
export async function reorderItems(customerId, number) {
  const o = await db.get('SELECT id FROM orders WHERE number = ? AND customer_id = ?', [String(number || ''), customerId]);
  if (!o) fail(404, 'Order not found.');
  return db.all('SELECT i.variant_id, i.qty, i.title FROM order_items i JOIN variants v ON v.id = i.variant_id JOIN products p ON p.id = v.product_id WHERE i.order_id = ? AND p.status = ?', [o.id, 'active']);
}

// ---------- returns ----------
export const RETURN_STATUSES = { requested: 'Requested', approved: 'Approved – send it back', received: 'Received', refunded: 'Refunded', rejected: 'Not accepted' };
const REASONS = ['Damaged or leaking', 'Wrong item received', 'Item missing', 'Expired / near expiry', 'Quality not as expected', 'Changed my mind', 'Other'];
export const returnReasons = () => REASONS;

async function deliveredAt(o) {
  const ev = await db.get("SELECT created_at FROM order_events WHERE order_id = ? AND kind = 'delivered' ORDER BY id DESC", [o.id]);
  const sh = await db.get('SELECT MAX(delivered_at) AS d FROM shipments WHERE order_id = ?', [o.id]).catch(() => null);
  return ev?.created_at || sh?.d || null;
}
/** can this order still be returned? → { ok, until, why } */
export async function returnWindow(o) {
  const days = Number(setting('returns_days', '7')) || 0;
  if (!days) return { ok: false, why: 'Returns are handled by our support team.' };
  if (!['delivered', 'shipped'].includes(o.status)) return { ok: false, why: o.status === 'refunded' ? 'This order was refunded.' : 'You can request a return once the order is delivered.' };
  const d = await deliveredAt(o);
  if (!d && o.status !== 'delivered') return { ok: false, why: 'You can request a return once the order is delivered.' };
  const until = new Date(new Date(String(d || o.paid_at || o.created_at).replace(' ', 'T') + 'Z').getTime() + days * 86400e3);
  return until > new Date() ? { ok: true, until: until.toISOString().slice(0, 10) } : { ok: false, why: `The ${days}-day return window has ended.` };
}

export async function requestReturn(customer, body) {
  const o = await db.get('SELECT * FROM orders WHERE number = ? AND customer_id = ?', [String(body.number || ''), customer.id]);
  if (!o) fail(404, 'Order not found.');
  const w = await returnWindow(o);
  if (!w.ok) fail(400, w.why);
  if (await db.get("SELECT id FROM returns WHERE order_id = ? AND status IN ('requested','approved')", [o.id])) fail(400, 'There is already an open return for this order.');
  const items = await db.all('SELECT id, title, variant_title, qty, price, image FROM order_items WHERE order_id = ?', [o.id]);
  const pick = (body.items || []).map((x) => { const it = items.find((i) => i.id === Number(x.id)); return it ? { id: it.id, title: it.title, variant: it.variant_title, image: it.image, qty: Math.max(1, Math.min(it.qty, Number(x.qty) || 1)), price: Number(it.price) } : null; }).filter(Boolean);
  if (!pick.length) fail(400, 'Choose at least one item to return.');
  const reason = REASONS.includes(body.reason) ? body.reason : 'Other';
  const id = await db.insert('returns', { order_id: o.id, customer_id: customer.id, items: JSON.stringify(pick), reason, note: String(body.note || '').slice(0, 1000), status: 'requested', created_at: now(), updated_at: now() });
  await db.insert('order_events', { order_id: o.id, kind: 'return', message: `Return requested: ${pick.map((p) => `${p.qty}× ${p.title}`).join(', ')} – ${reason}`, created_at: now() });
  const s = settings();
  if (s.notify_email) sendMail(s.notify_email, `Return request for ${o.number}`, `<p><b>${esc(o.email)}</b> asked to return:</p><ul>${pick.map((p) => `<li>${p.qty}× ${esc(p.title)}</li>`).join('')}</ul><p>Reason: ${esc(reason)}</p><p>${esc(body.note || '')}</p>`).catch(() => {});
  sendMail(o.email, `We received your return request – ${o.number}`, `<div style="font-family:Arial,sans-serif;max-width:520px"><h2 style="color:${s.color_navy}">${esc(s.store_name)}</h2><p>We received your return request for order <b>${esc(o.number)}</b>. Our team will reply within 1–2 business days with the next steps.</p></div>`).catch(() => {});
  return id;
}

export async function customerReturns(customerId) {
  const rows = await db.all('SELECT r.*, o.number, o.token, o.currency FROM returns r JOIN orders o ON o.id = r.order_id WHERE r.customer_id = ? ORDER BY r.id DESC LIMIT 50', [customerId]);
  return rows.map((r) => ({ id: r.id, number: r.number, token: r.token, currency: r.currency, items: parseJSON(r.items, []), reason: r.reason, note: r.note, reply: r.reply || '', status: r.status, statusLabel: RETURN_STATUSES[r.status] || r.status, created_at: r.created_at }));
}

/** admin changes a return */
export async function updateReturn(id, { status, reply }, by = '') {
  const r = await db.get('SELECT r.*, o.number, o.email, o.token FROM returns r JOIN orders o ON o.id = r.order_id WHERE r.id = ?', [id]);
  if (!r) fail(404, 'Return not found');
  if (!RETURN_STATUSES[status]) fail(400, 'Unknown status');
  await db.update('returns', { status, reply: String(reply || r.reply || '').slice(0, 1000), updated_at: now() }, 'id = ?', [id]);
  await db.insert('order_events', { order_id: r.order_id, kind: 'return', message: `Return ${RETURN_STATUSES[status]}${reply ? ` – ${reply}` : ''}${by ? ` (${by})` : ''}`, created_at: now() });
  const s = settings();
  const link = `${s.public_url || ''}/account#returns`;
  sendMail(r.email, `Your return for ${r.number}: ${RETURN_STATUSES[status]}`, `<div style="font-family:Arial,sans-serif;max-width:520px"><h2 style="color:${s.color_navy}">${esc(s.store_name)}</h2><p>Update on your return for order <b>${esc(r.number)}</b>: <b>${esc(RETURN_STATUSES[status])}</b>.</p>${reply ? `<p>${esc(reply)}</p>` : ''}<p><a href="${esc(link)}">View in your account</a></p></div>`).catch(() => {});
}
export async function orderReturns(orderId) {
  const rows = await db.all('SELECT * FROM returns WHERE order_id = ? ORDER BY id DESC', [orderId]);
  return rows.map((r) => ({ ...r, items: parseJSON(r.items, []), statusLabel: RETURN_STATUSES[r.status] || r.status }));
}
