// Public JSON API for the Android / iOS apps (and any other client).
//   • Catalog endpoints here under /api/v1/…
//   • Sign-in, cart, checkout, account, chat: the same /api/… endpoints the website uses. Apps send
//       X-Client: app                       → sign-in answers include a token
//       Authorization: Bearer <token>       → signed-in customer
//       X-Cart-Token: <token>               → the cart (sent back in the X-Cart-Token response header)
//       X-Country-Code: US                  → prices in that country's currency + tax
//   • Staff app: POST /api/admin/login (X-Client: app) → token; then every /api/admin/… call with
//       Authorization: Bearer <token> and X-Requested-With: admin
// If APP_API_KEY is set, every /api/v1 call must send  X-App-Key: <key>.
import { db } from './db.js';
import { setting, settings, countries, visitorCountry, visitorRegion, ctxFor, currencies, ruleMult } from './store.js';
import { json, fail, parseJSON } from './util.js';
import { getCustomer } from './auth.js';
import * as cat from './catalog.js';
import { showPrice, money } from '../src/shared/price.js';
import { ORDER_STATUSES, PAYMENT_STATUSES } from '../src/shared/order-status.js';
import { publicShipments } from './tracking.js';
import { payMethods } from './payments.js';

const abs = (u) => (!u ? '' : /^https?:/.test(u) ? u : `${(setting('public_url') || '').replace(/\/$/, '')}${u}`);
const card = (p, ctx, m = ruleMult(ctx, p.bid, p.cid)) => ({ id: p.id, handle: p.handle, title: p.title, image: abs(p.image), brand: p.brand || null, price: showPrice(p.price, ctx, p.tax, m), compare_at: p.compare ? showPrice(p.compare, ctx, p.tax, m) : null, price_text: money(showPrice(p.price, ctx, p.tax, m), ctx), available: p.available, rating: p.rating, rating_count: p.ratingCount, variant_id: p.variantId });
const DOCS = {
  name: 'Desi Store API', version: 1,
  headers: { 'X-Client': 'app (sign-in answers include a token)', Authorization: 'Bearer <token> for signed-in calls', 'X-Cart-Token': 'cart id from the X-Cart-Token response header', 'X-Country-Code': 'two-letter country for currency + tax', 'X-App-Key': 'only if APP_API_KEY is set on the server' },
  catalog: ['GET /api/v1/config', 'GET /api/v1/currencies (base USD, live rates, country→currency; updated every 12 h)', 'GET /api/v1/home', 'GET /api/v1/products?q=&category=&brand=&min=&max=&in_stock=1&sort=best-selling|price-asc|price-desc|newest|relevance&page=&per=', 'GET /api/v1/products/:handle', 'GET /api/v1/categories', 'GET /api/v1/categories/:handle', 'GET /api/v1/brands', 'GET /api/v1/brands/:handle', 'GET /api/v1/suggest?q='],
  account: ['POST /api/auth/email/start {email}', 'POST /api/auth/email/verify {email, code} → {token}', 'POST /api/auth/firebase {idToken} → {token}', 'GET /api/v1/me', 'GET /api/v1/orders', 'GET /api/v1/orders/:number', 'GET /invoice/:order_token.pdf', 'POST /api/account/profile', 'POST /api/account/address', 'POST /api/account/return', 'POST /api/account/review', 'POST /api/account/prefs', 'POST /api/account/logout'],
  cart: ['GET /api/cart', 'POST /api/cart/add {variantId, qty}', 'POST /api/cart/update {variantId, qty}', 'POST /api/cart/code {code}', 'POST /api/cart/ship {id}', 'POST /api/checkout {email, address, note} → {redirect: payment page or order page}'],
  chat: ['GET /api/chat?after=', 'POST /api/chat/send {text}', 'POST /api/chat/human'],
};

export async function handleApiV1(req, res, path, query) {
  try {
    if (path === '' || path === '/') return json(res, DOCS);
    const key = setting('api_app_key');
    if (key && req.headers['x-app-key'] !== key) return json(res, { error: 'Missing or wrong X-App-Key' }, 401);
    if (req.method !== 'GET') return json(res, { error: 'Use the /api/… endpoints for changes (see GET /api/v1)' }, 405);
    const vc = visitorCountry(req);
    const ctx = ctxFor(vc, visitorRegion(req, vc));
    let m;
    if (path === '/config') {
      const s = settings();
      return json(res, { store: { name: s.store_name, tagline: s.store_tagline, logo: abs(s.logo), colors: { primary: s.color_navy, accent: s.color_orange }, email: s.store_email, whatsapp: s.whatsapp }, currency: { code: ctx.currency, symbol: ctx.symbol, decimals: ctx.decimals, rate: ctx.fx, base: 'USD', updated_at: s.fx_last_success || null, tax_included: ctx.taxIncluded }, country: ctx.country,
        countries: countries().map((c) => ({ code: c.code, name: c.name, currency: c.currency })), auth: { email: s.auth_email_otp === '1', phone: s.auth_phone_otp === '1' && !!s.firebase_api_key, google: s.auth_google === '1', firebase: s.firebase_api_key ? { apiKey: s.firebase_api_key, authDomain: s.firebase_auth_domain, projectId: s.firebase_project_id, appId: s.firebase_app_id } : null },
        payments: { stripe: !!s.stripe_secret, manual: s.manual_payment === '1', methods: payMethods(ctx).map(({ id, label, note }) => ({ id, label, note })) }, chat: s.chat_enabled === '1' });
    }
    // same rates the website uses (updated every 12 h on the server). Prices from the other endpoints are already converted.
    if (path === '/currencies') {
      const s = settings();
      return json(res, {
        base: 'USD', updated_at: s.fx_last_success || null, source: s.fx_source || null, detected: { country: ctx.country, currency: ctx.currency },
        currencies: Object.values(currencies()).filter((c) => c.active).map((c) => ({ code: c.code, symbol: c.symbol, rate: Number(c.rate), decimals: Number(c.decimals), rounding: c.rounding })),
        countries: countries().map((c) => ({ code: c.code, name: c.name, currency: c.currency })),
      });
    }
    if (path === '/home') {
      const best = await cat.productCards("p.status = 'active'", [], 'p.sold DESC, p.id DESC', 12);
      const fresh = await cat.productCards("p.status = 'active'", [], 'p.created_at DESC, p.id DESC', 12);
      return json(res, { categories: (await cat.categoryChildren(null)).map((c) => ({ id: c.id, title: c.title, handle: c.handle, image: abs(c.image) })), brands: (await cat.brandsWithLogo(24)).map((b) => ({ name: b.name, handle: b.handle, logo: abs(b.logo) })), bestsellers: best.map((p) => card(p, ctx)), new_arrivals: fresh.map((p) => card(p, ctx)) });
    }
    if (path === '/products') {
      const scope = {};
      if (query.category) { const c = await cat.categoryByHandle(query.category); if (!c) fail(404, 'Category not found'); scope.categoryId = c.id; }
      if (query.brand) { const b = await cat.brandByHandle(query.brand); if (!b) fail(404, 'Brand not found'); scope.brandId = b.id; }
      if (query.q) scope.q = String(query.q).slice(0, 100);
      const toBase = (v) => (v == null || v === '' ? null : Number(v) / ctx.fx);
      const r = await cat.listProducts(scope, { page: query.page, per: Math.min(60, Number(query.per) || 24), sort: query.sort, min: toBase(query.min), max: toBase(query.max), inStock: query.in_stock === '1', brands: query.brands ? String(query.brands).split(',') : [] });
      return json(res, { total: r.total, page: r.page, pages: r.pages, items: r.items.map((p) => card(p, ctx)), facets: { brands: r.facets.brands, in_stock: r.facets.inStock } });
    }
    if ((m = path.match(/^\/products\/([^/]+)$/))) {
      const p = await cat.productByHandle(decodeURIComponent(m[1]));
      if (!p) fail(404, 'Product not found');
      return json(res, { id: p.id, handle: p.handle, title: p.title, description_html: p.body_html, brand: p.brand ? { name: p.brand.name, handle: p.brand.handle, logo: abs(p.brand.logo) } : null,
        category: p.trail.map((t) => ({ title: t.title, handle: t.handle })), images: p.images.map((i) => ({ url: abs(i.url), alt: i.alt })), options: p.optionNames, info: p.info, rating: p.rating ? Number(p.rating) : null, rating_count: p.rating_count,
        variants: p.variants.map((v) => ({ id: v.id, title: v.title, options: [v.option1, v.option2, v.option3].filter(Boolean), sku: v.sku, price: showPrice(v.price, ctx, p.tax_class, ruleMult(ctx, p.brand_id || p.brand?.id, p.category_id)), compare_at: v.compare_at ? showPrice(v.compare_at, ctx, p.tax_class, ruleMult(ctx, p.brand_id || p.brand?.id, p.category_id)) : null, available: v.available, image: abs(v.image) })),
        currency: ctx.currency, url: abs(`/products/${p.handle}`), seo: { title: p.seo_title || p.title, description: p.seo_description || '' } });
    }
    if (path === '/categories') return json(res, { items: (await db.all(`SELECT id, parent_id, title, handle, image, level, product_count FROM categories${setting('hide_empty_categories', '1') !== '0' ? ' WHERE product_count > 0' : ''} ORDER BY level, sort, title`)).map((c) => ({ ...c, image: abs(c.image) })) });
    if ((m = path.match(/^\/categories\/([^/]+)$/))) { const c = await cat.categoryByHandle(decodeURIComponent(m[1])); if (!c) fail(404, 'Category not found'); return json(res, { ...c, image: abs(c.image), banner: abs(c.banner), children: await cat.categoryChildren(c.id) }); }
    if (path === '/brands') return json(res, { items: (await cat.allBrands()).map((b) => ({ ...b, logo: abs(b.logo) })) });
    if ((m = path.match(/^\/brands\/([^/]+)$/))) { const b = await cat.brandByHandle(decodeURIComponent(m[1])); if (!b) fail(404, 'Brand not found'); return json(res, { id: b.id, name: b.name, handle: b.handle, tagline: b.tagline, description: b.description, logo: abs(b.logo), banner: abs(b.banner), product_count: b.product_count }); }
    if (path === '/suggest') { const r = await cat.suggest(query.q); return json(res, { ...r, products: r.products.map((p) => ({ title: p.title, handle: p.handle, image: abs(p.image) })) }); }
    // ---- signed-in customer ----
    const user = await getCustomer(req);
    if (['/me', '/orders'].includes(path) || path.startsWith('/orders/')) {
      if (!user) return json(res, { error: 'Sign in first (Authorization: Bearer <token>)' }, 401);
      if (path === '/me') return json(res, { id: user.id, email: /@phone\.local$/.test(user.email) ? '' : user.email, phone: user.phone, first_name: user.first_name, last_name: user.last_name, addresses: parseJSON(user.addresses, []), orders_count: user.orders_count });
      if (path === '/orders') return json(res, { items: (await db.all('SELECT number, token, status, payment_status, total, currency, created_at FROM orders WHERE customer_id = ? ORDER BY id DESC LIMIT 100', [user.id])).map((o) => ({ ...o, total: Number(o.total), status_label: ORDER_STATUSES[o.status], payment_label: PAYMENT_STATUSES[o.payment_status], invoice_pdf: abs(`/invoice/${o.token}.pdf`) })) });
      m = path.match(/^\/orders\/([A-Za-z0-9]+)$/);
      const o = m && await db.get('SELECT * FROM orders WHERE number = ? AND customer_id = ?', [m[1].toUpperCase(), user.id]);
      if (!o) fail(404, 'Order not found');
      const { returnWindow, orderReturns, returnReasons } = await import('./customer-account.js');
      const rw = await returnWindow(o);
      return json(res, { number: o.number, status: o.status, can_return: rw.ok, return_reasons: returnReasons(), return_until: rw.until || '', return_note: rw.ok ? '' : rw.why, returns: (await orderReturns(o.id)).map((r) => ({ id: r.id, status: r.status, label: r.statusLabel, reason: r.reason, reply: r.reply || '', items: r.items, created_at: r.created_at })), status_label: ORDER_STATUSES[o.status], payment_status: o.payment_status, invoice_number: o.invoice_number, created_at: o.created_at, currency: o.currency, subtotal: Number(o.subtotal), discount: Number(o.discount), shipping: Number(o.shipping), tax: Number(o.tax), total: Number(o.total), shipping_method: o.shipping_method,
        address: parseJSON(o.shipping_address, {}), token: o.token, items: (await db.all('SELECT i.id, i.product_id, i.variant_id, i.title, i.variant_title, i.sku, i.qty, i.price, i.total, i.image, p.handle FROM order_items i LEFT JOIN products p ON p.id = i.product_id WHERE i.order_id = ?', [o.id])).map((i) => ({ ...i, price: Number(i.price), total: Number(i.total), image: abs(i.image) })), shipments: await publicShipments(o), invoice_pdf: abs(`/invoice/${o.token}.pdf`), page: abs(`/orders/${o.token}`) });
    }
    return json(res, { error: 'Not found – see GET /api/v1' }, 404);
  } catch (e) {
    if (!e.status) console.error(e);
    if (!res.writableEnded) json(res, { error: e.status ? e.message : 'Something went wrong' }, e.status || 500);
  }
}
