// Admin home dashboard (e-commerce overview): yesterday's numbers, today's orders, monthly earnings,
// visitor value, revenue this vs last year, top products, stock by category, brand share,
// recent activity and customers by country. All numbers in the base currency.
import { db } from './db.js';
import { setting } from './store.js';
import { parseJSON } from './util.js';
import { SALE, sqlList, ORDER_STATUSES } from '../src/shared/order-status.js';

const D = (d) => d.toISOString().slice(0, 10);
const day = (offset = 0, from = new Date()) => { const d = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate())); d.setUTCDate(d.getUTCDate() + offset); return d; };
const START = (d) => `${D(d)} 00:00:00`, END = (d) => `${D(d)} 23:59:59`;
const PAID = sqlList(SALE);
const num = (v) => Number(v) || 0;
const pctChange = (a, b) => (b ? ((a - b) / b) * 100 : a ? 100 : 0);

async function revenueBetween(a, b) {
  const r = await db.get(`SELECT COALESCE(SUM(total_base),0) AS rev, COUNT(*) AS n FROM orders WHERE status IN ${PAID} AND created_at BETWEEN ? AND ?`, [a, b]);
  return { rev: num(r.rev), orders: num(r.n) };
}
const visitsBetween = async (a, b) => num(await db.val('SELECT COUNT(*) FROM visits WHERE started BETWEEN ? AND ?', [a, b]).catch(() => 0));
const visitorsBetween = async (a, b) => num(await db.val('SELECT COUNT(DISTINCT vid) FROM visits WHERE started BETWEEN ? AND ?', [a, b]).catch(() => 0));
async function dailySeries(from, to) {
  const rows = await db.all(`SELECT substr(created_at,1,10) AS d, SUM(total_base) AS s, COUNT(*) AS n FROM orders WHERE status IN ${PAID} AND created_at BETWEEN ? AND ? GROUP BY substr(created_at,1,10)`, [START(from), END(to)]);
  const vis = await db.all('SELECT substr(started,1,10) AS d, COUNT(*) AS n FROM visits WHERE started BETWEEN ? AND ? GROUP BY substr(started,1,10)', [START(from), END(to)]).catch(() => []);
  const m = new Map(rows.map((r) => [r.d, r])), v = new Map(vis.map((r) => [r.d, num(r.n)]));
  const out = [];
  for (let d = new Date(from); d <= to; d.setUTCDate(d.getUTCDate() + 1)) { const k = D(d); out.push({ d: k, rev: num(m.get(k)?.s), orders: num(m.get(k)?.n), visits: v.get(k) || 0 }); }
  return out;
}

export async function dashboard(q = {}) {
  const today = day(0), yest = day(-1);
  const base = setting('base_currency', 'USD');
  // ---- yesterday ----
  const y = await revenueBetween(START(yest), END(yest));
  const yesterday = { visitors: await visitorsBetween(START(yest), END(yest)), earnings: y.rev, orders: y.orders };
  // ---- today's orders ----
  let todays = await db.all(`SELECT id, number, status, payment_status, total, currency, total_base, created_at FROM orders WHERE created_at >= ? ORDER BY id DESC LIMIT 12`, [START(today)]);
  const todayCount = num(await db.val('SELECT COUNT(*) FROM orders WHERE created_at >= ?', [START(today)]));
  const recentFallback = !todays.length;
  if (recentFallback) todays = await db.all('SELECT id, number, status, payment_status, total, currency, total_base, created_at FROM orders ORDER BY id DESC LIMIT 8');
  for (const o of todays) {
    const it = await db.get('SELECT i.title, i.image, i.qty, p.image AS pimage FROM order_items i LEFT JOIN products p ON p.id = i.product_id WHERE i.order_id = ? ORDER BY i.total DESC LIMIT 1', [o.id]);
    const n = num(await db.val('SELECT SUM(qty) FROM order_items WHERE order_id = ?', [o.id]));
    Object.assign(o, { title: it?.title || o.number, image: it?.image || it?.pimage || '', items: n, statusLabel: ORDER_STATUSES[o.status] || o.status, total: num(o.total) });
  }
  // ---- this month vs last month ----
  const mStart = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1));
  const lmStart = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - 1, 1));
  const lmSame = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - 1, Math.min(today.getUTCDate(), new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 0)).getUTCDate())));
  const cur = await revenueBetween(START(mStart), END(today)), prev = await revenueBetween(START(lmStart), END(lmSame));
  const curV = await visitsBetween(START(mStart), END(today)), prevV = await visitsBetween(START(lmStart), END(lmSame));
  const monthSeries = await dailySeries(mStart, today);
  const monthly = { value: cur.rev, change: pctChange(cur.rev, prev.rev), spark: monthSeries.map((x) => x.rev) };
  const vv = curV ? cur.rev / curV : 0, pvv = prevV ? prev.rev / prevV : 0;
  const visitorValue = { value: vv, change: pctChange(vv, pvv), spark: monthSeries.map((x) => (x.visits ? x.rev / x.visits : 0)) };
  // ---- revenue: this period vs the same period last year (and vs the period before) ----
  const span = { week: 7, month: 30, quarter: 90, year: 365 }[q.range] || 30;
  const from = day(-(span - 1)), lyFrom = new Date(from), lyTo = new Date(today);
  lyFrom.setUTCFullYear(lyFrom.getUTCFullYear() - 1); lyTo.setUTCFullYear(lyTo.getUTCFullYear() - 1);
  const ppFrom = day(-(2 * span - 1)), ppTo = day(-span);
  const thisS = await dailySeries(from, today), lastY = await dailySeries(lyFrom, lyTo), prevP = await dailySeries(ppFrom, ppTo);
  const group = span > 120 ? 30 : span > 35 ? 7 : 1; // fewer points on long ranges
  const bucket = (arr) => { const out = []; for (let i = 0; i < arr.length; i += group) out.push({ d: arr[i].d, rev: arr.slice(i, i + group).reduce((s, x) => s + x.rev, 0) }); return out; };
  const sumRev = (a) => a.reduce((s, x) => s + x.rev, 0);
  const revenue = { range: q.range || 'month', thisYear: bucket(thisS), lastYear: bucket(lastY), prevPeriod: bucket(prevP), total: sumRev(thisS), vsLastYear: pctChange(sumRev(thisS), sumRev(lastY)), vsPrev: pctChange(sumRev(thisS), sumRev(prevP)) };
  // ---- top products ----
  const per = 6, page = Math.max(1, Number(q.page) || 1), term = String(q.q || '').trim();
  const pw = term ? 'AND (p.title LIKE ? OR b.name LIKE ?)' : '';
  const pp = term ? [`%${term}%`, `%${term}%`] : [];
  const lowAt = Number(setting('low_stock_at', '5'));
  const prows = await db.all(`SELECT p.id, p.title, p.handle, p.image, p.sold, p.price_min, b.name AS brand, b.logo AS brand_logo,
      (SELECT COALESCE(SUM(CASE WHEN v.track = 1 THEN v.stock ELSE 0 END),0) FROM variants v WHERE v.product_id = p.id) AS stock,
      (SELECT COUNT(*) FROM variants v WHERE v.product_id = p.id AND v.track = 0) AS untracked
    FROM products p LEFT JOIN brands b ON b.id = p.brand_id WHERE p.status = 'active' ${pw} ORDER BY p.sold DESC, p.id DESC LIMIT ${per} OFFSET ${(page - 1) * per}`, pp);
  const ptotal = num(await db.val(`SELECT COUNT(*) FROM products p LEFT JOIN brands b ON b.id = p.brand_id WHERE p.status = 'active' ${pw}`, pp));
  const topProducts = { page, per, total: ptotal, rows: prows.map((p) => ({ ...p, stock: num(p.stock), price: num(p.price_min), sold: num(p.sold), state: num(p.untracked) ? 'in' : num(p.stock) <= 0 ? 'out' : num(p.stock) <= lowAt ? 'low' : 'in' })) };
  // ---- stock by top-level category (units in stock) ----
  const catRows = await db.all(`SELECT COALESCE(top.title, c.title) AS t, SUM(CASE WHEN v.track = 1 AND v.stock > 0 THEN v.stock ELSE 0 END) AS units
    FROM products p JOIN variants v ON v.product_id = p.id LEFT JOIN categories c ON c.id = p.category_id
    LEFT JOIN categories mid ON mid.id = c.parent_id LEFT JOIN categories top ON top.id = COALESCE(mid.parent_id, c.parent_id)
    WHERE p.status = 'active' GROUP BY COALESCE(top.title, c.title) ORDER BY units DESC`).catch(() => []);
  const cats = catRows.filter((r) => r.t).map((r) => ({ t: r.t, units: num(r.units) }));
  const stock = { total: cats.reduce((s, x) => s + x.units, 0), parts: [...cats.slice(0, 4), ...(cats.length > 4 ? [{ t: 'Other', units: cats.slice(4).reduce((s, x) => s + x.units, 0) }] : [])], outOfStock: num(await db.val("SELECT COUNT(*) FROM products WHERE status = 'active' AND available = 0")) };
  // ---- brand share (revenue, this period vs previous) ----
  const brandRev = async (a, b) => db.all(`SELECT COALESCE(br.name, 'No brand') AS name, br.logo, SUM(i.total / o.fx_rate) AS rev FROM order_items i JOIN orders o ON o.id = i.order_id LEFT JOIN products p ON p.id = i.product_id LEFT JOIN brands br ON br.id = p.brand_id WHERE o.status IN ${PAID} AND o.created_at BETWEEN ? AND ? GROUP BY COALESCE(br.name, 'No brand'), br.logo ORDER BY rev DESC`, [a, b]);
  const bNow = await brandRev(START(from), END(today)), bPrev = await brandRev(START(ppFrom), END(ppTo));
  const bTotal = bNow.reduce((s, x) => s + num(x.rev), 0), bPrevTotal = bPrev.reduce((s, x) => s + num(x.rev), 0);
  const share = { total: bTotal, rows: bNow.slice(0, 4).map((b) => { const p = bPrev.find((x) => x.name === b.name); const s = bTotal ? (num(b.rev) / bTotal) * 100 : 0; const ps = p && bPrevTotal ? (num(p.rev) / bPrevTotal) * 100 : 0; return { name: b.name, logo: b.logo, rev: num(b.rev), share: s, change: s - ps }; }) };
  // ---- recent activity ----
  const acts = [];
  for (const e of await db.all("SELECT e.kind, e.message, e.created_at, o.id, o.number FROM order_events e JOIN orders o ON o.id = e.order_id WHERE e.kind IN ('created','paid','shipped','out_for_delivery','delivered','cancelled','refunded','failed') ORDER BY e.id DESC LIMIT 25"))
    acts.push({ kind: e.kind === 'created' ? 'order' : e.kind === 'paid' ? 'payment' : e.kind, title: { created: `New order ${e.number}`, paid: `Payment received – ${e.number}`, shipped: `Order ${e.number} shipped`, out_for_delivery: `Order ${e.number} out for delivery`, delivered: `Order ${e.number} delivered`, cancelled: `Order ${e.number} cancelled`, refunded: `Order ${e.number} refunded`, failed: `Payment failed – ${e.number}` }[e.kind], text: e.message, at: e.created_at, link: `/orders/${e.id}` });
  for (const c of await db.all('SELECT id, first_name, last_name, email, login_methods, created_at FROM customers ORDER BY id DESC LIMIT 8')) acts.push({ kind: 'customer', title: `New customer: ${[c.first_name, c.last_name].filter(Boolean).join(' ') || (/@phone\.local$/.test(c.email) ? 'mobile sign-up' : c.email)}`, text: `Signed up with ${String(c.login_methods || 'e-mail').split(',')[0]}`, at: c.created_at, link: `/customers/${c.id}` });
  for (const r of await db.all('SELECT r.id, r.rating, r.created_at, p.title FROM reviews r LEFT JOIN products p ON p.id = r.product_id ORDER BY r.id DESC LIMIT 6').catch(() => [])) acts.push({ kind: 'review', title: `${'★'.repeat(r.rating)} review for ${r.title}`, text: 'Waiting for you to publish it in Reviews.', at: r.created_at, link: '/reviews' });
  for (const r of await db.all('SELECT r.id, r.reason, r.created_at, o.id AS oid, o.number FROM returns r JOIN orders o ON o.id = r.order_id ORDER BY r.id DESC LIMIT 6').catch(() => [])) acts.push({ kind: 'return', title: `Return requested – ${r.number}`, text: r.reason || '', at: r.created_at, link: `/orders/${r.oid}` });
  for (const c of await db.all("SELECT id, name, email, phone, channel, last_text, last_at FROM conversations WHERE status = 'open' ORDER BY last_at DESC LIMIT 6").catch(() => [])) acts.push({ kind: 'chat', title: `${c.name || c.email || c.phone || 'A customer'} is waiting in the ${c.channel === 'whatsapp' ? 'WhatsApp' : 'chat'}`, text: c.last_text || '', at: c.last_at, link: `/inbox?c=${c.id}` });
  acts.sort((a, b) => String(b.at).localeCompare(String(a.at)));
  // ---- customers by country ----
  const countries = (await db.all(`SELECT country AS c, COUNT(*) AS orders, COUNT(DISTINCT email) AS customers, SUM(total_base) AS rev FROM orders WHERE status IN ${PAID} GROUP BY country ORDER BY customers DESC, rev DESC LIMIT 8`)).map((r) => ({ c: r.c, orders: num(r.orders), customers: num(r.customers), rev: num(r.rev) }));
  const names = Object.fromEntries((await db.all('SELECT code, name FROM countries')).map((r) => [r.code, r.name]));
  return { base, now: new Date().toISOString(), yesterday, todays, todayCount, recentFallback, monthly, visitorValue, revenue, topProducts, stock, share, activity: acts.slice(0, 20), countries: countries.map((x) => ({ ...x, name: names[x.c] || x.c })),
    tips: await tips() };
}

// short to-dos for the carousel (instead of an ad): things that bring sales
async function tips() {
  const t = [];
  const toShip = num(await db.val(`SELECT COUNT(*) FROM orders WHERE status IN ('confirmed','processing','packed')`));
  if (toShip) t.push({ title: `${toShip} order${toShip > 1 ? 's' : ''} to ship`, text: 'Pack them and add the tracking number – the customer gets the e-mail and WhatsApp automatically.', cta: 'Ship orders', to: '/orders?status=confirmed', tone: 'orange' });
  const waiting = num(await db.val("SELECT COUNT(*) FROM conversations WHERE status = 'open'").catch(() => 0));
  if (waiting) t.push({ title: `${waiting} customer${waiting > 1 ? 's' : ''} waiting in chat`, text: 'Quick answers turn questions into orders.', cta: 'Open inbox', to: '/inbox', tone: 'blue' });
  const pending = num(await db.val("SELECT COUNT(*) FROM reviews WHERE status = 'pending'").catch(() => 0));
  if (pending) t.push({ title: `${pending} review${pending > 1 ? 's' : ''} to publish`, text: 'Stars on product pages help new customers decide.', cta: 'Reviews', to: '/reviews', tone: 'green' });
  if (!setting('smtp_pass')) t.push({ title: 'Connect your e-mail', text: 'Order, invoice and shipping e-mails go out as soon as SMTP is set up.', cta: 'Set up', to: '/notifications?tab=providers', tone: 'blue' });
  if (!setting('wa_token')) t.push({ title: 'Send order updates on WhatsApp', text: 'Connect the WhatsApp Cloud API – customers read WhatsApp faster than e-mail.', cta: 'Connect WhatsApp', to: '/notifications?tab=providers', tone: 'green' });
  if (!setting('meta_pixel_id')) t.push({ title: 'Grow with Meta ads', text: 'Add your Meta Pixel – purchases are sent to Facebook & Instagram with the Conversions API.', cta: 'Add Pixel', to: '/settings?tab=marketing', tone: 'orange' });
  if (!t.length) t.push({ title: 'Grow your store confidently.', text: 'Everything is set up. Add new products and share them on WhatsApp and Instagram.', cta: 'Add product', to: '/products/new', tone: 'green' });
  return t.slice(0, 4);
}
