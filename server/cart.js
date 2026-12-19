// Cart kept in the database (works across devices for signed-in customers) + totals in the visitor's currency.
import { db, now } from './db.js';
import { parseCookies, setCookie, randomId, parseJSON, sign, unsign } from './util.js';
import { showPrice, convert, taxRateOf, money, ruleMult, isPublic } from './store.js';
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

// orders that count as "used" (everything except unpaid card attempts, failed and cancelled orders)
const COUNTED = "status NOT IN ('pending','failed','cancelled')";
/** how often a code was used – counted from the orders themselves (bank-transfer orders too) */
export const timesUsed = async (code) => Number(await db.val(`SELECT COUNT(*) FROM orders WHERE discount_code = ? AND ${COUNTED}`, [code]));
/** orders of this person: same customer account, e-mail or phone */
async function ordersOf({ email, customerId, phone }, code = null) {
  const who = [], p = [];
  if (customerId) { who.push('customer_id = ?'); p.push(customerId); }
  if (email) { who.push('email = ?'); p.push(String(email).toLowerCase()); }
  const ph = String(phone || '').replace(/[^\d+]/g, '');
  if (ph.length >= 6) { who.push('phone = ?'); p.push(ph); }
  if (!who.length) return 0;
  return Number(await db.val(`SELECT COUNT(*) FROM orders WHERE (${who.join(' OR ')}) AND ${COUNTED}${code ? ' AND discount_code = ?' : ''}`, code ? [...p, code] : p));
}
export async function discountFor(code) {
  if (!code) return null;
  const d = await db.get('SELECT * FROM discounts WHERE code = ? AND active = 1', [code.toUpperCase()]);
  if (!d) return null;
  const t = now();
  // an end date without a time is valid until the end of that day
  const end = d.ends_at ? (String(d.ends_at).length <= 10 ? `${String(d.ends_at).slice(0, 10)} 23:59:59` : String(d.ends_at)) : '';
  if ((d.starts_at && String(d.starts_at) > t) || (end && end < t)) return null;
  if (d.usage_limit && (await timesUsed(d.code)) >= d.usage_limit) return { ...d, usedUp: true };
  return d;
}

/**
 * Everything needed to show the cart / checkout. All amounts are in the visitor's currency.
 * opts.email → checks "first order only" codes.
 */
export async function totals(cart, ctxIn, opts = {}) {
  let ctx = ctxIn;
  const ids = cart.items.map((x) => x.v);
  const rows = ids.length ? await db.all(`SELECT v.*, p.title AS ptitle, p.handle, p.image AS pimage, p.tax_class, p.status, p.markets, p.verify_visible, p.variant_count, p.brand_id, p.category_id, br.name AS bname, br.handle AS bhandle FROM variants v JOIN products p ON p.id = v.product_id LEFT JOIN brands br ON br.id = p.brand_id WHERE v.id IN (${ids.map(() => '?').join(',')})`, ids) : [];
  const by = new Map(rows.map((r) => [r.id, r]));
  const lines = [], errors = [];
  let subtotal = 0, subtotalBase = 0, taxIn = 0;
  for (const it of cart.items) {
    const v = by.get(it.v);
    if (!v || !isPublic(v)) { errors.push('An item in your cart is no longer available and was removed.'); continue; }
    let q = it.q;
    if (v.track && !v.continue_selling && v.stock < q) {
      if (v.stock <= 0) { errors.push(`${v.ptitle} is sold out.`); continue; }
      q = v.stock; errors.push(`Only ${v.stock} × ${v.ptitle} left – quantity changed.`);
    }
    const pm = ruleMult(ctx, v.brand_id, v.category_id);
    const unit = showPrice(v.price, ctx, v.tax_class, pm);
    const rate = taxRateOf(ctx, v.tax_class);
    const total = Math.round(unit * q * 100) / 100;
    subtotal += total; subtotalBase += Number(v.price) * (ctx.adj || 1) * pm * q;
    lines.push({ variantId: v.id, productId: v.product_id, handle: v.handle, title: v.ptitle, brand: v.bname || '', brandHandle: v.bhandle || '', variant: v.variant_count > 1 ? v.title : '', sku: v.sku, image: v.image || v.pimage, qty: q, unit, compare: v.compare_at ? showPrice(v.compare_at, ctx, v.tax_class, pm) : null, total, rate, available: variantAvailable(v), stock: v.track && !v.continue_selling ? v.stock : null });
  }
  // discount
  let discount = 0, freeShip = false, codeMsg = '';
  const d = await discountFor(cart.code);
  if (cart.code && !d) codeMsg = 'This code is not valid or has expired.';
  if (d) {
    // which lines the code is for (all, or only some categories / brands / products)
    const ids = new Set(String(d.target_ids || '').split(',').map((x) => Number(x)).filter(Boolean));
    let inCat = new Set();
    if (d.applies_to === 'categories' && ids.size && lines.length) inCat = new Set((await db.all(`SELECT product_id FROM product_categories WHERE category_id IN (${[...ids].join(',')}) AND product_id IN (${lines.map((l) => Number(l.productId)).join(',')})`)).map((r) => Number(r.product_id)));
    const fits = (l) => { const v = by.get(l.variantId); if (d.applies_to === 'categories') return inCat.has(Number(l.productId)) || ids.has(Number(v?.category_id)); if (d.applies_to === 'brands') return ids.has(Number(v?.brand_id)); if (d.applies_to === 'products') return ids.has(Number(l.productId)); return true; };
    const eligible = lines.filter(fits).reduce((s, l) => s + l.total, 0);
    const countries = String(d.countries || '').toUpperCase().split(',').map((x) => x.trim()).filter(Boolean);
    const who = { email: opts.email, customerId: opts.customerId, phone: opts.phone };
    if (d.usedUp) codeMsg = 'This code has been used up.';
    else if (countries.length && !countries.includes(ctx.country)) codeMsg = `This code is not valid for delivery to ${ctx.countryName}.`;
    else if (d.min_subtotal && subtotalBase < Number(d.min_subtotal)) codeMsg = `Spend ${money(convert(d.min_subtotal, ctx), ctx)} or more to use this code.`;
    else if (d.applies_to && d.applies_to !== 'all' && !eligible) codeMsg = 'This code is not valid for the products in your cart.';
    else if (d.first_order_only && (await ordersOf(who)) > 0) codeMsg = 'This code is for your first order only.';
    else if (d.once_per_customer && (await ordersOf(who, d.code)) > 0) codeMsg = 'You have already used this code.';
    else if (d.type === 'percent') discount = Math.round(eligible * Number(d.value)) / 100;
    else if (d.type === 'fixed') discount = Math.min(eligible, convert(d.value, ctx));
    else if (d.type === 'free_shipping') freeShip = true;
    if (discount > 0 && Number(d.max_discount) > 0) discount = Math.min(discount, convert(d.max_discount, ctx));
    discount = Math.round(discount * 100) / 100;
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
