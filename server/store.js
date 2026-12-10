// Cached store data (settings, countries, currencies, menus, theme templates) + price maths.
import { db } from './db.js';
import { parseCookies, parseJSON, LRU } from './util.js';
import { DEFAULT_SETTINGS } from './seed.js';
import { applyEnv } from './secrets.js';
import { previewDrafts } from './preview.js';

let S = null, C = null, CUR = null, MENUS = null, TPL = null;
export const cache = new LRU(5000, 15 * 60 * 1000); // catalog query cache
export let version = Date.now();

export async function loadStore() {
  S = { ...DEFAULT_SETTINGS };
  for (const r of await db.all('SELECT k, v FROM settings')) S[r.k] = r.v ?? '';
  applyEnv(S);
  C = await db.all('SELECT * FROM countries ORDER BY sort, name');
  CUR = Object.fromEntries((await db.all('SELECT * FROM currencies')).map((c) => [c.code, c]));
  MENUS = Object.fromEntries((await db.all('SELECT handle, items FROM menus')).map((m) => [m.handle, parseJSON(m.items, [])]));
  TPL = Object.fromEntries((await db.all('SELECT k, data FROM templates')).map((t) => [t.k, parseJSON(t.data, [])]));
}
/** call after any admin change */
export async function invalidate() { cache.clear(); version = Date.now(); await loadStore(); }

// inside an admin preview the draft branding (logo, colours…) and draft templates are shown
const draftSettings = () => { const d = previewDrafts(); return d && d.settings ? d.settings : null; };
export const settings = () => { const d = draftSettings(); return d ? { ...S, ...d } : S; };
export const setting = (k, d = '') => { const x = draftSettings(); return (x && x[k] !== undefined ? x[k] : S[k]) ?? d; };
export const countries = (all = false) => (all ? C : C.filter((c) => c.active));
export const currencies = () => CUR;
export const menu = (h) => { const d = previewDrafts(); return (d && Array.isArray(d[`menu:${h}`]) ? d[`menu:${h}`] : MENUS[h]) || []; };
export const menus = () => MENUS;
export const template = (k) => { const d = previewDrafts(); return (d && Array.isArray(d[`tpl:${k}`]) ? d[`tpl:${k}`] : TPL[k]) || []; };

// ---------- country / currency of the visitor ----------
export function visitorCountry(req) {
  const ck = parseCookies(req).cc;
  const act = countries();
  const ok = (code) => code && act.find((c) => c.code === code.toUpperCase());
  let c = ok(ck);
  if (!c) c = ok(req.headers['cf-ipcountry'] || req.headers['x-country-code'] || req.headers['x-vercel-ip-country']);
  if (!c) {
    const m = /[a-z]{2}-([A-Z]{2})/.exec(req.headers['accept-language'] || '');
    c = ok(m && m[1]);
  }
  return c || ok(S.default_country) || act[0] || { code: 'US', name: 'United States', currency: 'USD', tax_rate: 0, tax_reduced: 0, tax_included: 0, tax_label: 'Tax', shipping_fee: 0, free_over: 0 };
}

export function ctxFor(country) {
  const cur = CUR[country.currency] || CUR[S.base_currency] || { code: 'USD', symbol: '$', rate: 1, decimals: 2, rounding: 'none' };
  const base = CUR[S.base_currency] || { rate: 1 };
  return {
    country: country.code, countryName: country.name, currency: cur.code, symbol: cur.symbol, decimals: Number(cur.decimals),
    rounding: cur.rounding || 'none', fx: Number(cur.rate) / Number(base.rate || 1), taxIncluded: !!country.tax_included,
    taxRate: Number(country.tax_rate), taxReduced: Number(country.tax_reduced), taxLabel: country.tax_label,
    shipping: Number(country.shipping_fee), freeOver: Number(country.free_over), deliveryDays: country.delivery_days || '',
  };
}

export { taxRateOf, showPrice, convert, money } from '../src/shared/price.js';
