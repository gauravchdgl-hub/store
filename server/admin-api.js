// Admin JSON API – everything the dashboard can change.
import { db, now } from './db.js';
import { getAdmin, startSession, endSession } from './auth.js';
import { readJSON, readBody, parseMultipart, json, fail, limit, clientIp, hashPassword, checkPassword, slugify, parseJSON } from './util.js';
import { invalidate, settings, setting } from './store.js';
import { refreshProduct, refreshCounts, setProductCategory } from './products.js';
import { rebuildMainMenu } from './seed.js';
import { importShopify, importBrands, seedFile } from './importer.js';
import { saveFile } from './files.js';
import { copyImages, jobStatus, brandLogosFromShopify } from './media.js';
import { ORDER_STATUSES, markPaid, stripe, sendMail } from './orders.js';
import SCHEMAS from '../seed/theme/schemas.json' with { type: 'json' };
import { orderReturns, updateReturn, RETURN_STATUSES } from './customer-account.js';
import { overview as aOverview, report as aReport, orderSources } from './analytics.js';
import { SHIP_STATUSES_ADMIN, partners, DEFAULT_PARTNERS, adminLink, addShipment, updateShipment, deleteShipment, addEvent, sync17, syncDue, getShipment, orderShipments } from './tracking.js';

const SECRET_KEYS = ['stripe_secret', 'stripe_webhook', 'meta_capi_token', 'smtp_pass', 'track17_key', 'tracking_push_secret'];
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
  await startSession(res, 'admin', a.id, 14);
  return { ok: true };
}, true);
route('POST', '/logout', async ({ req, res }) => { await endSession(req, res, 'admin'); return { ok: true }; }, true);
route('GET', '/me', async ({ admin }) => ({ admin, store: settings().store_name, logo: settings().logo || '', base: settings().base_currency || 'USD', statuses: ORDER_STATUSES }));

// ---------- dashboard ----------
route('GET', '/dashboard', async ({ q }) => {
  const days = Math.min(365, Number(q.days) || 30);
  const since = new Date(Date.now() - (days - 1) * 86400000).toISOString().slice(0, 10) + ' 00:00:00';
  const paid = "status IN ('paid','processing','shipped','delivered')";
  const series = await db.all(`SELECT substr(created_at,1,10) AS d, SUM(total_base) AS s, COUNT(*) AS n FROM orders WHERE ${paid} AND created_at >= ? GROUP BY substr(created_at,1,10) ORDER BY d`, [since]);
  return {
    days, series: series.map((r) => ({ d: r.d, s: Number(r.s), n: Number(r.n) })), base: setting('base_currency'),
    sales: Number(await db.val(`SELECT COALESCE(SUM(total_base),0) FROM orders WHERE ${paid} AND created_at >= ?`, [since])),
    orders: Number(await db.val(`SELECT COUNT(*) FROM orders WHERE ${paid} AND created_at >= ?`, [since])),
    pending: Number(await db.val("SELECT COUNT(*) FROM orders WHERE status = 'pending' AND created_at >= ?", [since])),
    toShip: Number(await db.val("SELECT COUNT(*) FROM orders WHERE status IN ('paid','processing')")),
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
  if (q.q) { w.push('(number LIKE ? OR email LIKE ? OR shipping_address LIKE ?)'); p.push(`%${q.q}%`, `%${q.q}%`, `%${q.q}%`); }
  const total = Number(await db.val(`SELECT COUNT(*) FROM orders WHERE ${w.join(' AND ')}`, p));
  const rows = await db.all(`SELECT id, number, email, status, country, currency, total, shipping_address, created_at FROM orders WHERE ${w.join(' AND ')} ORDER BY id DESC LIMIT 50 OFFSET ${(pageOf(q) - 1) * 50}`, p);
  const src = await orderSources(rows.map((o) => o.id));
  return { total, rows: rows.map((o) => ({ ...o, name: [parseJSON(o.shipping_address, {}).first_name, parseJSON(o.shipping_address, {}).last_name].join(' '), shipping_address: undefined, source: src[o.id] || null })) };
});
route('GET', '/orders/:id', async ({ params }) => {
  const o = await db.get('SELECT * FROM orders WHERE id = ?', [params.id]) || fail(404, 'Order not found');
  return { order: { ...o, shipping_address: parseJSON(o.shipping_address, {}) }, items: await db.all('SELECT * FROM order_items WHERE order_id = ?', [o.id]), events: await db.all('SELECT * FROM order_events WHERE order_id = ? ORDER BY id DESC', [o.id]), shipments: (await orderShipments(o.id)).map(shipOut), tracking: trackingMeta(), source: (await orderSources([o.id]))[o.id] || null, returns: await orderReturns(o.id), returnStatuses: RETURN_STATUSES };
});
route('POST', '/orders/:id', async ({ params, body, admin }) => {
  const o = await db.get('SELECT * FROM orders WHERE id = ?', [params.id]) || fail(404, 'Order not found');
  const st = body.status;
  if (st === 'paid' && o.status === 'pending') await markPaid(o.number, o.payment_ref, `Marked as paid by ${admin.email}`);
  else if (st && st !== o.status && ORDER_STATUSES[st]) {
    if (st === 'refunded' && o.payment_ref && o.payment_ref.startsWith('pi_') && setting('stripe_secret')) await stripe('refunds', { payment_intent: o.payment_ref });
    if (['cancelled', 'refunded'].includes(st) && ['paid', 'processing'].includes(o.status)) {
      for (const i of await db.all('SELECT * FROM order_items WHERE order_id = ?', [o.id])) await db.run('UPDATE variants SET stock = stock + ? WHERE id = ? AND track = 1', [i.qty, i.variant_id]);
      for (const i of await db.all('SELECT DISTINCT product_id FROM order_items WHERE order_id = ?', [o.id])) if (i.product_id) await refreshProduct(i.product_id);
    }
    await db.update('orders', { status: st }, 'id = ?', [o.id]);
    await db.insert('order_events', { order_id: o.id, kind: st, message: `${ORDER_STATUSES[st]} (${admin.email})`, created_at: now() });
    // shipments send their own "on its way" mail; this one is only for orders marked shipped without a tracking number
    if (st === 'shipped' && body.notify !== false && !(await db.val('SELECT COUNT(*) FROM shipments WHERE order_id = ?', [o.id]))) {
      const s = settings();
      const link = `${s.public_url || ''}/orders/${o.token}`;
      sendMail(o.email, `Your order ${o.number} is on its way`, `<p>Good news – your order <b>${o.number}</b> has shipped.</p><p><a href="${link}">Track your order</a></p><p>${s.store_name}</p>`).catch(() => {});
    }
  }
  const upd = {};
  if (body.tracking !== undefined && body.tracking !== o.tracking) upd.tracking = body.tracking;
  if (body.carrier !== undefined && body.carrier !== o.carrier) upd.carrier = body.carrier;
  if (Object.keys(upd).length) await db.update('orders', upd, 'id = ?', [o.id]);
  if (body.note) await db.insert('order_events', { order_id: o.id, kind: 'note', message: `${body.note} (${admin.email})`, created_at: now() });
  return { ok: true };
});

// ---------- analytics ----------
route('GET', '/analytics/overview', async ({ q }) => aOverview(q));
route('GET', '/analytics/:kind', async ({ params, q }) => aReport(params.kind, q));

// ---------- shipments / tracking ----------
const shipOut = (sh) => ({ ...sh, events: parseJSON(sh.events, []), statusLabel: SHIP_STATUSES_ADMIN[sh.status] || sh.status, carrierName: (partners().find((p) => p.key === sh.carrier) || {}).name || sh.carrier, link: adminLink(sh) });
const trackingMeta = () => ({ partners: partners(), statuses: SHIP_STATUSES_ADMIN, auto: !!setting('track17_key'), push: !!setting('tracking_push_secret') });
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
route('POST', '/shipments/sync', async () => ({ updated: await syncDue({ force: true, limitN: 400 }) }));
route('POST', '/shipments/:id', async ({ params, body, admin }) => {
  const id = Number(params.id);
  if (body.action === 'delete') { await deleteShipment(id, admin.email); return { ok: true }; }
  if (body.action === 'sync') {
    const sh = await getShipment(id) || fail(404, 'Shipment not found');
    if (sh.source !== '17track') fail(400, 'This shipment gets its updates by hand or from your own app.');
    await sync17([sh]);
    return { ok: true, shipment: shipOut(await getShipment(id)) };
  }
  if (body.action === 'event') { await addEvent(id, body); return { ok: true }; }
  await updateShipment(id, body, admin.email);
  return { ok: true };
});
route('GET', '/tracking/defaults', async () => ({ partners: DEFAULT_PARTNERS }));

// ---------- products ----------
route('GET', '/products', async ({ q }) => {
  const w = ['1=1'], p = [];
  if (q.q) { w.push('(p.title LIKE ? OR p.handle LIKE ? OR p.search_text LIKE ?)'); p.push(`%${q.q}%`, `%${q.q}%`, `%${String(q.q).toLowerCase()}%`); }
  if (q.status) { w.push('p.status = ?'); p.push(q.status); }
  if (q.category) { w.push('p.id IN (SELECT product_id FROM product_categories WHERE category_id = ?)'); p.push(q.category); }
  if (q.brand) { w.push('p.brand_id = ?'); p.push(q.brand); }
  if (q.stock === 'out') w.push('p.available = 0');
  const total = Number(await db.val(`SELECT COUNT(*) FROM products p WHERE ${w.join(' AND ')}`, p));
  const rows = await db.all(`SELECT p.id, p.title, p.handle, p.status, p.image, p.price_min, p.total_stock, p.available, p.variant_count, b.name AS brand, c.title AS category FROM products p LEFT JOIN brands b ON b.id = p.brand_id LEFT JOIN categories c ON c.id = p.category_id WHERE ${w.join(' AND ')} ORDER BY p.id DESC LIMIT 50 OFFSET ${(pageOf(q) - 1) * 50}`, p);
  return { total, rows };
});
route('GET', '/products/:id', async ({ params }) => {
  if (params.id === 'new') return { product: { id: 0, title: '', handle: '', body_html: '', status: 'active', tax_class: 'standard', tags: '', info: {}, option_names: [], seo_title: '', seo_description: '' }, variants: [], images: [] };
  const p = await db.get('SELECT * FROM products WHERE id = ?', [params.id]) || fail(404, 'Product not found');
  return { product: { ...p, info: parseJSON(p.info, {}), option_names: parseJSON(p.option_names, []) }, variants: await db.all('SELECT * FROM variants WHERE product_id = ? ORDER BY sort, id', [p.id]), images: await db.all('SELECT * FROM product_images WHERE product_id = ? ORDER BY sort, id', [p.id]) };
});
route('POST', '/products', async ({ body }) => {
  const p = body.product || {};
  if (!String(p.title || '').trim()) fail(400, 'Title is required.');
  let id = Number(p.id) || 0;
  let handle = slugify(p.handle || p.title);
  if (await db.get('SELECT id FROM products WHERE handle = ? AND id <> ?', [handle, id])) handle += '-' + Math.random().toString(36).slice(2, 6);
  const data = { title: p.title.trim(), handle, body_html: p.body_html || '', brand_id: p.brand_id || null, category_id: p.category_id || null, product_type: p.product_type || '', tags: p.tags || '', status: p.status === 'draft' ? 'draft' : 'active', tax_class: ['standard', 'reduced', 'zero'].includes(p.tax_class) ? p.tax_class : 'standard', info: JSON.stringify(p.info || {}), option_names: JSON.stringify(p.option_names || []), seo_title: p.seo_title || '', seo_description: p.seo_description || '', updated_at: now() };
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
  return { ok: true, id };
});
route('POST', '/products/bulk', async ({ body }) => {
  const ids = (body.ids || []).map(Number).filter(Boolean);
  if (!ids.length) return { ok: true };
  const inList = ids.join(',');
  if (body.action === 'delete') { for (const t of ['variants', 'product_images', 'product_categories']) await db.run(`DELETE FROM ${t} WHERE product_id IN (${inList})`); await db.run(`DELETE FROM products WHERE id IN (${inList})`); }
  if (body.action === 'active' || body.action === 'draft') await db.run(`UPDATE products SET status = ? WHERE id IN (${inList})`, [body.action]);
  await refreshCounts(); await invalidate();
  return { ok: true };
});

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
  return { ok: true, id: nid };
});

// ---------- customers, subscribers, messages ----------
route('GET', '/returns', async ({ q }) => ({ returns: (await db.all(`SELECT r.id, r.order_id, r.reason, r.status, r.items, r.created_at, o.number, o.email FROM returns r JOIN orders o ON o.id = r.order_id ${q.status ? 'WHERE r.status = ?' : ''} ORDER BY r.id DESC LIMIT 200`, q.status ? [q.status] : [])).map((r) => ({ ...r, items: parseJSON(r.items, []) })), statuses: RETURN_STATUSES }));
route('POST', '/returns/:id', async ({ params, body, admin }) => { await updateReturn(Number(params.id), body, admin.email); return { ok: true }; });
route('GET', '/customers', async ({ q }) => {
  const w = q.q ? 'WHERE email LIKE ? OR first_name LIKE ? OR last_name LIKE ? OR phone LIKE ?' : '';
  const p = q.q ? Array(4).fill(`%${q.q}%`) : [];
  return { total: Number(await db.val(`SELECT COUNT(*) FROM customers ${w}`, p)), rows: await db.all(`SELECT id, email, first_name, last_name, phone, country, orders_count, total_spent, accepts_marketing, created_at FROM customers ${w} ORDER BY id DESC LIMIT 50 OFFSET ${(pageOf(q) - 1) * 50}`, p) };
});
route('GET', '/customers/:id', async ({ params }) => {
  const c = await db.get('SELECT id, email, first_name, last_name, phone, country, addresses, orders_count, total_spent, accepts_marketing, note, created_at FROM customers WHERE id = ?', [params.id]) || fail(404, 'Not found');
  return { customer: c, orders: await db.all('SELECT id, number, status, total, currency, created_at FROM orders WHERE customer_id = ? OR email = ? ORDER BY id DESC', [c.id, c.email]) };
});
route('GET', '/subscribers', async () => ({ rows: await db.all('SELECT * FROM subscribers ORDER BY created_at DESC LIMIT 5000') }));
route('GET', '/messages', async () => ({ rows: await db.all('SELECT * FROM messages ORDER BY id DESC LIMIT 500') }));

// ---------- discounts ----------
route('GET', '/discounts', async () => ({ rows: await db.all('SELECT * FROM discounts ORDER BY code') }));
route('POST', '/discounts', async ({ body }) => {
  const code = String(body.code || '').toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  if (!code) fail(400, 'Code is required.');
  if (body.action === 'delete') await db.run('DELETE FROM discounts WHERE code = ?', [code]);
  else await db.upsert('discounts', { code, type: ['percent', 'fixed', 'free_shipping'].includes(body.type) ? body.type : 'percent', value: Number(body.value) || 0, min_subtotal: Number(body.min_subtotal) || 0, first_order_only: body.first_order_only ? 1 : 0, usage_limit: Number(body.usage_limit) || 0, starts_at: body.starts_at || null, ends_at: body.ends_at || null, active: body.active ? 1 : 0 }, ['code']);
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

// ---------- countries, currencies, settings, redirects ----------
route('GET', '/countries', async () => ({ countries: await db.all('SELECT * FROM countries ORDER BY active DESC, sort, name'), currencies: await db.all('SELECT * FROM currencies ORDER BY code') }));
route('POST', '/countries', async ({ body }) => {
  for (const c of body.countries || []) {
    const code = String(c.code || '').toUpperCase();
    if (!/^[A-Z]{2}$/.test(code) || !c.name) continue;
    await db.upsert('countries', { code, name: c.name, currency: String(c.currency || 'USD').toUpperCase(), tax_rate: Number(c.tax_rate) || 0, tax_reduced: Number(c.tax_reduced) || 0, tax_included: c.tax_included ? 1 : 0, tax_label: c.tax_label || 'Tax', shipping_fee: Number(c.shipping_fee) || 0, free_over: Number(c.free_over) || 0, delivery_days: c.delivery_days || '', active: c.active ? 1 : 0, sort: Number(c.sort) || 100 }, ['code']);
  }
  for (const c of body.currencies || []) {
    const code = String(c.code || '').toUpperCase();
    if (!/^[A-Z]{3}$/.test(code)) continue;
    await db.upsert('currencies', { code, symbol: c.symbol || code, rate: Number(c.rate) || 1, decimals: Number(c.decimals) || 0, rounding: ['none', '0.99', 'whole'].includes(c.rounding) ? c.rounding : 'none', active: 1 }, ['code']);
  }
  await invalidate();
  return { ok: true };
});
route('POST', '/currencies/update-rates', async () => {
  const base = setting('base_currency', 'USD');
  const r = await fetch(`https://open.er-api.com/v6/latest/${base}`).then((x) => x.json()).catch(() => null);
  if (!r || !r.rates) fail(502, 'Could not reach the exchange-rate service – enter the rates by hand.');
  let n = 0;
  for (const c of await db.all('SELECT code FROM currencies')) if (r.rates[c.code]) { await db.run('UPDATE currencies SET rate = ? WHERE code = ?', [r.rates[c.code], c.code]); n++; }
  await invalidate();
  return { ok: true, updated: n, date: r.time_last_update_utc };
});
route('GET', '/settings', async () => {
  const s = { ...settings() };
  for (const k of SECRET_KEYS) s[k] = s[k] ? '••••••••' : '';
  return { settings: s };
});
route('POST', '/settings', async ({ body }) => {
  for (const [k, v] of Object.entries(body.settings || {})) {
    if (SECRET_KEYS.includes(k) && (v === '••••••••' || v === undefined)) continue;
    await db.upsert('settings', { k, v: v == null ? '' : String(v) }, ['k']);
  }
  await invalidate();
  return { ok: true };
});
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
route('POST', '/import/shopify', async ({ req }) => {
  const { fields, files } = parseMultipart(await readBody(req, 300 * 1024 * 1024), req.headers['content-type']);
  const prod = files.find((f) => f.field === 'products');
  if (!prod) fail(400, 'Choose the Shopify products CSV.');
  const map = files.find((f) => f.field === 'map');
  const stats = await importShopify(prod.data.toString('utf8'), map ? map.data.toString('utf8') : seedFile('product-map.csv'), Number(fields.fx) || 1);
  if (fields.brands === '1') stats.brands = await importBrands(seedFile('brands.csv'));
  await rebuildMainMenu(setting('menu_auto', '1') === '1'); await invalidate();
  return stats;
});
route('POST', '/media/copy', async () => ({ started: copyImages() }));
route('GET', '/media/status', async () => ({ job: await jobStatus('images'), external: Number(await db.val("SELECT COUNT(DISTINCT url) FROM product_images WHERE url LIKE 'http%' AND url NOT LIKE '%/files/%'")), noLogo: Number(await db.val("SELECT COUNT(*) FROM brands WHERE logo IS NULL OR logo = ''")) }));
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
      if (origin && !origin.endsWith(req.headers.host)) return json(res, { error: 'Bad origin' }, 403);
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
