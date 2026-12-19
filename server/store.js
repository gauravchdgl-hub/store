// Cached store data (settings, countries, currencies, menus, theme templates) + price maths.
import { db } from './db.js';
import { parseCookies, parseJSON, LRU } from './util.js';
import { DEFAULT_SETTINGS } from './seed.js';
import { applyEnv } from './secrets.js';
import { previewDrafts } from './preview.js';

let S = null, C = null, CUR = null, MENUS = null, EMPTY = new Set(), TPL = null, REG = {}, RULES = {}, CAT_PARENT = new Map();
export const cache = new LRU(5000, 15 * 60 * 1000); // catalog query cache
export let version = Date.now();

export async function loadStore() {
  S = { ...DEFAULT_SETTINGS };
  for (const r of await db.all('SELECT k, v FROM settings')) S[r.k] = r.v ?? '';
  applyEnv(S);
  S.base_currency = 'USD'; // permanent base: admin prices and reports are always USD, other currencies come from the rates
  C = await db.all('SELECT * FROM countries ORDER BY sort, name');
  REG = {};
  for (const r of await db.all('SELECT * FROM regions WHERE active = 1 ORDER BY name').catch(() => [])) (REG[r.country] ||= []).push(r);
  CUR = Object.fromEntries((await db.all('SELECT * FROM currencies')).map((c) => [c.code, c]));
  RULES = {};
  for (const r of await db.all('SELECT country, kind, target_id, pct FROM market_rules WHERE active = 1').catch(() => [])) {
    const x = (RULES[r.country] ||= { category: new Map(), brand: new Map() });
    if (x[r.kind]) x[r.kind].set(Number(r.target_id), Number(r.pct));
  }
  CAT_PARENT = new Map((await db.all('SELECT id, parent_id FROM categories').catch(() => [])).map((c) => [Number(c.id), Number(c.parent_id) || 0]));
  EMPTY = new Set((await db.all('SELECT handle FROM categories WHERE product_count = 0').catch(() => [])).map((c) => c.handle));
  MENUS = Object.fromEntries((await db.all('SELECT handle, items FROM menus')).map((m) => [m.handle, parseJSON(m.items, [])]));
  TPL = Object.fromEntries((await db.all('SELECT k, data FROM templates')).map((t) => [t.k, parseJSON(t.data, [])]));
}
/** the store's public address, e.g. https://desistore.eu (Admin → Settings → General; else PUBLIC_URL in .env; else the request host) */
let HOST_SEEN = '';
export const rememberHost = (h) => { if (h) HOST_SEEN = h; }; // last request host – only used when no domain is set anywhere
/** turns "https://https://desistore.eu/", " desistore.eu", "https//desistore.eu" into "https://desistore.eu"; '' when no real domain */
export function cleanBase(v) {
  let x = String(v || '').trim().replace(/\s+/g, '');
  while (/^(https?:?\/*)+/i.test(x) && /^(https?:?\/*)+[^/]/i.test(x)) { const y = x.replace(/^https?:?\/*/i, ''); if (y === x) break; x = y; }
  const host = x.split(/[/?#]/)[0].toLowerCase();
  return /^([a-z0-9-]+(\.[a-z0-9-]+)+|localhost)(:\d+)?$/.test(host) ? `https://${host}` : '';
}
export function siteBase() {
  for (const v of [S && S.public_url, process.env.PUBLIC_URL, HOST_SEEN]) { const b = cleanBase(v); if (b) return b; }
  return '';
}
export const siteHost = () => { try { return new URL(siteBase()).host; } catch { return ''; } };
/** a domain was set on purpose (admin or .env) – not just guessed from a request */
export const domainSet = () => !!(cleanBase(S && S.public_url) || cleanBase(process.env.PUBLIC_URL));
/** Hostinger / Vercel / Render… preview addresses that should forward to the real domain */
export const isTempHost = (h) => /\.(hostingersite\.com|hostinger\.site|vercel\.app|onrender\.com|herokuapp\.com|netlify\.app)$/i.test(String(h || '').split(':')[0]);
/** call after any admin change */
export async function invalidate() { cache.clear(); version = Date.now(); await loadStore(); }

// inside an admin preview the draft branding (logo, colours…) and draft templates are shown
const draftSettings = () => { const d = previewDrafts(); return d && d.settings ? d.settings : null; };
export const settings = () => { const d = draftSettings(); return d ? { ...S, ...d } : S; };
export const setting = (k, d = '') => { const x = draftSettings(); return (x && x[k] !== undefined ? x[k] : S[k]) ?? d; };
export const countries = (all = false) => (all ? C : C.filter((c) => c.active));
export const currencies = () => CUR;
export const marketRules = (country) => RULES[String(country || '').toUpperCase()] || null;
/**
 * extra multiplier from the market rules of the visitor's country:
 * a brand rule wins; otherwise the closest category (the product's own, then its parents) that has a rule.
 */
export function ruleMult(ctx, brandId, categoryId) {
  const r = RULES[ctx?.country];
  if (!r) return 1;
  if (brandId && r.brand.has(Number(brandId))) return 1 + r.brand.get(Number(brandId)) / 100;
  let c = Number(categoryId) || 0;
  for (let i = 0; c && i < 12; i++) {
    if (r.category.has(c)) return 1 + r.category.get(c) / 100;
    c = CAT_PARENT.get(c) || 0;
  }
  return 1;
}
export const ruleInfo = (ctx, brandId, categoryId) => {
  const r = RULES[ctx?.country];
  if (!r) return null;
  if (brandId && r.brand.has(Number(brandId))) return { kind: 'brand', id: Number(brandId), pct: r.brand.get(Number(brandId)) };
  let c = Number(categoryId) || 0;
  for (let i = 0; c && i < 12; i++) { if (r.category.has(c)) return { kind: 'category', id: c, pct: r.category.get(c) }; c = CAT_PARENT.get(c) || 0; }
  return null;
};
/** states / provinces of a country (only countries that have them) */
export const regions = (country) => REG[String(country || '').toUpperCase()] || [];
/** find a state from what the customer typed or picked: "ON", "Ontario", "ontario " … */
export function regionFor(country, text) {
  const t = String(text || '').trim().toLowerCase();
  if (!t) return null;
  return regions(country).find((r) => r.code.toLowerCase() === t || r.name.toLowerCase() === t) || null;
}
/** the visitor's chosen state (cookie "rg" = "CA:ON") – only if it belongs to their country */
export function visitorRegion(req, country) {
  const m = /^([A-Z]{2}):([A-Z0-9-]{1,10})$/.exec(String(parseCookies(req).rg || ''));
  return m && m[1] === country.code ? regionFor(country.code, m[2]) : null;
}
export const hideEmpty = () => setting('hide_empty_categories', '1') !== '0';
// ---- who may see a product: status + market (EU / UK) + payment-gateway Verification Mode ----
// products.markets = 'EU,UK' | 'EU' | 'UK' | '' (hidden);  products.verify_visible = 1 → shown while Verification Mode is ON
export const MARKETS = ['EU', 'UK'];
export const storeMarket = () => (String(setting('store_market', 'EU')).toUpperCase() === 'UK' ? 'UK' : 'EU');
export const verificationMode = () => setting('verification_mode', '0') === '1';
/** SQL condition for a publicly visible product (alias 'p' → p.status …, '' → status …). Used by every storefront query. */
export const pub = (a = 'p') => { const x = a ? `${a}.` : ''; return `(${x}status = 'active' AND ${x}markets LIKE '%${storeMarket()}%'${verificationMode() ? ` AND ${x}verify_visible = 1` : ''})`; };
/** same rule for a product row already loaded */
export const isPublic = (p) => !!p && p.status === 'active' && String(p.markets ?? 'EU,UK').toUpperCase().includes(storeMarket()) && (!verificationMode() || Number(p.verify_visible) === 1);
/** 'EU+UK' / 'EU' / 'UK' / 'Hidden' (CSV, admin) <-> stored 'EU,UK' / 'EU' / 'UK' / '' */
export const marketsIn = (v) => { const s = String(v ?? '').toUpperCase(); if (/HIDDEN|NONE|^\s*$/.test(s) && !/EU|UK/.test(s)) return ''; return MARKETS.filter((m) => s.includes(m)).join(','); };
export const marketsOut = (v) => { const s = String(v ?? ''); return s === 'EU,UK' ? 'EU+UK' : s || 'Hidden'; };
/** menu links to categories without active products are left out (Settings → General → "Hide categories without products") */
const dropEmpty = (items) => (hideEmpty() ? (items || []).flatMap((it) => {
  const m = /^\/collections\/([^/?#]+)/.exec(it.url || '');
  if (m && m[1] !== 'all' && EMPTY.has(decodeURIComponent(m[1]))) return [];
  return [{ ...it, items: dropEmpty(it.items) }];
}) : items || []);
export const emptyCategory = (handle) => hideEmpty() && EMPTY.has(handle);
export const menu = (h) => { const d = previewDrafts(); return dropEmpty((d && Array.isArray(d[`menu:${h}`]) ? d[`menu:${h}`] : MENUS[h]) || []); };
export const menus = () => MENUS;
export const template = (k) => { const d = previewDrafts(); return (d && Array.isArray(d[`tpl:${k}`]) ? d[`tpl:${k}`] : TPL[k]) || []; };

// ---------- country / currency of the visitor ----------
export function visitorCountry(req) {
  const ck = parseCookies(req).cc;
  const act = countries();
  const ok = (code) => code && act.find((c) => c.code === code.toUpperCase());
  // 1. the customer's choice / the browser's detection (cookie)  2. the host's IP country header (Cloudflare etc.)
  // 3. browser language only when switched on (an "en-GB" browser in India is not a UK visitor)  4. default country
  let c = ok(ck);
  if (!c) c = ok(req.headers['cf-ipcountry'] || req.headers['x-country-code'] || req.headers['x-vercel-ip-country'] || req.headers['cloudfront-viewer-country']);
  if (!c && S.geo_language === '1') {
    const m = /[a-z]{2}-([A-Z]{2})/.exec(req.headers['accept-language'] || '');
    c = ok(m && m[1]);
  }
  return c || ok(S.default_country) || act[0] || { code: 'US', name: 'United States', currency: 'USD', tax_rate: 0, tax_reduced: 0, tax_included: 0, tax_label: 'Tax', shipping_fee: 0, free_over: 0 };
}

export function ctxFor(country, region = null) {
  // zone price change: country % x state % (e.g. +10% Canada, +3% more in Nunavut)
  const adj = (1 + Number(country.price_adjust || 0) / 100) * (1 + Number(region?.price_adjust || 0) / 100);
  const cur = CUR[country.currency] || CUR[S.base_currency] || { code: 'USD', symbol: '$', rate: 1, decimals: 2, rounding: 'none' };
  const base = CUR[S.base_currency] || { rate: 1 };
  return {
    country: country.code, countryName: country.name, currency: cur.code, symbol: cur.symbol, decimals: Number(cur.decimals),
    rounding: cur.rounding || 'none', fx: Number(cur.rate) / Number(base.rate || 1), taxIncluded: !!country.tax_included,
    taxRate: region && region.tax_rate != null ? Number(region.tax_rate) : Number(country.tax_rate),
    taxReduced: region && region.tax_reduced != null ? Number(region.tax_reduced) : region && region.tax_rate != null ? Number(region.tax_rate) : Number(country.tax_reduced),
    taxLabel: country.tax_label, adj: Math.round(adj * 1e6) / 1e6, region: region?.code || '', regionName: region?.name || '',
    hasRegions: regions(country.code).length > 0, minOrder: Number(country.min_order || 0),
    shipping: Number(country.shipping_fee), freeOver: Number(country.free_over), deliveryDays: country.delivery_days || '',
  };
}

export { taxRateOf, showPrice, convert, money } from '../src/shared/price.js';
