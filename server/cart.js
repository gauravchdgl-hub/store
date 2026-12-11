// Cart kept in the database (works across devices for signed-in customers) + totals in the visitor's currency.
import { db, now } from './db.js';
import { parseCookies, setCookie, randomId, parseJSON, sign, unsign } from './util.js';
import { showPrice, convert, taxRateOf, money } from './store.js';
import { variantAvailable } from './catalog.js';

export async function getCart(req, res, create = false) {
  let id = unsign(parseCookies(req).cart) || unsign(String(req.headers['x-cart-token'] || ''));
  let row = id ? await db.get('SELECT * FROM carts WHERE id = ?', [id]) : null;
  if (!row && create) {
    id = randomId(24);
    await db.insert('carts', { id, items: '[]', updated_at: now() });
    setCookie(res, 'cart', sign(id), { days: 60 });
    if (!res.headersSent) res.setHeader('X-Cart-Token', sign(id)); // apps keep this and send it back as X-Cart-Token
    row = { id, items: '[]', discount_code: null, ship_method: null };
  }
  return row ? { id: row.id, items: parseJSON(row.items, []), code: row.discount_code || '', ship: row.ship_method || null, customerId: row.customer_id } : { id: null, items: [], code: '', ship: null };
}
export async function saveCart(cart) {
  await db.update('carts', { items: JSON.stringify(cart.items), discount_code: cart.code || null, ship_method: cart.ship || null, updated_at: now() }, 'id = ?', [cart.id]);
}
export function setLine(cart, variantId, qty, add = false) {
  const i = cart.items.findIndex((x) => x.v === variantId);
  const q = Math.max(0, Math.min(999, add && i > -1 ? cart.items[i].q + qty : qty));
  if (i > -1) { if (q) cart.items[i].q = q; else cart.items.splice(i, 1); } else if (q) cart.items.push({ v: variantId, q });
}

export async function discountFor(code) {
  if (!code) return null;
  const d = await db.get('SELECT * FROM discounts WHERE code = ? AND active = 1', [code.toUpperCase()]);
  if (!d) return null;
  const t = now();
  if ((d.starts_at && d.starts_at > t) || (d.ends_at && d.ends_at < t) || (d.usage_limit && d.used >= d.usage_limit)) return null;
  return d;
}

/**
 * Everything needed to show the cart / checkout. All amounts are in the visitor's currency.
 * opts.email → checks "first order only" codes.
 */
export async function totals(cart, ctxIn, opts = {}) {
  let ctx = ctxIn;
  const ids = cart.items.map((x) => x.v);
  const rows = ids.length ? await db.all(`SELECT v.*, p.title AS ptitle, p.handle, p.image AS pimage, p.tax_class, p.status, p.variant_count FROM variants v JOIN products p ON p.id = v.product_id WHERE v.id IN (${ids.map(() => '?').join(',')})`, ids) : [];
  const by = new Map(rows.map((r) => [r.id, r]));
  const lines = [], errors = [];
  let subtotal = 0, subtotalBase = 0, taxIn = 0;
  for (const it of cart.items) {
    const v = by.get(it.v);
    if (!v || v.status !== 'active') { errors.push('An item in your cart is no longer available and was removed.'); continue; }
    let q = it.q;
    if (v.track && !v.continue_selling && v.stock < q) {
      if (v.stock <= 0) { errors.push(`${v.ptitle} is sold out.`); continue; }
      q = v.stock; errors.push(`Only ${v.stock} × ${v.ptitle} left – quantity changed.`);
    }
    const unit = showPrice(v.price, ctx, v.tax_class);
    const rate = taxRateOf(ctx, v.tax_class);
    const total = Math.round(unit * q * 100) / 100;
    subtotal += total; subtotalBase += Number(v.price) * (ctx.adj || 1) * q;
    lines.push({ variantId: v.id, productId: v.product_id, handle: v.handle, title: v.ptitle, variant: v.variant_count > 1 ? v.title : '', sku: v.sku, image: v.image || v.pimage, qty: q, unit, compare: v.compare_at ? showPrice(v.compare_at, ctx, v.tax_class) : null, total, rate, available: variantAvailable(v), stock: v.track && !v.continue_selling ? v.stock : null });
  }
  // discount
  let discount = 0, freeShip = false, codeMsg = '';
  const d = await discountFor(cart.code);
  if (cart.code && !d) codeMsg = 'This code is not valid.';
  if (d) {
    if (d.min_subtotal && subtotalBase < Number(d.min_subtotal)) codeMsg = `Spend ${money(convert(d.min_subtotal, ctx), ctx)} or more to use this code.`;
    else if (d.first_order_only && opts.email && Number(await db.val("SELECT COUNT(*) FROM orders WHERE email = ? AND payment_status IN ('paid','partially_refunded')", [opts.email.toLowerCase()])) > 0) codeMsg = 'This code is for your first order only.';
    else if (d.type === 'percent') discount = Math.round(subtotal * Number(d.value)) / 100;
    else if (d.type === 'fixed') discount = Math.min(subtotal, convert(d.value, ctx));
    else if (d.type === 'free_shipping') freeShip = true;
  }
  let freeOver = ctx.freeOver > 0 ? convert(ctx.freeOver, ctx) : 0;
  let shippingFree = freeShip || (ctx.freeOver > 0 && subtotalBase >= ctx.freeOver);
  let shipping = !lines.length || shippingFree ? 0 : convert(ctx.shipping, ctx);
  // shipping methods (Admin → Settings → Shipping). Without any, the country's flat fee above is used.
  const weightKg = lines.reduce((s, l) => s + (Number(by.get(l.variantId)?.weight_g) || 0) * l.qty, 0) / 1000;
  const ms = await methodsFor(ctx.country);
  let methods = [], method = null;
  if (ms.length && lines.length) {
    methods = ms.map((m) => {
      const free = freeShip || (Number(m.free_over) > 0 && subtotalBase >= Number(m.free_over));
      const base = Number(m.price) + Number(m.per_kg) * Math.ceil(weightKg * 2) / 2;
      return { id: m.id, name: m.name, description: m.description || '', days: m.max_days ? `${m.min_days || m.max_days}–${m.max_days} days` : '', price: free ? 0 : convert(base, ctx), freeOver: Number(m.free_over) > 0 ? convert(m.free_over, ctx) : 0, freeOverBase: Number(m.free_over) };
    });
    const want = Number(opts.method || cart.ship) || 0;
    method = methods.find((m) => m.id === want) || [...methods].sort((a, b) => a.price - b.price)[0];
    shipping = method.price; shippingFree = shipping === 0;
    freeOver = method.freeOver; ctx = { ...ctx, freeOver: method.freeOverBase };
  }
  // tax: either inside the prices (VAT/GST countries) or added on top
  const factor = subtotal > 0 ? (subtotal - discount) / subtotal : 0;
  for (const l of lines) {
    const net = l.total * factor;
    taxIn += ctx.taxIncluded ? net - net / (1 + l.rate / 100) : net * (l.rate / 100);
  }
  if (shipping) taxIn += ctx.taxIncluded ? shipping - shipping / (1 + ctx.taxRate / 100) : shipping * (ctx.taxRate / 100);
  const tax = Math.round(taxIn * 100) / 100;
  const total = Math.round((subtotal - discount + shipping + (ctx.taxIncluded ? 0 : tax)) * 100) / 100;
  // minimum order for this country (in base currency; compared with the products after discount)
  const minOrder = ctxIn.minOrder > 0 ? convert(ctxIn.minOrder, ctxIn) : 0;
  const minLeft = minOrder > 0 && lines.length ? Math.max(0, round(minOrder - (subtotal - discount))) : 0;
  if (minLeft > 0) errors.push(`The minimum order for ${ctxIn.countryName} is ${money(minOrder, ctxIn)} – add ${money(minLeft, ctxIn)} more.`);
  return {
    lines, errors, count: lines.reduce((s, l) => s + l.qty, 0), subtotal: round(subtotal), subtotalBase: round(subtotalBase), discount: round(discount),
    code: d && !codeMsg ? d.code : '', codeInput: cart.code, codeMsg, shipping, freeOver, freeLeft: ctx.freeOver > 0 && !shippingFree ? Math.max(0, round(freeOver - subtotal)) : 0,
    tax, taxIncluded: ctx.taxIncluded, taxLabel: ctx.taxLabel, minOrder, minLeft, region: ctxIn.regionName || '', total, currency: ctx.currency, methods, method: method ? method.id : null, methodName: method ? method.name : '', weightKg: round(weightKg),
  };
}
const round = (x) => Math.round(x * 100) / 100;
let MCACHE = { at: 0, rows: [] };
export const clearMethods = () => { MCACHE.at = 0; };
async function methodsFor(country) {
  if (Date.now() - MCACHE.at > 60000) MCACHE = { at: Date.now(), rows: await db.all('SELECT * FROM shipping_methods WHERE active = 1 ORDER BY sort, price') };
  return MCACHE.rows.filter((m) => { const c = String(m.countries || '*').toUpperCase().split(/[\s,]+/).filter(Boolean); return !c.length || c.includes('*') || c.includes(country); });
}
