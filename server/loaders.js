import { publicShipments, trackLabels } from './tracking.js';
import { addressesOf, defaultAddress, customerReturns, returnReasons, returnWindow } from './customer-account.js';
// Loads everything one storefront page needs (used for the first server render and for in-app navigation).
import { db } from './db.js';
import * as cat from './catalog.js';
import { setting, settings, template, menu, emptyCategory, countries, regions, showPrice, money, ruleMult, siteBase, rememberHost } from './store.js';
import { stripHtml, truncate, parseJSON } from './util.js';
import { config } from './config.js';
import { ORDER_STATUSES, verifyStripeOrder } from './orders.js';
import { payMethods, capturePaypal, checkCashfree } from './payments.js';
import { overlay, inPreview } from './preview.js';
import { reviewData, paymentHistory, prefsOf } from './account-extra.js';
import DEFAULTS from '../src/shared/defaults.json' with { type: 'json' };
import { brandColor, brandSettings } from '../src/shared/brand.js';

const PER_PAGE = 24;
let hostFallback = '';
export const setHost = (h) => { hostFallback = h; globalThis.__ydHost = h; rememberHost(h); };
export const siteUrl = () => siteBase() || hostFallback.replace(/\/$/, '');

/** card with prices already in the visitor's currency */
export const out = (c, ctx) => { const m = ruleMult(ctx, c.bid, c.cid); return { ...c, price: showPrice(c.price, ctx, c.tax, m), compare: c.compare && c.compare > c.price ? showPrice(c.compare, ctx, c.tax, m) : null,
  ...(c.opts ? { opts: c.opts.map((o) => ({ ...o, price: showPrice(o.price, ctx, c.tax, m), compare: o.compare && o.compare > o.price ? showPrice(o.compare, ctx, c.tax, m) : null })) } : {}) }; };
const cards = (list, ctx) => list.map((c) => out(c, ctx));

export function withDefaults(sec) {
  const d = DEFAULTS[sec.type] || { s: {}, b: {} };
  return { ...sec, settings: brandSettings({ ...d.s, ...sec.settings }), blocks: (sec.blocks || []).map((b) => ({ ...b, settings: brandSettings({ ...(d.b[b.type] || {}), ...b.settings }) })) };
}

/** extra data some sections need (products, brand logos, category pictures) */
async function sectionData(sec, ctx) {
  const s = sec.settings;
  switch (sec.type) {
    case 'yd-products': {
      const limit = Number(s.limit) || 8;
      let list;
      if (s.collection) { const c = await cat.categoryByHandle(s.collection); list = c ? await cat.productCards('p.id IN (SELECT product_id FROM product_categories WHERE category_id = ?)', [c.id], 'p.sold DESC, p.id DESC', limit) : []; }
      if (!list || !list.length) list = await cat.productCards('1=1', [], 'p.sold DESC, p.id DESC', limit);
      return { products: cards(list, ctx), url: s.collection ? `/collections/${s.collection}` : '/collections/all' };
    }
    case 'yd-categories': case 'yd-collections': {
      const items = [];
      for (const b of sec.blocks) {
        const title = b.settings.title || '';
        const handle = b.settings.collection || guessHandle(title);
        const c = handle ? await cat.categoryByHandle(handle) : null;
        if (c && emptyCategory(c.handle)) { items.push({ hidden: true }); continue; }
        items.push({ url: b.settings.link || (c ? `/collections/${c.handle}` : `/search?q=${encodeURIComponent(title.replace(/\n/g, ' '))}`), image: c?.image || '' });
      }
      return { items };
    }
    case 'yd-brands': {
      if (s.source === 'all') return { logos: await cat.brandsWithLogo(Number(s.limit) || 24), all: s.show_grid ? await cat.allBrands() : null };
      const items = [];
      for (const b of sec.blocks) {
        const handle = (b.settings.name || '').toLowerCase().replace(/'/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        const br = await cat.brandByHandle(handle);
        items.push({ url: b.settings.link || (br ? `/pages/brand/${br.handle}` : `/search?q=${encodeURIComponent(b.settings.name || '')}`), logo: br?.logo || '' });
      }
      return { items, all: s.show_grid ? await cat.allBrands() : null };
    }
    case 'yd-top-deals': {
      const items = [];
      for (const b of sec.blocks) {
        const tiles = [];
        for (let i = 1; i <= 4; i++) {
          const h = b.settings[`tile${i}_product`];
          if (h) { const p = await cat.productByHandle(h); if (p) tiles[i] = { title: p.title, image: p.image, url: `/products/${p.handle}` }; }
        }
        items.push({ tiles });
      }
      return { items };
    }
    case 'yd-offer-deals': {
      const n = Math.max(4, Math.min(24, (Number(s.cols) || 6) * 2));
      let list = await cat.productCards('p.compare_max > p.price_min', [], 'p.sold DESC, p.id DESC', n);
      if (list.length < 4) list = await cat.productCards('1=1', [], 'p.sold DESC, p.id DESC', n);
      return { products: cards(list, ctx), url: '/collections/all' };
    }
    case 'yd-offer-cats': {
      const items = [];
      for (const b of sec.blocks) {
        const handle = b.settings.collection || guessHandle(b.settings.title || '');
        const c = handle ? await cat.categoryByHandle(handle) : null;
        items.push({ url: c ? `/collections/${c.handle}` : `/search?q=${encodeURIComponent(b.settings.title || '')}`, image: '' });
      }
      return { items };
    }
    default: return null;
  }
}
const OLD = { 'grocery-food': 'groceries', grocery: 'groceries', 'beauty-personal-care': 'beauty-and-personal-care', beauty: 'beauty-and-personal-care', 'snacks-namkeen': 'snacks-confectionery', snacks: 'snacks-confectionery', 'tea-coffee': 'beverages', 'spices-masalas': 'spices', baby: 'baby-kids', kids: 'baby-kids', 'baby-care': 'baby-kids', pet: 'pets', 'pet-care': 'pets', ayurveda: 'health-wellness', wellness: 'health-wellness' };
function guessHandle(title) {
  const h = String(title).toLowerCase().replace(/'/g, '').replace(/&/g, ' ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return OLD[h] || OLD[h.replace(/-and-/g, '-')] || h;
}

export async function sections(list, ctx) {
  const outList = [];
  for (const raw of list) {
    if (raw.disabled) continue;
    const sec = withDefaults(raw);
    outList.push({ ...sec, data: await sectionData(sec, ctx) });
  }
  return outList;
}

/** header, footer and things every page shows */
export async function layout(ctx, user, cartCount) {
  const s = settings();
  return {
    store: { name: s.store_name, logo: s.logo, logoWhite: s.logo_white, whatsapp: s.whatsapp, email: s.store_email || s.email_support || '', phone: s.store_phone || s.whatsapp || '', cardBtn: s.card_btn, colors: { navy: brandColor(s.color_navy), orange: brandColor(s.color_orange), cream: brandColor(s.color_cream), text: brandColor(s.color_text) }, cartNote: s.cart_note, freeShipBar: s.free_ship_bar === '1' },
    header: await sections(template('header'), ctx),
    footer: await sections(template('footer'), ctx),
    menu: menu('main-menu'),
    countries: countries().map((c) => ({ code: c.code, name: c.name, currency: c.currency, ...(c.redirect === 0 ? { noAuto: 1 } : {}), ...(c.label ? { label: c.label } : {}) })),
    regions: regions(ctx.country).map((r) => ({ code: r.code, name: r.name })),
    places: setting('google_places_key') ? { key: setting('google_places_key') } : null,
    geo: { detect: setting('geo_detect', 'auto'), locate: setting('geo_locate_button', '1') === '1' && !!setting('google_places_key'), google: setting('geo_google', '1') === '1' && !!setting('google_places_key') },
    fx: setting('fx_attribution') === '1' ? { credit: true } : null,
    ctx, customer: user && !user.admin ? { name: user.first_name || (user.email.endsWith('@phone.local') ? 'there' : user.email.split('@')[0]), first_name: user.first_name || '', last_name: user.last_name || '', email: user.email.endsWith('@phone.local') ? '' : user.email, phone: user.phone || '' } : null, cartCount,
    auth: { email: s.auth_email_otp === '1', phone: s.auth_phone_otp === '1' && !!s.firebase_api_key, google: s.auth_google === '1' && !!s.firebase_api_key, countries: s.login_countries, firebase: s.firebase_api_key ? { apiKey: s.firebase_api_key, authDomain: s.firebase_auth_domain, projectId: s.firebase_project_id, appId: s.firebase_app_id } : null },
    pixel: s.meta_pixel_id || '', ga4: s.ga4_id || '', gtm: s.gtm_id || '',
    chat: s.chat_enabled === '1' ? { greeting: s.chat_greeting || 'Hi! How can we help?' } : null,
  };
}

// ---------- SEO helpers ----------
export const absUrl = (u) => (!u ? '' : /^https?:\/\//.test(u) ? u : u.startsWith('//') ? `https:${u}` : siteUrl() + (u.startsWith('/') ? u : `/${u}`));
function seo({ title, description, path, image, type = 'website', jsonld = [], noindex = false }) {
  const base = siteUrl();
  return { title, description: truncate(stripHtml(description || ''), 158), canonical: base + path, image: absUrl(image || setting('og_image') || ''), type, jsonld, noindex };
}
const crumbsLd = (items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.name, item: siteUrl() + x.url })) });

function filtersFrom(query, ctx) {
  const n = (v) => (v === undefined || v === '' ? null : Number(v));
  const toBase = (v) => (v == null ? null : v / ctx.fx / (ctx.adj || 1) / (ctx.taxIncluded ? 1 + ctx.taxRate / 100 : 1));
  const min = n(query.min), max = n(query.max);
  return { brands: query.brand ? String(query.brand).split(',').filter(Boolean) : [], min: toBase(min), max: max != null ? toBase(max) + 0.01 : null, inStock: query.stock === '1', tag: query.tag || '', sort: query.sort || '', page: query.page || 1, per: PER_PAGE, show: { min, max } };
}
async function listingData(scope, query, ctx) {
  const f = filtersFrom(query, ctx);
  const r = await cat.listProducts(scope, f);
  return { ...r, items: cards(r.items, ctx), maxPrice: Math.ceil(showPrice(r.facets.maxPrice, ctx)), filters: { brand: f.brands, min: f.show.min, max: f.show.max, stock: f.inStock, tag: f.tag, sort: f.sort || '' }, sortOptions: cat.SORT_OPTIONS };
}

// ---------- page loaders ----------
/** the business, for search engines and AI agents (Admin → Settings → General: e-mail, phone, address, social links) */
export function orgSchema(s = settings()) {
  const base = siteUrl();
  const email = s.store_email || s.email_support || '';
  const phone = String(s.store_phone || (s.whatsapp ? `+${String(s.whatsapp).replace(/\D/g, '')}` : '')).trim();
  const sameAs = ['social_facebook', 'social_instagram', 'social_youtube', 'social_pinterest'].map((k) => String(s[k] || '').trim()).filter((u) => /^https?:\/\//.test(u));
  const logo = s.logo ? (/^https?:/.test(s.logo) ? s.logo : base + s.logo) : `${base}/t/app-512.png`;
  return { '@context': 'https://schema.org', '@type': 'Organization', additionalType: 'https://schema.org/OnlineStore', '@id': `${base}/#org`, name: s.store_name, url: `${base}/`, logo, image: logo,
    description: s.seo_description || `${s.store_name} – Indian groceries and daily essentials delivered across Europe.`,
    email: email || undefined, telephone: phone || undefined,
    address: s.store_address ? { '@type': 'PostalAddress', streetAddress: s.store_address } : undefined,
    areaServed: [{ '@type': 'Country', name: 'United Kingdom' }, { '@type': 'Place', name: 'European Union' }, { '@type': 'Country', name: 'Switzerland' }, { '@type': 'Country', name: 'Norway' }], currenciesAccepted: 'EUR, GBP, CHF, SEK, DKK, NOK, PLN, CZK, HUF, RON, USD',
    contactPoint: email || phone ? [{ '@type': 'ContactPoint', contactType: 'customer support', email: email || undefined, telephone: phone || undefined, availableLanguage: ['English', 'Hindi'] }] : undefined,
    sameAs: sameAs.length ? sameAs : undefined };
}
export async function loadPage(path, query, ctx, user) {
  const s = settings();
  let m;
  if (path === '/') {
    return { type: 'home', sections: await sections(template('index'), ctx), seo: seo({ title: s.seo_title || s.store_name, description: s.seo_description, path: '/', jsonld: [
      orgSchema(s),
      { '@context': 'https://schema.org', '@type': 'WebPage', '@id': `${siteUrl()}/#home`, url: `${siteUrl()}/`, name: s.seo_title || s.store_name, description: s.seo_description || undefined, isPartOf: { '@id': `${siteUrl()}/#website` }, about: { '@id': `${siteUrl()}/#org` }, inLanguage: 'en' },
      { '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${siteUrl()}/#website`, name: s.store_name, publisher: { '@id': `${siteUrl()}/#org` }, url: siteUrl() + '/', potentialAction: { '@type': 'SearchAction', target: `${siteUrl()}/search?q={search_term_string}`, 'query-input': 'required name=search_term_string' } },
    ] }) };
  }
  if ((m = path.match(/^\/collections\/?$/))) {
    const top = await cat.categoryChildren(null);
    const tree = [];
    for (const c of top) tree.push({ ...c, children: await cat.categoryChildren(c.id) });
    return { type: 'collections', tree, seo: seo({ title: `All Categories – ${s.store_name}`, description: 'Browse every category.', path }) };
  }
  if ((m = path.match(/^\/collections\/([^/]+)$/))) {
    const handle = decodeURIComponent(m[1]);
    if (handle === 'all') {
      const list = await listingData({}, query, ctx);
      return { type: 'collection', collection: { title: 'All Products', handle: 'all', description: '' }, trail: [], children: [], list, main: withDefaults((template('collection')[0]) || { type: 'yd-main-collection', settings: {} }), seo: seo({ title: `All Products – ${s.store_name}`, description: s.seo_description, path, noindex: !!query.page && query.page > 1 }) };
    }
    const c = overlay('category', await cat.categoryByHandle(handle));
    if (!c || emptyCategory(c.handle)) return notFound(); // hidden: no products in this category
    const [trail, children, list] = await Promise.all([cat.categoryTrail(c), cat.categoryChildren(c.id), listingData({ categoryId: c.id }, query, ctx)]);
    const parentKids = c.parent_id ? await cat.categoryChildren(c.parent_id) : null;
    const top = trail[0] ? await cat.categoryChildren(trail[0].id) : [];
    const topTree = [];
    for (const t of top) topTree.push({ ...t, children: t.id === trail[1]?.id ? await cat.categoryChildren(t.id) : [] });
    const filtered = Object.keys(query).some((k) => ['brand', 'min', 'max', 'stock', 'tag', 'sort'].includes(k));
    return {
      type: 'collection', collection: c, trail, children, siblings: parentKids, branch: topTree, topLevel: await cat.categoryChildren(null), list,
      main: withDefaults(template('collection')[0] || { type: 'yd-main-collection', settings: {} }),
      seo: seo({ title: c.seo_title || `${c.title} – ${s.store_name}`, description: c.seo_description || c.description || `Shop ${c.title} online – ${list.total} products from trusted Indian brands, delivered across the UK & Europe.`, path, image: c.banner || c.image, noindex: filtered,
        jsonld: [crumbsLd([{ name: 'Home', url: '/' }, ...trail.map((t) => ({ name: t.title, url: `/collections/${t.handle}` }))]),
          { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: list.items.slice(0, 24).map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${siteUrl()}/products/${p.handle}` })) }] }),
    };
  }
  if ((m = path.match(/^\/products\/([^/]+)$/))) {
    const p = overlay('product', await cat.productByHandle(decodeURIComponent(m[1]), !!user?.admin));
    if (!p) return notFound();
    const vsel = query.variant ? p.variants.find((v) => String(v.id) === String(query.variant)) : null;
    const pm = ruleMult(ctx, p.brand_id || p.brand?.id, p.category_id);
    const variants = p.variants.map((v) => ({ id: v.id, title: v.title, options: [v.option1, v.option2, v.option3].filter((x) => x != null && x !== ''), sku: v.sku, available: v.available, stock: v.track && !v.continue_selling ? v.stock : null, image: v.image, price: showPrice(v.price, ctx, p.tax_class, pm), compare: v.compare_at && v.compare_at > v.price ? showPrice(v.compare_at, ctx, p.tax_class, pm) : null }));
    const related = p.category_id ? await cat.productCards('p.category_id = ? AND p.id <> ?', [p.category_id, p.id], 'p.sold DESC, p.id DESC', 8) : [];
    if (related.length < 6) { const more = await cat.productCards('p.available = 1 AND p.id <> ?', [p.id], 'p.sold DESC, p.id DESC', 10); for (const m of more) if (related.length < 8 && !related.some((r) => r.id === m.id)) related.push(m); }
    const main = template('product').map(withDefaults);
    const url = `/products/${p.handle}`;
    let pinfo = {}; try { pinfo = typeof p.info === 'string' ? JSON.parse(p.info || '{}') : (p.info || {}); } catch { /* */ }
    const first = (pinfo.default_option && variants.find((v) => v.title === pinfo.default_option && v.available)) || variants.find((v) => v.available) || variants[0];
    const desc = p.seo_description || p.info.subtitle || stripHtml(p.body_html)
      || `Buy ${p.title}${p.brand ? ` by ${p.brand.name}` : ''} online at ${s.store_name}. Authentic Indian products, delivered across the UK & Europe.`;
    const ld = {
      '@context': 'https://schema.org', '@type': 'Product', name: p.title, description: truncate(stripHtml(p.body_html || desc), 4900), sku: first?.sku || undefined, image: p.images.slice(0, 6).map((i) => absUrl(i.url)),
      brand: p.brand ? { '@type': 'Brand', name: p.brand.name } : undefined, url: siteUrl() + url,
      offers: variants.map((v) => ({ '@type': 'Offer', url: `${siteUrl()}${url}?variant=${v.id}`, sku: v.sku || undefined, price: v.price.toFixed(2), priceCurrency: ctx.currency, availability: v.available ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock', itemCondition: 'https://schema.org/NewCondition', seller: { '@type': 'Organization', name: s.store_name } })),
    };
    const vr = await db.get("SELECT COUNT(*) AS n, AVG(rating) AS avg FROM reviews WHERE product_id = ? AND status = 'approved'", [p.id]).catch(() => null);
    if (vr && Number(vr.n) > 0) ld.aggregateRating = { '@type': 'AggregateRating', ratingValue: Math.round(Number(vr.avg) * 10) / 10, reviewCount: Number(vr.n), bestRating: 5, worstRating: 1 };
    return {
      type: 'product', product: { id: p.id, handle: p.handle, title: p.title, sold: Number(p.sold || 0), body: p.body_html, info: p.info, tax: p.tax_class, optionNames: p.optionNames, images: p.images, rating: p.rating ? Number(p.rating) : null, ratingCount: p.rating_count, tags: p.tags,
        brand: p.brand ? { name: p.brand.name, handle: p.brand.handle, logo: p.brand.logo, banner: p.brand.banner, description: p.brand.description, about: p.brand.data?.about_image || '' } : null },
      variants, selected: (vsel || first)?.id, trail: p.trail.map((t) => ({ title: t.title, handle: t.handle })), related: cards(related, ctx), sections: main,
      seo: seo({ title: p.seo_title || `${p.title}${p.brand ? '' : ''} – ${s.store_name}`, description: desc, path: url, image: p.image, type: 'product', jsonld: [ld, crumbsLd([{ name: 'Home', url: '/' }, ...p.trail.map((t) => ({ name: t.title, url: `/collections/${t.handle}` })), { name: p.title, url }])] }),
    };
  }
  if (path === '/pages/wishlist') return { type: 'wishlist', seo: seo({ title: `My Wishlist – ${s.store_name}`, description: '', path, noindex: true }) };
  if (path === '/pages/brands') {
    const page = await db.get('SELECT * FROM pages WHERE handle = ?', ['brands']);
    const list = page && page.template === 'sections' ? await sections(parseJSON(page.sections, []), ctx) : [];
    const bt = await cat.brandTopCats();
    const map = {}; for (const r of bt.rows) (map[r.b] = map[r.b] || []).push(r.t);
    const brands = (await cat.allBrands()).map((b) => ({ ...b, cats: map[b.id] || [] }));
    const btops = bt.tops.map((t) => ({ id: t.id, title: t.title, n: brands.filter((b) => b.cats.includes(t.id)).length })).filter((t) => t.n);
    return { type: 'brands', brands, btops, sections: list, seo: seo({ title: page?.seo_title || `All Brands – ${s.store_name}`, description: page?.seo_description || 'Shop every Indian brand we carry.', path }) };
  }
  if ((m = path.match(/^\/pages\/brand\/([^/]+)$/)) || (m = path.match(/^\/brands\/([^/]+)$/))) {
    const b = overlay('brand', await cat.brandByHandle(decodeURIComponent(m[1])));
    if (!b) return notFound();
    const list = await listingData({ brandId: b.id }, query, ctx);
    return { type: 'brand', brand: b, list, cats: await cat.brandCategories(b.id), main: withDefaults(template('collection')[0] || { type: 'yd-main-collection', settings: {} }),
      seo: seo({ title: b.seo_title || `${b.name} Products Online – ${s.store_name}`, description: b.seo_description || b.description || `Buy genuine ${b.name} products online, delivered across the UK & Europe.`, path: `/pages/brand/${b.handle}`, image: b.banner || b.logo,
        jsonld: [crumbsLd([{ name: 'Home', url: '/' }, { name: 'Brands', url: '/pages/brands' }, { name: b.name, url: `/pages/brand/${b.handle}` }])] }) };
  }
  if (path === '/search') {
    const q = String(query.q || '').slice(0, 100);
    const sc = query.cat ? await cat.categoryByHandle(String(query.cat).slice(0, 120)) : null;
    const list = q ? await listingData(sc ? { q, categoryId: sc.id } : { q }, query, ctx) : null;
    return { type: 'search', q, list, popular: [], main: withDefaults(template('collection')[0] || { type: 'yd-main-collection', settings: {} }), seo: seo({ title: q ? `Search: ${q}` : 'Search', description: '', path, noindex: true }) };
  }
  if ((m = path.match(/^\/(?:pages|policies)\/([^/]+)$/))) {
    const pg = overlay('page', await db.get(`SELECT * FROM pages WHERE handle = ?${inPreview() ? '' : ' AND published = 1'}`, [decodeURIComponent(m[1])]));
    if (!pg) return notFound();
    const list = pg.template === 'sections' ? await sections(parseJSON(pg.sections, []), ctx) : [];
    return { type: 'page', page: { title: pg.title, handle: pg.handle, body: pg.body, template: pg.template, updated: pg.updated_at || '' }, sections: list, seo: seo({ title: pg.seo_title || `${pg.title} – ${s.store_name}`, description: pg.seo_description || stripHtml(pg.body) || pg.title, path: `/pages/${pg.handle}` }) };
  }
  if (path === '/cart') return { type: 'cart', seo: seo({ title: `Your Cart – ${s.store_name}`, description: '', path, noindex: true }) };
  if (path === '/checkout') return { type: 'checkout', needLogin: s.checkout_login !== '0' && !(user && !user.admin), addresses: user && !user.admin ? addressesOf(user) : [], manual: s.manual_payment === '1' && !s.stripe_secret, manualText: s.manual_payment_text, stripe: !!s.stripe_secret, payMethods: payMethods(ctx), seo: seo({ title: `Checkout – ${s.store_name}`, description: '', path, noindex: true }) };
  if (path === '/account' || path === '/account/login' || path === '/account/register') {
    const me = user && !user.admin;
    const orders = me ? await db.all('SELECT id, number, token, status, payment_status, invoice_number, subtotal, discount, discount_code, shipping, tax, tax_included, total, currency, shipping_address, created_at FROM orders WHERE customer_id = ? ORDER BY id DESC LIMIT 100', [user.id]) : [];
    const tl = await trackLabels(orders.map((o) => o.id));
    for (const o of orders) { o.track = tl[o.id] || ''; o.ret = await returnWindow(o); }
    if (orders.length) {
      const its = await db.all(`SELECT o.number, i.id, i.title, i.variant_title, i.image, i.qty, i.price, i.total, p.handle FROM order_items i JOIN orders o ON o.id = i.order_id LEFT JOIN products p ON p.id = i.product_id WHERE o.customer_id = ? ORDER BY i.id`, [user.id]);
      for (const o of orders) o.items = its.filter((i) => i.number === o.number).map(({ number, ...x }) => x);
    }
    const out = orders.map(({ id, shipping_address, ...o }) => {
      const a = parseJSON(shipping_address, {}) || {};
      return { ...o, statusLabel: ORDER_STATUSES[o.status] || o.status, address: { first_name: a.first_name || '', last_name: a.last_name || '', company: a.company || '', address1: a.address1 || '', address2: a.address2 || '', city: a.city || '', province: a.province || '', zip: a.zip || '', country: a.country || '', phone: a.phone || '' } };
    });
    const extra = me ? { reviews: await reviewData(user.id), payments: await paymentHistory(user.id), prefs: prefsOf(user), faq: String(s.chat_faq || '').split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean).map((b) => { const [q, ...a] = b.split('\n'); return { q: q.replace(/^q:\s*/i, ''), a: a.join(' ').replace(/^a:\s*/i, '') }; }) } : {};
    return { type: 'account', mode: path.split('/')[2] || (me ? 'home' : 'login'), orders: out, ...extra,
      addresses: me ? addressesOf(user) : [], returns: me ? await customerReturns(user.id) : [], returnReasons: returnReasons(), returnsDays: Number(s.returns_days || 0),
      since: me ? String(user.created_at || '').slice(0, 10) : '',
      seo: seo({ title: `My Account – ${s.store_name}`, description: '', path, noindex: true }) };
  }
  if ((m = path.match(/^\/orders\/([A-Za-z0-9_-]{20,})$/))) {
    let o = await db.get('SELECT * FROM orders WHERE token = ?', [m[1]]);
    if (!o) return notFound();
    // back from Stripe: ask Stripe directly instead of waiting for the webhook
    if (query.paid === '1' && o.payment_status === 'pending' && o.payment_method === 'stripe') o = (await verifyStripeOrder(o).catch((e) => { console.error('stripe check', e.message); return null; })) || o;
    if (query.paid === '1' && o.payment_status === 'pending' && o.payment_method === 'paypal') o = (await capturePaypal(o).catch((e) => { console.error('paypal check', e.message); return null; })) || o;
    if (query.paid === '1' && o.payment_status === 'pending' && o.payment_method === 'cashfree') o = (await checkCashfree(o).catch((e) => { console.error('cashfree check', e.message); return null; })) || o;
    const items = await db.all('SELECT title, variant_title, qty, price, total, image, tax_rate FROM order_items WHERE order_id = ?', [o.id]);
    // customers only get the plain status history – internal notes and shipment/courier lines stay in the admin
    const events = await db.all("SELECT kind, created_at FROM order_events WHERE order_id = ? AND kind IN ('created','paid','new','confirmed','processing','packed','shipped','out_for_delivery','delivered','cancelled','refunded','failed') ORDER BY id", [o.id]);
    const cur = await db.get('SELECT symbol, decimals FROM currencies WHERE code = ?', [o.currency]);
    return { type: 'order', order: { number: o.number, status: o.status, statusLabel: ORDER_STATUSES[o.status], paymentStatus: o.payment_status || 'pending', invoice: o.invoice_number || '', email: o.email, country: o.country, currency: o.currency, symbol: cur?.symbol || o.currency + ' ', decimals: cur?.decimals ?? 2,
      subtotal: Number(o.subtotal), discount: Number(o.discount), shipping: Number(o.shipping), tax: Number(o.tax), total: Number(o.total), taxIncluded: !!o.tax_included, code: o.discount_code, address: parseJSON(o.shipping_address, {}), createdAt: o.created_at, paidAt: o.paid_at, method: o.payment_method },
      items, events, shipments: await publicShipments(o), token: o.token, store: { name: s.store_name, address: s.store_address, taxNumber: s.tax_number, email: s.store_email }, manualText: s.manual_payment_text, paidParam: query.paid === '1',
      seo: seo({ title: `Order ${o.number}`, description: '', path, noindex: true }) };
  }
  return notFound();
}
export const notFound = () => ({ type: '404', status: 404, seo: { title: 'Page not found', description: '', canonical: '', noindex: true, jsonld: [] } });
export { money };
