// First-party store analytics – no cookies, no third-party script.
// The storefront sends tiny beacons (page views, product views, add-to-cart, checkout) to POST /a.
// A visit (session) id lives in the browser tab's sessionStorage; a daily visitor id is a hash of
// IP + browser + day + secret, so no personal data or tracking cookie is stored (GDPR-friendly).
import crypto from 'node:crypto';
import { db, now, driver } from './db.js';
import { config } from './config.js';
import { SALE, sqlList } from '../src/shared/order-status.js';
import { readBody, json, clientIp } from './util.js';
import { setting } from './store.js';

const BOT = /bot|crawl|spider|slurp|mediapartners|facebookexternalhit|facebot|embedly|preview|headless|lighthouse|pagespeed|pingdom|uptime|monitor|curl|wget|python|axios|node-fetch|go-http|java\/|scrapy|ahrefs|semrush|bingpreview|petalbot|yandex|baidu/i;
const clip = (v, n) => (v == null ? null : String(v).slice(0, n));

// ---------- where did the visit come from ----------
const SEARCH = /(^|\.)(google|bing|yahoo|duckduckgo|ecosia|yandex|baidu|naver|brave|startpage|qwant)\./;
const SOCIAL = { 'facebook.com': 'facebook', 'fb.com': 'facebook', 'fb.me': 'facebook', 'messenger.com': 'facebook', 'instagram.com': 'instagram', 't.co': 'twitter', 'twitter.com': 'twitter', 'x.com': 'twitter', 'linkedin.com': 'linkedin', 'lnkd.in': 'linkedin', 'pinterest.com': 'pinterest', 'pin.it': 'pinterest', 'youtube.com': 'youtube', 'youtu.be': 'youtube', 'reddit.com': 'reddit', 'tiktok.com': 'tiktok', 'snapchat.com': 'snapchat', 'quora.com': 'quora', 'threads.net': 'threads' };
const MESSAGING = { 'wa.me': 'whatsapp', 'whatsapp.com': 'whatsapp', 'web.whatsapp.com': 'whatsapp', 't.me': 'telegram', 'telegram.org': 'telegram' };
const AI = { 'chatgpt.com': 'chatgpt', 'chat.openai.com': 'chatgpt', 'perplexity.ai': 'perplexity', 'gemini.google.com': 'gemini', 'copilot.microsoft.com': 'copilot', 'claude.ai': 'claude' };
const EMAIL_HOSTS = /(^|\.)(mail\.google|outlook\.live|mail\.yahoo|mail\.proton)\./;
function hostOf(u) { try { return new URL(u).hostname.replace(/^www\.|^m\.|^l\.|^lm\.|^mobile\./, '').toLowerCase(); } catch { return ''; } }
function lookup(map, h) { for (const [k, v] of Object.entries(map)) if (h === k || h.endsWith('.' + k)) return v; return null; }

export function classify({ referrer, query = {}, ownHost = '' }) {
  const q = Object.fromEntries(Object.entries(query).map(([k, v]) => [k.toLowerCase(), String(v || '')]));
  const ref = hostOf(referrer);
  const internal = ref && ownHost && (ref === ownHost || ref.endsWith('.' + ownHost));
  let source = (q.utm_source || '').toLowerCase().trim();
  let medium = (q.utm_medium || '').toLowerCase().trim();
  const campaign = q.utm_campaign || '';
  if (!source) {
    if (q.gclid || q.gbraid || q.wbraid) { source = 'google'; medium = medium || 'cpc'; }
    else if (q.msclkid) { source = 'bing'; medium = medium || 'cpc'; }
    else if (q.fbclid) { source = ref && lookup(SOCIAL, ref) === 'instagram' ? 'instagram' : 'facebook'; medium = medium || 'social'; }
    else if (q.ttclid) { source = 'tiktok'; medium = medium || 'cpc'; }
    else if (ref && !internal) {
      if (SEARCH.test(ref + '.')) { source = ref.split('.').find((p) => SEARCH.test(p + '.')) || ref.split('.')[0]; medium = 'organic'; }
      else if (lookup(AI, ref)) { source = lookup(AI, ref); medium = 'ai'; }
      else if (lookup(SOCIAL, ref)) { source = lookup(SOCIAL, ref); medium = 'social'; }
      else if (lookup(MESSAGING, ref)) { source = lookup(MESSAGING, ref); medium = 'messaging'; }
      else if (EMAIL_HOSTS.test(ref + '.')) { source = ref; medium = 'email'; }
      else { source = ref; medium = 'referral'; }
    } else { source = '(direct)'; medium = '(none)'; }
  }
  return { source: clip(source, 80), medium: clip(medium || '(none)', 40), campaign: clip(campaign, 120), ref_host: internal || !ref ? null : clip(ref, 120), channel: channelOf(source, medium) };
}
export function channelOf(source, medium) {
  const m = String(medium || '').toLowerCase(), s = String(source || '').toLowerCase();
  if (s === '(direct)') return 'Direct';
  if (/^(cpc|ppc|paid|paidsearch|paid_search|cpm|display|paid[_-]?social|paidsocial|ads?)$/.test(m)) return /facebook|instagram|meta|tiktok|snapchat|pinterest|twitter|linkedin|youtube/.test(s) ? 'Paid social' : 'Paid search';
  if (m === 'organic') return 'Organic search';
  if (/social|sm|social-network|social-media/.test(m)) return 'Organic social';
  if (/email|e-mail|newsletter/.test(m)) return 'Email';
  if (/whatsapp|messaging|sms|telegram/.test(m) || /whatsapp/.test(s)) return 'WhatsApp & chat';
  if (m === 'ai') return 'AI assistants';
  if (/affiliate/.test(m)) return 'Affiliates';
  return 'Referral';
}

// ---------- device / browser / OS (from the user-agent, nothing stored but the label) ----------
function agent(ua = '') {
  const device = /ipad|tablet|kindle|silk|playbook|(android(?!.*mobile))/i.test(ua) ? 'Tablet' : /mobi|iphone|ipod|android|blackberry|opera mini|iemobile/i.test(ua) ? 'Mobile' : 'Desktop';
  const browser = /edg\//i.test(ua) ? 'Edge' : /opr\/|opera/i.test(ua) ? 'Opera' : /samsungbrowser/i.test(ua) ? 'Samsung' : /fban|fbav|instagram/i.test(ua) ? 'In-app (Meta)' : /crios|chrome\//i.test(ua) ? 'Chrome' : /fxios|firefox/i.test(ua) ? 'Firefox' : /safari/i.test(ua) ? 'Safari' : 'Other';
  const os = /iphone|ipad|ipod/i.test(ua) ? 'iOS' : /android/i.test(ua) ? 'Android' : /windows/i.test(ua) ? 'Windows' : /mac os x|macintosh/i.test(ua) ? 'macOS' : /cros/i.test(ua) ? 'ChromeOS' : /linux/i.test(ua) ? 'Linux' : 'Other';
  return { device, browser, os };
}
function geo(req) {
  const ck = /(?:^|;\s*)cc=([A-Za-z]{2})(?:;|$)/.exec(req.headers.cookie || '');
  if (ck) return ck[1].toUpperCase();
  const h = req.headers['cf-ipcountry'] || req.headers['x-country-code'] || req.headers['x-vercel-ip-country'] || req.headers['cloudfront-viewer-country'];
  if (h && /^[A-Z]{2}$/i.test(h) && h !== 'XX') return String(h).toUpperCase();
  if (setting('geo_language') !== '1') return null;
  const m = /[a-z]{2}-([A-Z]{2})/.exec(req.headers['accept-language'] || '');
  return m ? m[1] : null;
}
const dayKey = () => new Date().toISOString().slice(0, 10);
const visitorId = (req) => crypto.createHash('sha256').update(`${config.secret}|${dayKey()}|${clientIp(req)}|${req.headers['user-agent'] || ''}`).digest('base64url').slice(0, 22);

// ---------- POST /a ----------
const TYPES = new Set(['page', 'product', 'cart', 'checkout']);
export async function collect(req, res) {
  res.writeHead(204, { 'Cache-Control': 'no-store' }); res.end();
  try {
    const ua = String(req.headers['user-agent'] || '');
    if (!ua || BOT.test(ua) || req.headers['sec-purpose'] === 'prefetch') return;
    const raw = (await readBody(req, 8 * 1024)).toString('utf8');
    let b; try { b = JSON.parse(raw); } catch { return; }
    const sid = String(b.s || '');
    if (!/^[A-Za-z0-9_-]{12,40}$/.test(sid) || !TYPES.has(b.t)) return;
    const path = clip(String(b.p || '/').split('#')[0], 255);
    const t = now();
    let v = await db.get('SELECT sid, pages, product_views, carts, checkout FROM visits WHERE sid = ?', [sid]);
    if (!v) {
      if (b.t !== 'page') return; // a visit always starts with a page view
      const host = String(req.headers.host || '').replace(/^www\./, '').split(':')[0];
      const src = classify({ referrer: b.r, query: b.q || {}, ownHost: host });
      const a = agent(ua);
      await db.upsert('visits', { sid, vid: visitorId(req), started: t, last_seen: t, source: src.source, medium: src.medium, campaign: src.campaign, channel: src.channel, ref_host: src.ref_host, landing: clip(path.split('?')[0], 255), country: geo(req), device: a.device, browser: a.browser, os: a.os, pages: 0, product_views: 0, carts: 0, checkout: 0 }, ['sid']);
      v = { pages: 0, product_views: 0, carts: 0, checkout: 0 };
    }
    const upd = { last_seen: t };
    if (b.t === 'page') upd.pages = v.pages + 1;
    if (b.t === 'product') upd.product_views = v.product_views + 1;
    if (b.t === 'cart') upd.carts = v.carts + 1;
    if (b.t === 'checkout') upd.checkout = 1;
    await db.update('visits', upd, 'sid = ?', [sid]);
    await db.insert('hits', { sid, ts: t, type: b.t, path: clip(path.split('?')[0], 255), product_id: Number(b.i) || null, value: Number(b.v) || null });
  } catch (e) { console.error('analytics', e.message); }
}

/** called when an order is paid – links revenue to the visit it came from */
export async function attributeOrder(order) {
  try {
    if (!order?.visit_sid) return;
    const v = await db.get('SELECT sid FROM visits WHERE sid = ?', [order.visit_sid]);
    if (!v) return;
    await db.update('visits', { order_id: order.id, revenue: Number(order.total_base) || 0, last_seen: now() }, 'sid = ?', [order.visit_sid]);
    await db.insert('hits', { sid: order.visit_sid, ts: now(), type: 'purchase', path: '/checkout', product_id: null, value: Number(order.total_base) || 0 });
  } catch (e) { console.error('analytics attribute', e.message); }
}

/** keep the raw page views for 13 months */
export function startAnalyticsJobs() {
  const purge = () => {
    const before = new Date(Date.now() - 400 * 86400e3).toISOString().slice(0, 19).replace('T', ' ');
    db.run('DELETE FROM hits WHERE ts < ?', [before]).catch(() => {});
    db.run('DELETE FROM visits WHERE started < ?', [before]).catch(() => {});
  };
  setTimeout(purge, 5 * 60e3).unref();
  setInterval(purge, 24 * 3600e3).unref();
}

// ---------- reports for the admin ----------
const day = (d) => d.toISOString().slice(0, 10);
export function rangeOf(q) {
  const to = q.to && /^\d{4}-\d{2}-\d{2}$/.test(q.to) ? new Date(`${q.to}T00:00:00Z`) : new Date(`${day(new Date())}T00:00:00Z`);
  let from;
  if (q.from && /^\d{4}-\d{2}-\d{2}$/.test(q.from)) from = new Date(`${q.from}T00:00:00Z`);
  else from = new Date(to.getTime() - (Math.min(730, Math.max(1, Number(q.days) || 30)) - 1) * 86400e3);
  if (from > to) from = to;
  const n = Math.round((to - from) / 86400e3) + 1;
  const pTo = new Date(from.getTime() - 86400e3), pFrom = new Date(pTo.getTime() - (n - 1) * 86400e3);
  const s = (d) => `${day(d)} 00:00:00`, e = (d) => `${day(d)} 23:59:59`;
  return { from: day(from), to: day(to), days: n, a: s(from), b: e(to), pa: s(pFrom), pb: e(pTo) };
}
const PAID = sqlList(SALE);
const num = (v) => Number(v) || 0;

async function totals(a, b) {
  const v = await db.get(`SELECT COUNT(*) AS sessions, COUNT(DISTINCT vid) AS visitors, COALESCE(SUM(pages),0) AS pageviews, SUM(CASE WHEN pages <= 1 THEN 1 ELSE 0 END) AS bounces, SUM(CASE WHEN product_views > 0 THEN 1 ELSE 0 END) AS viewed, SUM(CASE WHEN carts > 0 THEN 1 ELSE 0 END) AS carted, SUM(checkout) AS checkout, SUM(CASE WHEN order_id IS NOT NULL THEN 1 ELSE 0 END) AS bought FROM visits WHERE started BETWEEN ? AND ?`, [a, b]);
  const o = await db.get(`SELECT COUNT(*) AS orders, COALESCE(SUM(total_base),0) AS revenue FROM orders WHERE status IN ${PAID} AND created_at BETWEEN ? AND ?`, [a, b]);
  const sessions = num(v?.sessions), orders = num(o?.orders), revenue = num(o?.revenue);
  return {
    sessions, visitors: num(v?.visitors), pageviews: num(v?.pageviews), orders, revenue,
    conversion: sessions ? (orders / sessions) * 100 : 0, aov: orders ? revenue / orders : 0,
    bounce: sessions ? (num(v?.bounces) / sessions) * 100 : 0, pagesPer: sessions ? num(v?.pageviews) / sessions : 0,
    funnel: { sessions, viewed: num(v?.viewed), carted: num(v?.carted), checkout: num(v?.checkout), bought: num(v?.bought) },
  };
}

export async function overview(q) {
  const r = rangeOf(q);
  const [cur, prev] = await Promise.all([totals(r.a, r.b), totals(r.pa, r.pb)]);
  const vs = await db.all('SELECT substr(started,1,10) AS d, COUNT(*) AS sessions, COUNT(DISTINCT vid) AS visitors, SUM(CASE WHEN pages <= 1 THEN 1 ELSE 0 END) AS bounces FROM visits WHERE started BETWEEN ? AND ? GROUP BY substr(started,1,10)', [r.a, r.b]);
  const os = await db.all(`SELECT substr(created_at,1,10) AS d, COUNT(*) AS orders, SUM(total_base) AS revenue FROM orders WHERE status IN ${PAID} AND created_at BETWEEN ? AND ? GROUP BY substr(created_at,1,10)`, [r.a, r.b]);
  const byD = {};
  for (const x of vs) byD[x.d] = { ...byD[x.d], sessions: num(x.sessions), visitors: num(x.visitors), bounce: num(x.sessions) ? (num(x.bounces) / num(x.sessions)) * 100 : 0 };
  for (const x of os) byD[x.d] = { ...byD[x.d], orders: num(x.orders), revenue: num(x.revenue) };
  const series = [];
  for (let i = 0; i < r.days; i++) {
    const d = day(new Date(new Date(`${r.from}T00:00:00Z`).getTime() + i * 86400e3));
    series.push({ d, sessions: 0, visitors: 0, orders: 0, revenue: 0, ...byD[d] });
  }
  // previous period, day by day (for the dashed comparison line and sparklines)
  const pvs = await db.all('SELECT substr(started,1,10) AS d, COUNT(*) AS sessions, COUNT(DISTINCT vid) AS visitors FROM visits WHERE started BETWEEN ? AND ? GROUP BY substr(started,1,10)', [r.pa, r.pb]);
  const pos = await db.all(`SELECT substr(created_at,1,10) AS d, COUNT(*) AS orders, SUM(total_base) AS revenue FROM orders WHERE status IN ${PAID} AND created_at BETWEEN ? AND ? GROUP BY substr(created_at,1,10)`, [r.pa, r.pb]);
  const pByD = {};
  for (const x of pvs) pByD[x.d] = { ...pByD[x.d], sessions: num(x.sessions), visitors: num(x.visitors) };
  for (const x of pos) pByD[x.d] = { ...pByD[x.d], orders: num(x.orders), revenue: num(x.revenue) };
  const pStart = new Date(`${r.pa.slice(0, 10)}T00:00:00Z`).getTime();
  series.forEach((row, i) => { const d = day(new Date(pStart + i * 86400e3)); const p = pByD[d] || {}; row.prev = { d, sessions: p.sessions || 0, visitors: p.visitors || 0, orders: p.orders || 0, revenue: p.revenue || 0 }; });
  for (const row of series) { row.conversion = row.sessions ? (row.orders / row.sessions) * 100 : 0; row.aov = row.orders ? row.revenue / row.orders : 0; }
  const channels = (await db.all(`SELECT channel AS k, COUNT(*) AS sessions, SUM(CASE WHEN order_id IS NOT NULL THEN 1 ELSE 0 END) AS orders, COALESCE(SUM(revenue),0) AS revenue FROM visits WHERE started BETWEEN ? AND ? GROUP BY channel ORDER BY sessions DESC`, [r.a, r.b]))
    .map((x) => ({ ...x, sessions: num(x.sessions), orders: num(x.orders), revenue: num(x.revenue) }));
  const live = await db.all("SELECT sid, last_seen, source, channel, country, device, landing FROM visits WHERE last_seen >= ? ORDER BY last_seen DESC LIMIT 50", [new Date(Date.now() - 5 * 60e3).toISOString().slice(0, 19).replace('T', ' ')]);
  const topProducts = await productsReport(r, 6);
  return { range: r, cur, prev, series, channels, live: { count: live.length, rows: live.slice(0, 8) }, topProducts };
}

async function group(r, col, limitN = 20, where = '') {
  const rows = await db.all(`SELECT ${col} AS k, COUNT(*) AS sessions, COUNT(DISTINCT vid) AS visitors, SUM(CASE WHEN order_id IS NOT NULL THEN 1 ELSE 0 END) AS orders, COALESCE(SUM(revenue),0) AS revenue, SUM(CASE WHEN pages <= 1 THEN 1 ELSE 0 END) AS bounces FROM visits WHERE started BETWEEN ? AND ? ${where} GROUP BY ${col} ORDER BY sessions DESC LIMIT ${limitN}`, [r.a, r.b]);
  return rows.map((x) => ({ k: x.k ?? '(not set)', sessions: num(x.sessions), visitors: num(x.visitors), orders: num(x.orders), revenue: num(x.revenue), conv: num(x.sessions) ? (num(x.orders) / num(x.sessions)) * 100 : 0, bounce: num(x.sessions) ? (num(x.bounces) / num(x.sessions)) * 100 : 0 }));
}

export async function productsReport(r, limitN = 50) {
  const views = await db.all("SELECT product_id AS id, COUNT(*) AS views, COUNT(DISTINCT sid) AS viewers FROM hits WHERE type = 'product' AND product_id IS NOT NULL AND ts BETWEEN ? AND ? GROUP BY product_id ORDER BY views DESC LIMIT 200", [r.a, r.b]);
  const carts = await db.all("SELECT product_id AS id, COUNT(*) AS carts FROM hits WHERE type = 'cart' AND product_id IS NOT NULL AND ts BETWEEN ? AND ? GROUP BY product_id", [r.a, r.b]);
  const sold = await db.all(`SELECT i.product_id AS id, SUM(i.qty) AS qty, SUM(i.total / CASE WHEN o.fx_rate > 0 THEN o.fx_rate ELSE 1 END) AS revenue FROM order_items i JOIN orders o ON o.id = i.order_id WHERE o.status IN ${PAID} AND o.created_at BETWEEN ? AND ? AND i.product_id IS NOT NULL GROUP BY i.product_id`, [r.a, r.b]);
  const m = new Map();
  const get = (id) => { if (!m.has(id)) m.set(id, { id, views: 0, viewers: 0, carts: 0, qty: 0, revenue: 0 }); return m.get(id); };
  for (const x of views) Object.assign(get(x.id), { views: num(x.views), viewers: num(x.viewers) });
  for (const x of carts) get(x.id).carts = num(x.carts);
  for (const x of sold) Object.assign(get(x.id), { qty: num(x.qty), revenue: num(x.revenue) });
  const list = [...m.values()].sort((a, b) => b.revenue - a.revenue || b.views - a.views).slice(0, limitN);
  if (!list.length) return [];
  const info = await db.all(`SELECT id, title, image FROM products WHERE id IN (${list.map(() => '?').join(',')})`, list.map((x) => x.id));
  const byId = Object.fromEntries(info.map((p) => [p.id, p]));
  return list.map((x) => ({ ...x, title: byId[x.id]?.title || `#${x.id}`, image: byId[x.id]?.image || '', cartRate: x.viewers ? (x.carts / x.viewers) * 100 : 0 }));
}

export async function report(kind, q) {
  const r = rangeOf(q);
  switch (kind) {
    case 'channels': return { range: r, rows: await group(r, 'channel') };
    case 'sources': return { range: r, rows: await group(r, driver === 'mysql' ? "CONCAT(source, ' / ', medium)" : "source || ' / ' || medium", 50) };
    case 'campaigns': return { range: r, rows: await group(r, 'campaign', 50, "AND campaign IS NOT NULL AND campaign <> ''") };
    case 'referrers': return { range: r, rows: await group(r, 'ref_host', 50, "AND ref_host IS NOT NULL AND ref_host <> ''") };
    case 'landing': return { range: r, rows: await group(r, 'landing', 50) };
    case 'countries': {
      const rows = await group(r, 'country', 60);
      const orders = await db.all(`SELECT country AS k, COUNT(*) AS n, SUM(total_base) AS s FROM orders WHERE status IN ${PAID} AND created_at BETWEEN ? AND ? GROUP BY country`, [r.a, r.b]);
      const om = Object.fromEntries(orders.map((x) => [x.k, x]));
      const seen = new Set(rows.map((x) => x.k));
      for (const o of orders) if (!seen.has(o.k)) rows.push({ k: o.k, sessions: 0, visitors: 0, orders: 0, revenue: 0, conv: 0, bounce: 0 });
      return { range: r, rows: rows.map((x) => ({ ...x, shipOrders: num(om[x.k]?.n), shipRevenue: num(om[x.k]?.s) })) };
    }
    case 'devices': return { range: r, rows: await group(r, 'device'), browsers: await group(r, 'browser'), os: await group(r, 'os') };
    case 'pages': {
      const rows = await db.all("SELECT path AS k, COUNT(*) AS views, COUNT(DISTINCT sid) AS sessions FROM hits WHERE type = 'page' AND ts BETWEEN ? AND ? GROUP BY path ORDER BY views DESC LIMIT 50", [r.a, r.b]);
      return { range: r, rows: rows.map((x) => ({ k: x.k, views: num(x.views), sessions: num(x.sessions) })) };
    }
    case 'products': return { range: r, rows: await productsReport(r, 100) };
    case 'live': {
      const since = new Date(Date.now() - 30 * 60e3).toISOString().slice(0, 19).replace('T', ' ');
      const rows = await db.all('SELECT sid, started, last_seen, source, medium, channel, country, device, browser, landing, pages, product_views, carts, checkout, order_id FROM visits WHERE last_seen >= ? ORDER BY last_seen DESC LIMIT 100', [since]);
      const last = rows.length ? await db.all(`SELECT sid, path, type FROM hits WHERE sid IN (${rows.map(() => '?').join(',')}) ORDER BY id DESC`, rows.map((x) => x.sid)) : [];
      const cur = {};
      for (const h of last) if (!cur[h.sid] && h.type === 'page') cur[h.sid] = h.path;
      const five = Date.now() - 5 * 60e3;
      return { rows: rows.map((x) => ({ ...x, sid: undefined, page: cur[x.sid] || x.landing, active: new Date(String(x.last_seen).replace(' ', 'T') + 'Z').getTime() >= five })) };
    }
    default: return { error: 'Unknown report' };
  }
}

/** source of each order (for the orders list and order page) */
export async function orderSources(ids) {
  if (!ids.length) return {};
  const rows = await db.all(`SELECT o.id, v.source, v.medium, v.channel, v.campaign, v.landing, v.device, v.country FROM orders o JOIN visits v ON v.sid = o.visit_sid WHERE o.id IN (${ids.map(() => '?').join(',')})`, ids);
  return Object.fromEntries(rows.map((r) => [r.id, r]));
}
