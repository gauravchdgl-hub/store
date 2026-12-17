// Shipment tracking for many logistics partners.
//
// One order can have several shipments (split parcels, a hand-over to a local courier…).
// Each shipment gets its updates from one of three sources:
//   • 17track  – automatic, through the 17TRACK API (3,000+ couriers: DHL, FedEx, UPS, USPS,
//                Canada Post, Aramex, India Post, DTDC…). Updates arrive by webhook, with a
//                background check as a back-up.
//   • push     – your own app sends updates to /hooks/tracking (e.g. the ShipGlobal tracking app).
//   • manual   – you type the updates in the admin.
//   • shipglobal – straight from the ShipGlobal API (server/shipglobal.js), no 17TRACK needed.
//
// Customers only ever see our own tracking page. Courier names are never shown to them:
// every update text is cleaned before it reaches the storefront.
import crypto from 'node:crypto';
import { db, now } from './db.js';
import { setting, settings, siteBase } from './store.js';
import { sendMail } from './orders.js';
import { parseJSON, readBody, json, esc } from './util.js';
import { TO_SHIP, IN_TRANSIT } from '../src/shared/order-status.js';
import { notify } from './notify.js';

// ---------- statuses ----------
export const SHIP_STATUSES = {
  pending: 'Preparing shipment',
  info_received: 'Shipping label created',
  in_transit: 'In transit',
  available_for_pickup: 'Ready for pickup',
  out_for_delivery: 'Out for delivery',
  delivery_failed: 'Delivery attempt failed',
  delivered: 'Delivered',
  exception: 'Delayed – we are on it',
  expired: 'Shipped',
  not_found: 'Shipped',
};
// admin wording (a bit more exact than what customers see)
export const SHIP_STATUSES_ADMIN = { ...SHIP_STATUSES, exception: 'Exception', expired: 'Tracking expired', not_found: 'Not found yet' };
const FROM_17 = { NotFound: 'not_found', InfoReceived: 'info_received', InTransit: 'in_transit', Expired: 'expired', AvailableForPickup: 'available_for_pickup', OutForDelivery: 'out_for_delivery', DeliveryFailure: 'delivery_failed', Delivered: 'delivered', Exception: 'exception' };
const FINAL = ['delivered', 'expired'];
// customer progress bar: 0 placed · 1 shipped · 2 in transit · 3 out for delivery · 4 delivered
const STAGE = { pending: 1, info_received: 1, not_found: 1, expired: 2, in_transit: 2, exception: 2, available_for_pickup: 3, out_for_delivery: 3, delivery_failed: 3, delivered: 4 };
export const normStatus = (s) => {
  const v = String(s || '').trim();
  if (SHIP_STATUSES[v]) return v;
  if (FROM_17[v]) return FROM_17[v];
  const k = v.toLowerCase().replace(/[\s-]+/g, '_');
  if (SHIP_STATUSES[k]) return k;
  if (/deliver(ed|y complete)/.test(k) && !/out_for|fail|attempt/.test(k)) return 'delivered';
  if (/out_for_delivery/.test(k)) return 'out_for_delivery';
  if (/fail|attempt|undeliver/.test(k)) return 'delivery_failed';
  if (/pick_?up|collect/.test(k) && /ready|available|await/.test(k)) return 'available_for_pickup';
  if (/transit|shipped|dispatch|depart|arriv|customs|hub|picked/.test(k)) return 'in_transit';
  if (/label|manifest|created|booked|info/.test(k)) return 'info_received';
  if (/exception|hold|delay|return/.test(k)) return 'exception';
  return 'in_transit';
};

// ---------- logistics partners (Admin → Settings → Tracking) ----------
export const DEFAULT_PARTNERS = [
  { key: 'shipglobal', name: 'ShipGlobal', code17: '', url: '' },
  { key: 'dhl', name: 'DHL Express', code17: '', url: 'https://www.dhl.com/global-en/home/tracking/tracking-express.html?tracking-id={number}' },
  { key: 'fedex', name: 'FedEx', code17: '100003', url: 'https://www.fedex.com/fedextrack/?trknbr={number}' },
  { key: 'ups', name: 'UPS', code17: '', url: 'https://www.ups.com/track?tracknum={number}' },
  { key: 'usps', name: 'USPS', code17: '', url: 'https://tools.usps.com/go/TrackConfirmAction?tLabels={number}' },
  { key: 'canadapost', name: 'Canada Post', code17: '', url: 'https://www.canadapost-postescanada.ca/track-reperage/en#/search?searchFor={number}' },
  { key: 'aramex', name: 'Aramex', code17: '', url: 'https://www.aramex.com/track/results?ShipmentNumber={number}' },
  { key: 'indiapost', name: 'India Post', code17: '', url: '' },
  { key: 'dtdc', name: 'DTDC', code17: '', url: '' },
  { key: 'other', name: 'Other', code17: '', url: '' },
];
export function partners() {
  const list = parseJSON(setting('logistics'), null);
  return Array.isArray(list) && list.length ? list : DEFAULT_PARTNERS;
}
export const partner = (key) => partners().find((p) => p.key === key) || { key, name: key || 'Other', code17: '', url: '' };
export const adminLink = (sh) => { if (sh.tracking_url) return sh.tracking_url; const u = partner(sh.carrier).url; return u && sh.number ? u.replace('{number}', encodeURIComponent(sh.number)) : ''; };

// ---------- hiding courier names from customers ----------
const DEFAULT_HIDE = 'ShipGlobal, Ship Global, DHL, FedEx, Fedex, UPS, USPS, Canada Post, Purolator, Aramex, India Post, Speed Post, DTDC, Delhivery, Blue Dart, BlueDart, Shiprocket, Xpressbees, Ekart, Ecom Express, Royal Mail, Parcelforce, Evri, DPD, GLS, TNT, Australia Post, Skynet, SkyNet';
let hideCache = { key: '', re: null };
function hideRe(extra = []) {
  const words = [setting('tracking_hide_words', DEFAULT_HIDE), ...partners().filter((p) => p.key !== 'other').map((p) => p.name), ...extra]
    .join(',').split(',').map((w) => w.trim()).filter((w) => w.length > 1);
  const key = [...new Set(words)].sort().join('|');
  if (hideCache.key === key) return hideCache.re;
  const esc2 = (w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s*');
  hideCache = { key, re: key ? new RegExp(`\\b(${[...new Set(words)].sort((a, b) => b.length - a.length).map(esc2).join('|')})\\b(\\s+(Express|Logistics|Courier|Worldwide|Ltd\\.?|Inc\\.?|Global))?`, 'gi') : null };
  return hideCache.re;
}
export function clean(text, extra = []) {
  let t = String(text || '');
  t = t.replace(/https?:\/\/\S+|www\.\S+/gi, '').replace(/\S+@\S+\.\S+/g, '');
  const re = hideRe(extra);
  if (re) t = t.replace(re, 'our delivery partner');
  return t.replace(/(our delivery partner[\s,/&-]*){2,}/gi, 'our delivery partner ').replace(/\s{2,}/g, ' ').replace(/^\s*our delivery partner\s*[:-]\s*/i, '').trim()
    .replace(/^./, (c) => c.toUpperCase());
}

// ---------- events ----------
const evKey = (e) => `${String(e.t || '').slice(0, 16)}|${String(e.d || '').toLowerCase().replace(/\s+/g, ' ').slice(0, 80)}`;
function mergeEvents(oldList, newList) {
  const map = new Map();
  for (const e of [...oldList, ...newList]) if (e && (e.d || e.s)) map.set(evKey(e), { ...map.get(evKey(e)), ...e });
  return [...map.values()].sort((a, b) => String(b.t || '').localeCompare(String(a.t || ''))).slice(0, 200);
}
const isoOrNow = (t) => { const d = t ? new Date(t) : new Date(); return Number.isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString(); };

// ---------- shipments ----------
export const getShipment = (id) => db.get('SELECT * FROM shipments WHERE id = ?', [id]);
export const orderShipments = (orderId) => db.all('SELECT * FROM shipments WHERE order_id = ? ORDER BY id', [orderId]);

export async function addShipment(orderId, { carrier = 'other', number = '', source, notify = true, by = '', label = false } = {}) {
  const o = await db.get('SELECT * FROM orders WHERE id = ?', [orderId]);
  if (!o) throw Object.assign(new Error('Order not found'), { status: 404 });
  number = String(number || '').trim().replace(/\s+/g, '');
  if (!number && source !== 'manual') throw Object.assign(new Error('Enter the tracking number.'), { status: 400 });
  if (number && await db.get('SELECT id FROM shipments WHERE order_id = ? AND number = ?', [orderId, number])) throw Object.assign(new Error('This tracking number is already on the order.'), { status: 400 });
  // default: ShipGlobal parcels → ShipGlobal API (when its login is set), others → 17TRACK (when its key is set), else by hand
  const sgOn = !!(setting('shipglobal_user') && setting('shipglobal_pass'));
  let src = ['17track', 'push', 'manual', 'shipglobal'].includes(source) ? source
    : (carrier === 'shipglobal' || /^SG\d{9,}$/i.test(String(number).trim())) && sgOn ? 'shipglobal'
      : (setting('track17_key') ? '17track' : 'manual');
  // without a 17TRACK key an "automatic" shipment would never change – keep it manual until the key is added
  const noKey = src === '17track' && !setting('track17_key');
  if (noKey) src = 'manual';
  const p = partner(carrier);
  const id = await db.insert('shipments', {
    order_id: orderId, carrier: p.key, carrier_code: Number(p.code17) || null, number: number || null, source: src, status: label ? 'pending' : 'info_received',
    events: JSON.stringify([label
      ? { t: new Date().toISOString(), d: 'Shipping label created – your parcel is being prepared.', l: setting('ship_from', ''), s: 'pending' }
      : { t: new Date().toISOString(), d: 'Shipment created – your parcel is being handed over for delivery.', l: setting('ship_from', ''), s: 'info_received' }]),
    notified: '', shipped_at: label ? null : now(), created_at: now(), updated_at: now(),
  });
  if (noKey) await db.insert('order_events', { source: 'admin', order_id: orderId, kind: 'note', message: 'Automatic tracking needs a 17TRACK key (Settings → Tracking) – this shipment was set to manual updates.', created_at: now() });
  await db.insert('order_events', { source: 'admin', order_id: orderId, kind: 'shipment', message: `Shipment added: ${p.name} ${number}${by ? ` (${by})` : ''}`, created_at: now() });
  if (src === '17track') await register17([await getShipment(id)]).catch((e) => console.error('17TRACK register', e.message));
  // a label only (e.g. ShipGlobal order created): the order is not "shipped" yet – that happens at the first pick-up scan
  if (!label) await afterChange(id, null, { notify, firstShip: true });
  return id;
}

export async function updateShipment(id, data, by = '') {
  const sh = await getShipment(id);
  if (!sh) throw Object.assign(new Error('Shipment not found'), { status: 404 });
  const upd = {};
  if (data.carrier !== undefined && data.carrier !== sh.carrier) { upd.carrier = data.carrier; upd.carrier_code = Number(partner(data.carrier).code17) || null; }
  if (data.number !== undefined && String(data.number).trim() !== sh.number) upd.number = String(data.number).trim().replace(/\s+/g, '');
  if (data.source !== undefined && ['17track', 'push', 'manual'].includes(data.source)) upd.source = data.source;
  // manual details (work without any tracking API)
  const dt = (v) => { if (!v) return null; const d = new Date(v); return Number.isNaN(d.getTime()) ? null : d.toISOString().slice(0, 19).replace('T', ' '); };
  if (data.tracking_url !== undefined) { const u = String(data.tracking_url || '').trim(); if (u && !/^https:\/\/[^\s]+$/.test(u)) throw Object.assign(new Error('The tracking link must start with https://'), { status: 400 }); upd.tracking_url = u.slice(0, 600) || null; }
  if (data.shipped_at !== undefined) upd.shipped_at = dt(data.shipped_at);
  if (data.eta !== undefined) upd.eta = data.eta ? String(data.eta).slice(0, 40) : null;
  if (data.delivered_at !== undefined) upd.delivered_at = dt(data.delivered_at);
  if (!Object.keys(upd).length) return;
  upd.updated_at = now();
  if (upd.number || upd.carrier || upd.source === '17track') upd.registered = 0;
  await db.update('shipments', upd, 'id = ?', [id]);
  await db.insert('order_events', { source: 'admin', order_id: sh.order_id, kind: 'shipment', message: `Shipment ${sh.number || id} changed${by ? ` (${by})` : ''}`, created_at: now() });
  const fresh = await getShipment(id);
  if (fresh.source === '17track') await register17([fresh]).catch(() => {});
}

export async function deleteShipment(id, by = '') {
  const sh = await getShipment(id);
  if (!sh) return;
  if (sh.source === '17track' && sh.registered && setting('track17_key')) api17('stoptrack', [{ number: sh.number, ...(sh.carrier_code ? { carrier: sh.carrier_code } : {}) }]).catch(() => {});
  await db.run('DELETE FROM shipments WHERE id = ?', [id]);
  await db.insert('order_events', { source: 'admin', order_id: sh.order_id, kind: 'shipment', message: `Shipment ${sh.number || id} removed${by ? ` (${by})` : ''}`, created_at: now() });
}

/** add one update by hand (or from your own app) */
export async function addEvent(id, { status, description, location, time, eta } = {}) {
  const sh = await getShipment(id);
  if (!sh) throw Object.assign(new Error('Shipment not found'), { status: 404 });
  const st = status ? normStatus(status) : sh.status;
  const ev = { t: isoOrNow(time), d: String(description || SHIP_STATUSES[st]).slice(0, 500), l: String(location || '').slice(0, 160), s: st };
  await saveTracking(sh, { status: st, events: [ev], eta });
}

/** store new tracking data, then do status side-effects */
export async function saveTracking(sh, { status, sub, eta, events = [], providers = [] }) {
  const merged = mergeEvents(parseJSON(sh.events, []), events);
  // audit trail: each event once (same shipment + time + text = duplicate, e.g. a webhook sent twice)
  for (const e of events) {
    if (!e || !(e.d || e.s)) continue;
    const ref = crypto.createHash('sha1').update(`${e.t || ''}|${e.d || ''}|${e.l || ''}|${e.s || ''}`).digest('hex');
    await db.insert('shipment_events', { shipment_id: sh.id, order_id: sh.order_id, status: e.s || status || null, description: String(e.d || '').slice(0, 500), location: String(e.l || '').slice(0, 160), event_time: String(e.t || '').slice(0, 40), provider: sh.source, ref, created_at: now() }).catch(() => {}); // unique index skips duplicates
  }
  const upd = { events: JSON.stringify(merged), last_sync: now(), updated_at: now() };
  if (status) upd.status = status;
  if (sub !== undefined) upd.sub_status = sub ? String(sub).slice(0, 60) : null;
  if (eta !== undefined) upd.eta = eta ? String(eta).slice(0, 40) : null;
  if (merged[0]) upd.last_event = String(merged[0].d || '').slice(0, 500);
  if (providers.length) upd.providers = [...new Set([...(sh.providers || '').split(',').filter(Boolean), ...providers])].join(',').slice(0, 500);
  if (status === 'delivered' && !sh.delivered_at) upd.delivered_at = now();
  if (status && status !== 'pending' && sh.status === 'pending' && !sh.shipped_at) upd.shipped_at = now();
  await db.update('shipments', upd, 'id = ?', [sh.id]);
  if (status && status !== sh.status) await afterChange(sh.id, sh.status, { notify: true });
}

// ---------- order status + customer messages ----------
async function afterChange(shipId, oldStatus, { notify: sendMsg = true, firstShip = false } = {}) {
  const sh = await getShipment(shipId);
  if (!sh) return;
  const o = await db.get('SELECT * FROM orders WHERE id = ?', [sh.order_id]);
  if (!o) return;
  const all = await orderShipments(o.id);
  if (oldStatus) await db.insert('order_events', { source: 'tracking', order_id: o.id, kind: 'tracking', message: `${sh.number || 'Shipment'}: ${SHIP_STATUSES_ADMIN[sh.status] || sh.status}${sh.last_event ? ` – ${sh.last_event}` : ''}`, created_at: now() });
  // order status follows the parcels
  let next = null;
  if (all.length && all.every((x) => x.status === 'delivered')) { if ([...TO_SHIP, ...IN_TRANSIT].includes(o.status)) next = 'delivered'; }
  else if (all.some((x) => ['out_for_delivery', 'available_for_pickup'].includes(x.status)) && [...TO_SHIP, 'shipped'].includes(o.status)) next = 'out_for_delivery';
  else if (TO_SHIP.includes(o.status) && all.some((x) => x.status !== 'pending')) next = 'shipped'; // a label alone is not "shipped"
  if (next) {
    await db.update('orders', { status: next }, 'id = ?', [o.id]);
    await db.insert('order_events', { source: 'tracking', order_id: o.id, kind: next, message: next === 'delivered' ? 'Delivered (all parcels)' : next === 'out_for_delivery' ? 'Out for delivery' : 'Shipped', created_at: now() });
  }
  if (!sendMsg) return;
  const done = (sh.notified || '').split(',').filter(Boolean);
  // a parcel that only had a label gets its "on its way" message at the first real movement
  const event = firstShip || (oldStatus === 'pending' && sh.status !== 'pending' && !done.includes('shipped') && !['delivered', 'out_for_delivery'].includes(sh.status)) ? 'shipped' : sh.status;
  if (done.includes(event)) return;
  const want = setting('tracking_notify', 'shipped,out_for_delivery,delivered,delivery_failed,exception').split(',');
  await db.update('shipments', { notified: [...done, event].join(',') }, 'id = ?', [sh.id]);
  const s = settings();
  const link = `${siteBase()}/orders/${o.token}`;
  if (want.includes(event)) {
    const ev = { shipped: 'order_shipped', out_for_delivery: 'order_out_for_delivery', delivered: 'order_delivered' }[event] || 'tracking_update';
    const fresh = await db.get('SELECT * FROM orders WHERE id = ?', [o.id]);
    notify(ev, { order: fresh, vars: { update: (MAIL[event] || [])[1] || '', eta: sh.eta && event !== 'delivered' ? fmtDate(sh.eta) : '', tracking_number: setting('tracking_show_number', '1') === '1' ? sh.number || '' : '' } }).catch((e) => console.error('tracking notify', e.message));
  }
  outgoing(o, sh, event, link).catch((e) => console.error('tracking webhook', e.message));
}

const MAIL = {
  shipped: ['is on its way', 'Good news – your order has left our warehouse and is on its way to you.'],
  out_for_delivery: ['is out for delivery', 'Your parcel is out for delivery today. Please keep your phone close.'],
  delivered: ['has been delivered', 'Your parcel has been delivered. We hope you enjoy your order!'],
  delivery_failed: ['– delivery attempt missed', 'A delivery attempt was not successful. Another attempt is usually made – you can also reply to this e-mail and we will help.'],
  exception: ['– small delay', 'Your parcel is delayed. We are already looking into it and will keep you posted.'],
  available_for_pickup: ['is ready for pickup', 'Your parcel is waiting for you at the pickup point.'],
};
async function mailCustomer(o, sh, event, link) {
  const [subj, text] = MAIL[event] || [];
  if (!subj) return;
  const s = settings();
  const eta = sh.eta && event !== 'delivered' ? `<p style="margin:0 0 16px;color:#64748B">Expected delivery: <b style="color:#111827">${esc(fmtDate(sh.eta))}</b></p>` : '';
  const html = `<div style="font-family:Manrope,Arial,sans-serif;max-width:520px;margin:auto;color:#111827">
<h2 style="color:${s.color_navy || '#071D49'};margin:0 0 6px">${esc(s.store_name)}</h2>
<p style="font-size:18px;font-weight:700;margin:18px 0 8px">Order ${esc(o.number)} ${esc(subj)}</p>
<p style="margin:0 0 16px;line-height:1.6">${esc(text)}</p>${eta}
<p><a href="${esc(link)}" style="display:inline-block;background:${s.color_orange || '#F56600'};color:#fff;text-decoration:none;font-weight:700;padding:12px 22px;border-radius:10px">Track your order</a></p>
<p style="color:#64748B;font-size:13px">Questions? Just reply to this e-mail${s.whatsapp ? ' or message us on WhatsApp' : ''}.</p></div>`;
  await sendMail(o.email, `Your order ${o.number} ${subj}`, html);
}

/** optional: tell another system (e.g. the WhatsApp bot) about every change */
async function outgoing(o, sh, event, link) {
  const url = setting('tracking_webhook_url');
  if (!url) return;
  const a = parseJSON(o.shipping_address, {});
  const body = JSON.stringify({
    event: `shipment.${event}`, at: new Date().toISOString(),
    order: { number: o.number, email: o.email, phone: o.phone || a.phone || '', name: [a.first_name, a.last_name].filter(Boolean).join(' '), country: o.country },
    shipment: { id: sh.id, number: sh.number, status: sh.status, status_label: SHIP_STATUSES[sh.status], eta: sh.eta || null, last_update: clean(sh.last_event || '') },
    track_url: link,
  });
  const secret = setting('tracking_push_secret');
  await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(secret ? { 'X-Signature': crypto.createHmac('sha256', secret).update(body).digest('hex') } : {}) }, body, signal: AbortSignal.timeout(10000) });
}

// ---------- 17TRACK ----------
async function api17(path, body) {
  const key = setting('track17_key');
  if (!key) throw Object.assign(new Error('Add your 17TRACK API key in Settings → Tracking.'), { status: 400 });
  const r = await fetch(`https://api.17track.net/track/v2.2/${path}`, { method: 'POST', headers: { '17token': key, 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(20000) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.code !== 0) throw Object.assign(new Error(`17TRACK: ${j?.data?.errors?.[0]?.message || j.message || `HTTP ${r.status}`}`), { status: 502 });
  return j.data || {};
}
const ref17 = (sh) => ({ number: sh.number, ...(sh.carrier_code ? { carrier: Number(sh.carrier_code) } : {}) });

export async function register17(list) {
  list = list.filter((sh) => sh && sh.number && sh.source === '17track');
  for (let i = 0; i < list.length; i += 40) {
    const part = list.slice(i, i + 40);
    const d = await api17('register', part.map((sh) => ({ ...ref17(sh), tag: `ship-${sh.id}` })));
    for (const a of d.accepted || []) {
      const sh = part.find((x) => x.number === a.number);
      if (sh) await db.update('shipments', { registered: 1, carrier_code: a.carrier || sh.carrier_code || null }, 'id = ?', [sh.id]);
    }
    for (const r of d.rejected || []) {
      const sh = part.find((x) => x.number === r.number);
      if (!sh) continue;
      if (Number(r.error?.code) === -18019901) await db.update('shipments', { registered: 1 }, 'id = ?', [sh.id]); // already registered
      else await db.update('shipments', { sub_status: `17TRACK: ${String(r.error?.message || 'rejected').slice(0, 48)}` }, 'id = ?', [sh.id]);
    }
  }
}

function from17(ti) {
  const ls = ti?.latest_status || {};
  const providers = [], events = [];
  for (const p of ti?.tracking?.providers || []) {
    if (p.provider?.name) providers.push(p.provider.name);
    if (p.provider?.alias) providers.push(p.provider.alias);
    for (const e of p.events || []) events.push({ t: e.time_utc || e.time_iso || '', d: e.description_translation?.description || e.description || '', l: e.location || [e.address?.city, e.address?.state, e.address?.country].filter(Boolean).join(', '), s: e.stage ? normStatus(e.stage) : '' });
  }
  const edd = ti?.time_metrics?.estimated_delivery_date || {};
  return { status: FROM_17[ls.status] || null, sub: ls.sub_status || null, eta: edd.to || edd.from || null, events, providers };
}

/** fetch fresh data for these shipments (any number; sent in groups of 40) */
export async function sync17(list) {
  list = list.filter((sh) => sh && sh.number && sh.source === '17track');
  if (!list.length || !setting('track17_key')) return 0; // no 17TRACK account: nothing to ask
  const todo = list.filter((sh) => !sh.registered);
  if (todo.length) await register17(todo).catch((e) => console.error('17TRACK register', e.message));
  let n = 0;
  for (let i = 0; i < list.length; i += 40) {
    const part = list.slice(i, i + 40);
    const d = await api17('gettrackinfo', part.map(ref17));
    for (const a of d.accepted || []) {
      for (const sh of part.filter((x) => x.number === a.number)) {
        const t = from17(a.track_info);
        await saveTracking(await getShipment(sh.id), t.status ? t : { ...t, status: undefined });
        n++;
      }
    }
    const missing = part.filter((sh) => !(d.accepted || []).some((a) => a.number === sh.number));
    if (missing.length) await db.run(`UPDATE shipments SET last_sync = ? WHERE id IN (${missing.map(() => '?').join(',')})`, [now(), ...missing.map((x) => x.id)]);
  }
  return n;
}

/** POST /hooks/17track – 17TRACK pushes every change here */
export async function webhook17(req, res) {
  const raw = (await readBody(req, 2 * 1024 * 1024)).toString('utf8');
  const key = setting('track17_key');
  const sign = String(req.headers.sign || '');
  const want = key ? crypto.createHash('sha256').update(`${raw}/${key}`).digest('hex') : '';
  if (!key || !sign || sign.length !== want.length || !crypto.timingSafeEqual(Buffer.from(sign), Buffer.from(want))) { res.writeHead(401); return res.end('bad signature'); }
  let ev; try { ev = JSON.parse(raw); } catch { res.writeHead(400); return res.end('bad json'); }
  const d = ev.data || {};
  const tagId = /^ship-(\d+)$/.exec(String(d.tag || ''))?.[1];
  // only shipments whose tracking number matches the event (an event can never touch another order)
  const list = (tagId ? [await getShipment(tagId)].filter(Boolean) : await db.all("SELECT * FROM shipments WHERE number = ? AND source = '17track'", [d.number])).filter((sh) => sh.number && String(sh.number) === String(d.number || sh.number));
  try {
    if (ev.event === 'TRACKING_UPDATED' && d.track_info) {
      const t = from17(d.track_info);
      for (const sh of list) await saveTracking(sh, t.status ? t : { ...t, status: undefined });
    } else if (ev.event === 'TRACKING_STOPPED') {
      for (const sh of list) if (!FINAL.includes(sh.status)) await db.update('shipments', { registered: 0 }, 'id = ?', [sh.id]);
    }
  } catch (e) { console.error('17TRACK webhook', e); }
  json(res, { ok: true });
}

/**
 * POST /hooks/tracking – your own apps send updates here (for example the ShipGlobal tracking app).
 * Auth: header "Authorization: Bearer <secret>"  or  "X-Signature: <hex HMAC-SHA256 of the raw body>".
 * Body: { order: "DS12AB34", number: "AWB123", carrier: "shipglobal", status: "in_transit", eta: "2026-12-20",
 *         events: [{ time: "2026-12-12T10:00:00Z", description: "Departed hub", location: "Delhi", status: "in_transit" }] }
 */
export async function pushWebhook(req, res) {
  const raw = (await readBody(req, 2 * 1024 * 1024)).toString('utf8');
  const secret = setting('tracking_push_secret');
  const bearer = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  const sig = String(req.headers['x-signature'] || '');
  const mac = secret ? crypto.createHmac('sha256', secret).update(raw).digest('hex') : '';
  const same = (a, b) => a && b && a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
  if (!secret || !(same(bearer, secret) || same(sig, mac))) return json(res, { error: 'unauthorized' }, 401);
  let b; try { b = JSON.parse(raw || '{}'); } catch { return json(res, { error: 'bad json' }, 400); }
  try {
    const items = Array.isArray(b) ? b : Array.isArray(b.updates) ? b.updates : [b];
    const out = [];
    for (const u of items) out.push(await applyPush(u));
    json(res, { ok: true, shipments: out });
  } catch (e) { json(res, { error: e.message }, e.status || 500); }
}
async function applyPush(u) {
  const number = String(u.number || u.awb || u.tracking_number || '').trim();
  let sh = number ? await db.get('SELECT * FROM shipments WHERE number = ? ORDER BY id DESC', [number]) : null;
  if (!sh) {
    const o = u.order ? await db.get('SELECT id FROM orders WHERE number = ?', [String(u.order).trim().toUpperCase().replace(/^#/, '')]) : null;
    if (!o) throw Object.assign(new Error(`Unknown shipment ${number || ''} – send "order" (order number) to create it.`), { status: 404 });
    const id = await addShipment(o.id, { carrier: u.carrier || 'other', number, source: 'push', notify: u.notify !== false });
    sh = await getShipment(id);
  }
  const events = (u.events || []).map((e) => ({ t: isoOrNow(e.time || e.date), d: String(e.description || e.status || '').slice(0, 500), l: String(e.location || '').slice(0, 160), s: e.status ? normStatus(e.status) : '' }));
  const status = u.status ? normStatus(u.status) : events.length ? (events.sort((a, b) => b.t.localeCompare(a.t))[0].s || undefined) : undefined;
  await saveTracking(sh, { status, eta: u.eta, events });
  return { id: sh.id, number: sh.number, status: status || sh.status };
}

// ---------- background check (back-up for missed webhooks) ----------
let running = false;
export async function syncDue({ force = false, limitN = 200 } = {}) {
  if (running || !setting('track17_key')) return 0;
  running = true;
  try {
    const hours = Math.max(1, Number(setting('tracking_poll_hours', '6')) || 6);
    const before = new Date(Date.now() - hours * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
    const rows = await db.all(`SELECT * FROM shipments WHERE source = '17track' AND number IS NOT NULL AND status NOT IN ('delivered','expired') AND created_at > ? ${force ? '' : 'AND (last_sync IS NULL OR last_sync < ?)'} ORDER BY last_sync LIMIT ${Number(limitN) || 200}`,
      force ? [new Date(Date.now() - 90 * 86400e3).toISOString().slice(0, 19).replace('T', ' ')] : [new Date(Date.now() - 90 * 86400e3).toISOString().slice(0, 19).replace('T', ' '), before]);
    return await sync17(rows);
  } finally { running = false; }
}
export function startTrackingJobs() {
  setTimeout(() => syncDue().catch((e) => console.error('tracking sync', e.message)), 60e3).unref();
  setInterval(() => syncDue().catch((e) => console.error('tracking sync', e.message)), 30 * 60e3).unref();
}

/** customer pressed "Refresh" – only refresh if the data is older than 20 minutes */
export async function refreshForOrder(orderId) {
  const sg = await db.all("SELECT * FROM shipments WHERE order_id = ? AND source = 'shipglobal' AND status NOT IN ('delivered','expired')", [orderId]);
  const sgOld = sg.filter((sh) => !sh.last_sync || Date.now() - new Date(sh.last_sync.replace(' ', 'T') + 'Z').getTime() > 20 * 60e3);
  if (sgOld.length) await import('./shipglobal.js').then((m) => m.syncShipGlobal(sgOld)).catch((e) => console.error('ShipGlobal refresh', e.message));
  const list = await db.all("SELECT * FROM shipments WHERE order_id = ? AND source = '17track' AND status NOT IN ('delivered','expired')", [orderId]);
  const old = list.filter((sh) => !sh.last_sync || Date.now() - new Date(sh.last_sync.replace(' ', 'T') + 'Z').getTime() > 20 * 60e3);
  if (old.length && setting('track17_key')) await sync17(old).catch((e) => console.error('tracking refresh', e.message));
}

// ---------- what the storefront may show ----------
function fmtDate(v) {
  const d = new Date(String(v).length <= 10 ? `${v}T12:00:00Z` : v);
  return Number.isNaN(d.getTime()) ? String(v) : d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}
export async function publicShipments(o) {
  const list = await orderShipments(o.id);
  const showNo = setting('tracking_show_number', '1') === '1';
  if (!list.length && o.tracking) {
    return [{ id: 0, number: showNo ? o.tracking : '', status: 'in_transit', label: SHIP_STATUSES.in_transit, stage: 2, eta: '', updated: '', events: [] }];
  }
  return list.map((sh) => {
    const extra = (sh.providers || '').split(',').filter(Boolean);
    const events = parseJSON(sh.events, []).map((e) => ({ t: e.t, d: clean(e.d, extra) || SHIP_STATUSES[e.s] || '', l: clean(e.l, extra) })).filter((e) => e.d);
    return { id: sh.id, number: showNo ? sh.number || '' : '', status: sh.status, label: SHIP_STATUSES[sh.status] || sh.status, stage: STAGE[sh.status] ?? 1, eta: sh.eta && sh.status !== 'delivered' ? fmtDate(sh.eta) : '', delivered: sh.delivered_at || '', updated: sh.last_sync || sh.updated_at, events };
  });
}
/** short label for the account order list (latest parcel) */
export async function trackLabels(orderIds) {
  if (!orderIds.length) return {};
  const rows = await db.all(`SELECT order_id, status FROM shipments WHERE order_id IN (${orderIds.map(() => '?').join(',')}) ORDER BY id`, orderIds);
  const out = {};
  for (const r of rows) out[r.order_id] = SHIP_STATUSES[r.status] || r.status;
  return out;
}
