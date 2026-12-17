// Admin → Markets & Pricing: one place for every country the store sells to –
// currency, markup %, states, category / brand rules, tax, delivery, payment methods – and a
// price preview that runs the real cart maths (the same code the storefront and checkout use).
import { db, now } from './db.js';
import { setting, countries, ctxFor, regions, regionFor, invalidate, ruleInfo, ruleMult, showPrice, money } from './store.js';
import { totals, clearMethods } from './cart.js';
import { payMethods, KLARNA_COUNTRIES } from './payments.js';
import { fail } from './util.js';

const SALE = "('confirmed','processing','packed','shipped','in_transit','out_for_delivery','delivered')";
const PAY = [
  ['stripe', 'Card (Stripe)', 'pay_stripe_countries', () => !!setting('stripe_secret')],
  ['klarna', 'Klarna (Stripe)', 'pay_klarna_countries', () => !!setting('stripe_secret') && setting('pay_klarna') === '1'],
  ['paypal', 'PayPal', 'pay_paypal_countries', () => !!(setting('paypal_client_id') && setting('paypal_secret'))],
  ['cashfree', 'Cashfree (UPI / cards, India)', 'pay_cashfree_countries', () => !!(setting('cashfree_app_id') && setting('cashfree_secret'))],
  ['manual', 'Bank transfer', 'pay_manual_countries', () => setting('manual_payment') === '1'],
];
const list = (v) => String(v || '').toUpperCase().split(/[\s,;]+/).filter(Boolean);
const daysAgo = (d) => new Date(Date.now() - d * 864e5).toISOString().slice(0, 19).replace('T', ' ');

/** which payment methods a country may use (the setting's list; empty = every country) */
function payFor(code) {
  return PAY.map(([id, name, key, ready]) => {
    const raw = setting(key, id === 'klarna' ? KLARNA_COUNTRIES : '');
    const l = list(raw);
    return { id, name, ready: ready(), on: !l.length || l.includes(code) };
  });
}

export async function marketsData() {
  const all = await db.all('SELECT * FROM countries ORDER BY active DESC, sort, name');
  const since = daysAgo(30), before = daysAgo(60);
  const sales = await db.all(`SELECT country, COUNT(*) AS n, COALESCE(SUM(total_base),0) AS s FROM orders WHERE status IN ${SALE} AND created_at >= ? GROUP BY country`, [since]);
  const prev = await db.all(`SELECT COUNT(*) AS n, COALESCE(SUM(total_base),0) AS s FROM orders WHERE status IN ${SALE} AND created_at >= ? AND created_at < ?`, [before, since]);
  const regCount = await db.all('SELECT country, COUNT(*) AS n FROM regions GROUP BY country');
  const rules = await db.all(`SELECT r.id, r.country, r.kind, r.target_id, r.pct, r.active, COALESCE(c.title, b.name) AS name
    FROM market_rules r LEFT JOIN categories c ON r.kind = 'category' AND c.id = r.target_id LEFT JOIN brands b ON r.kind = 'brand' AND b.id = r.target_id ORDER BY r.country, r.kind, name`);
  const byC = new Map(sales.map((x) => [x.country, x]));
  const rc = new Map(regCount.map((x) => [x.country, Number(x.n)]));
  const active = all.filter((c) => c.active);
  const totalSales = sales.reduce((t, x) => t + Number(x.s), 0), totalOrders = sales.reduce((t, x) => t + Number(x.n), 0);
  const avgDays = (() => { const d = active.map((c) => String(c.delivery_days || '').match(/\d+/g)?.map(Number)).filter(Boolean); return d.length ? Math.round(d.reduce((t, x) => t + (x[0] + (x[1] || x[0])) / 2, 0) / d.length) : null; })();
  return {
    base: setting('base_currency', 'USD'),
    kpi: {
      markets: active.length, products: Number(await db.val("SELECT COUNT(*) FROM products WHERE status = 'active'")),
      orders: totalOrders, sales: totalSales, prevOrders: Number(prev[0]?.n || 0), prevSales: Number(prev[0]?.s || 0),
      avgMarkup: active.length ? active.reduce((t, c) => t + Number(c.price_adjust || 0), 0) / active.length : 0, avgDays,
    },
    countries: all.map((c) => ({ ...c, regions: rc.get(c.code) || 0, orders: Number(byC.get(c.code)?.n || 0), sales: Number(byC.get(c.code)?.s || 0), pay: payFor(c.code), rules: rules.filter((r) => r.country === c.code).length })),
    currencies: await db.all('SELECT * FROM currencies ORDER BY code'),
    rules,
    categories: await db.all('SELECT id, parent_id, title, level FROM categories ORDER BY level, sort, title'),
    brands: await db.all('SELECT id, name FROM brands ORDER BY name'),
    methods: await db.all('SELECT * FROM shipping_methods ORDER BY sort, id'),
    primary: setting('default_country', 'US'),
    detect: { mode: setting('geo_detect', 'auto'), language: setting('geo_language') === '1', locate: setting('geo_locate_button', '1') === '1', google: setting('geo_google', '1') === '1', places: !!setting('google_places_key') },
  };
}

const num = (v, lo, hi, d = 0) => { const n = Number(v); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : d; };

export async function saveCountry(c) {
  const code = String(c.code || '').toUpperCase();
  if (!/^[A-Z]{2}$/.test(code)) fail(400, 'Country code must be 2 letters (e.g. CA).');
  if (!String(c.name || '').trim()) fail(400, 'Country name is required.');
  const cur = String(c.currency || 'USD').toUpperCase();
  if (!/^[A-Z]{3}$/.test(cur)) fail(400, 'Currency must be 3 letters (e.g. CAD).');
  if (!(await db.get('SELECT code FROM currencies WHERE code = ?', [cur]))) fail(400, `Add the currency ${cur} first (Currency tab).`);
  await db.upsert('countries', {
    code, name: String(c.name).trim().slice(0, 80), currency: cur,
    tax_rate: num(c.tax_rate, 0, 50), tax_reduced: num(c.tax_reduced, 0, 50), tax_included: c.tax_included ? 1 : 0, tax_label: String(c.tax_label || 'Tax').slice(0, 30),
    price_adjust: num(c.price_adjust, -90, 500), min_order: num(c.min_order, 0, 1e6), shipping_fee: num(c.shipping_fee, 0, 1e5), free_over: num(c.free_over, 0, 1e6),
    delivery_days: String(c.delivery_days || '').slice(0, 30), active: c.active ? 1 : 0, sort: Number(c.sort) || 0,
    redirect: c.redirect === false || c.redirect === 0 ? 0 : 1, label: String(c.label || '').slice(0, 80) || null,
  }, ['code']);
  await invalidate();
  return { ok: true };
}

export async function saveRules(country, rules) {
  country = String(country || '').toUpperCase();
  if (!/^[A-Z]{2}$/.test(country)) fail(400, 'Choose a country.');
  const clean = [];
  for (const r of rules || []) {
    if (!['category', 'brand'].includes(r.kind) || !Number(r.target_id)) continue;
    const pct = Number(r.pct);
    if (!Number.isFinite(pct) || pct < -90 || pct > 500) fail(400, 'A markup must be between -90 % and 500 %.');
    clean.push({ kind: r.kind, target_id: Number(r.target_id), pct, active: r.active === false ? 0 : 1 });
  }
  const seen = new Set();
  for (const r of clean) { const k = `${r.kind}:${r.target_id}`; if (seen.has(k)) fail(400, 'The same category or brand is listed twice.'); seen.add(k); }
  await db.tx(async (tx) => {
    await tx.run('DELETE FROM market_rules WHERE country = ?', [country]);
    for (const r of clean) await db.insert('market_rules', { country, ...r, created_at: now() }, tx);
  });
  await invalidate();
  return { ok: true, count: clean.length };
}

/** switch one payment method on/off for one country (keeps the "empty = all countries" meaning) */
export async function savePayment(country, id, on) {
  country = String(country || '').toUpperCase();
  const m = PAY.find((p) => p[0] === id);
  if (!m || !/^[A-Z]{2}$/.test(country)) fail(400, 'Unknown payment method.');
  const activeCodes = countries().map((c) => c.code);
  let l = list(setting(m[2], id === 'klarna' ? KLARNA_COUNTRIES : ''));
  if (!l.length) l = [...activeCodes];
  l = on ? [...new Set([...l, country])] : l.filter((c) => c !== country);
  const allOn = activeCodes.every((c) => l.includes(c)) && id !== 'klarna';
  await db.upsert('settings', { k: m[2], v: allOn ? '' : l.join(', ') }, ['k']);
  if (on && id === 'paypal' && setting('pay_paypal') === '0') await db.upsert('settings', { k: 'pay_paypal', v: '1' }, ['k']);
  if (on && id === 'cashfree' && setting('pay_cashfree') === '0') await db.upsert('settings', { k: 'pay_cashfree', v: '1' }, ['k']);
  if (on && id === 'stripe' && setting('pay_stripe') === '0') await db.upsert('settings', { k: 'pay_stripe', v: '1' }, ['k']);
  await invalidate();
  return { ok: true };
}

/** a delivery method that only this country uses, or the country part of a shared one */
export async function saveMethod(b) {
  const id = Number(b.id) || 0;
  if (b.action === 'delete') { await db.run('DELETE FROM shipping_methods WHERE id = ?', [id]); clearMethods(); return { ok: true }; }
  if (!String(b.name || '').trim()) fail(400, 'Name is required.');
  const d = {
    name: String(b.name).trim().slice(0, 120), description: String(b.description || '').slice(0, 255),
    countries: String(b.countries || '*').toUpperCase().replace(/[^A-Z*,\s]/g, '').slice(0, 2000) || '*',
    price: num(b.price, 0, 1e5), per_kg: num(b.per_kg, 0, 1e4), free_over: num(b.free_over, 0, 1e6), min_days: num(b.min_days, 0, 120), max_days: num(b.max_days, 0, 120),
    active: b.active === false || b.active === 0 ? 0 : 1, sort: Number(b.sort) || 0,
  };
  if (id) await db.update('shipping_methods', d, 'id = ?', [id]); else await db.insert('shipping_methods', d);
  clearMethods();
  return { ok: true };
}

/** Preview & Test: the real price + cart for one product in one country / state */
export async function preview(b) {
  const code = String(b.country || '').toUpperCase();
  const c = (await db.get('SELECT * FROM countries WHERE code = ?', [code])) || fail(404, 'Country not found.');
  const r = b.region ? regionFor(code, b.region) : null;
  const ctx = ctxFor(c, r);
  const v = await db.get(`SELECT v.id, v.price, v.compare_at, v.sku, v.title AS vtitle, v.weight_g, p.id AS pid, p.title, p.image, p.tax_class, p.brand_id, p.category_id, p.variant_count
    FROM variants v JOIN products p ON p.id = v.product_id WHERE ${b.variant ? 'v.id = ?' : 'p.id = ?'} ORDER BY v.sort, v.id LIMIT 1`, [Number(b.variant || b.product) || 0]);
  if (!v) fail(404, 'Choose a product.');
  const qty = Math.max(1, Math.min(99, Number(b.qty) || 1));
  const rule = ruleInfo(ctx, v.brand_id, v.category_id);
  const m = ruleMult(ctx, v.brand_id, v.category_id);
  const base = Number(v.price);
  const steps = [
    { label: `Base price (${setting('base_currency', 'USD')})`, raw: base },
    { label: `Country markup ${c.name}`, pct: Number(c.price_adjust || 0) },
    ...(r ? [{ label: `State markup ${r.name}`, pct: Number(r.price_adjust || 0) }] : []),
    ...(rule ? [{ label: `${rule.kind === 'brand' ? 'Brand' : 'Category'} rule`, pct: rule.pct, name: rule.kind === 'brand' ? (await db.val('SELECT name FROM brands WHERE id = ?', [rule.id])) : (await db.val('SELECT title FROM categories WHERE id = ?', [rule.id])) }] : []),
  ];
  const marked = Math.round(base * (ctx.adj || 1) * m * 1e4) / 1e4;
  const t = await totals({ items: [{ v: v.id, q: qty }], code: '' }, ctx, { method: b.method });
  return {
    product: { title: v.title + (v.variant_count > 1 && v.vtitle ? ` – ${v.vtitle}` : ''), sku: v.sku, image: v.image, weight_g: v.weight_g },
    country: c.name, region: r?.name || '', currency: ctx.currency, fx: ctx.fx, steps, markedBase: marked,
    unit: showPrice(base, ctx, v.tax_class, m), unitText: money(showPrice(base, ctx, v.tax_class, m), ctx),
    taxRate: r && r.tax_rate != null ? Number(r.tax_rate) : Number(c.tax_rate), taxIncluded: !!c.tax_included, taxLabel: c.tax_label,
    cart: { subtotal: t.subtotal, shipping: t.shipping, tax: t.tax, total: t.total, methods: t.methods, method: t.method, errors: t.errors, freeLeft: t.freeLeft, minLeft: t.minLeft },
    fmt: { subtotal: money(t.subtotal, ctx), shipping: t.shipping ? money(t.shipping, ctx) : 'Free', tax: money(t.tax, ctx), total: money(t.total, ctx) },
    payments: payMethods(ctx).map((p) => p.label),
    regions: regions(code).map((x) => ({ code: x.code, name: x.name })),
  };
}

export async function productSearch(q) {
  const s = `%${String(q || '').trim()}%`;
  return db.all(`SELECT p.id, p.title, p.image, MIN(v.price) AS price, MIN(v.sku) AS sku FROM products p JOIN variants v ON v.product_id = p.id
    WHERE p.status = 'active' AND (p.title LIKE ? OR v.sku LIKE ?) GROUP BY p.id, p.title, p.image ORDER BY p.sold DESC, p.id DESC LIMIT 12`, [s, s]);
}

/** Import / Export: every market setting in one JSON file */
export async function exportMarkets() {
  return {
    version: 1, exported_at: new Date().toISOString(), base_currency: setting('base_currency', 'USD'),
    countries: await db.all('SELECT * FROM countries ORDER BY code'),
    regions: await db.all('SELECT * FROM regions ORDER BY country, code'),
    currencies: await db.all('SELECT * FROM currencies ORDER BY code'),
    rules: await db.all('SELECT country, kind, target_id, pct, active FROM market_rules ORDER BY country'),
    shipping_methods: await db.all('SELECT * FROM shipping_methods ORDER BY sort, id'),
    payments: Object.fromEntries(PAY.map(([id, , key]) => [key, setting(key)])),
  };
}
export async function importMarkets(d) {
  if (!d || d.version !== 1 || !Array.isArray(d.countries)) fail(400, 'This is not a Markets export file.');
  let n = 0;
  for (const c of d.currencies || []) if (/^[A-Z]{3}$/.test(c.code)) { await db.upsert('currencies', { code: c.code, symbol: String(c.symbol || c.code).slice(0, 8), rate: c.code === 'USD' ? 1 : Number((await db.get('SELECT rate FROM currencies WHERE code = ?', [c.code]))?.rate) || Number(c.rate) || 1, decimals: Number(c.decimals) || 0, rounding: ['none', '0.99', 'whole'].includes(c.rounding) ? c.rounding : 'none', active: c.active ? 1 : 0 }, ['code']); }
  for (const c of d.countries) { try { await saveCountry({ ...c, active: !!Number(c.active), redirect: c.redirect !== 0 }); n++; } catch { /* a row with a missing currency is skipped */ } }
  for (const r of d.regions || []) if (/^[A-Z]{2}$/.test(r.country) && r.code) await db.upsert('regions', { country: r.country, code: String(r.code).slice(0, 10), name: String(r.name || r.code).slice(0, 80), tax_rate: r.tax_rate ?? null, tax_reduced: r.tax_reduced ?? null, price_adjust: num(r.price_adjust, -90, 500), active: r.active ? 1 : 0 }, ['country', 'code']);
  const byC = {};
  for (const r of d.rules || []) (byC[r.country] ||= []).push(r);
  for (const [cc, rs] of Object.entries(byC)) await saveRules(cc, rs).catch(() => {});
  for (const [k, v] of Object.entries(d.payments || {})) if (/^pay_[a-z]+_countries$/.test(k)) await db.upsert('settings', { k, v: String(v ?? '') }, ['k']);
  await invalidate();
  return { ok: true, countries: n };
}
