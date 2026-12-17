// Catalog queries – built for 100k+ products: every list query uses an index and returns one page only.
import { db, driver } from './db.js';
import { cache, version, hideEmpty } from './store.js';
import { parseJSON } from './util.js';

const CARD_COLS = 'p.id, p.handle, p.title, p.image, p.image_alt, p.tax_class, p.available, p.variant_count, p.rating, p.rating_count, p.tags, p.price_min, p.compare_max, p.brand_id, p.category_id, p.option_names';

async function cached(key, fn) {
  const k = `${version}:${key}`;
  const hit = cache.get(k);
  if (hit !== undefined) return hit;
  return cache.set(k, await fn());
}

export const variantAvailable = (v) => !v.track || v.continue_selling || v.stock > 0;

/** adds brand + the variant a card should sell (first available) */
export async function decorateCards(rows) {
  if (!rows.length) return [];
  const ids = rows.map((r) => r.id);
  const vs = await db.all(`SELECT id, product_id, title, option1, price, compare_at, stock, track, continue_selling FROM variants WHERE product_id IN (${ids.map(() => '?').join(',')}) ORDER BY product_id, sort, id`, ids);
  const byP = new Map();
  for (const v of vs) { if (!byP.has(v.product_id)) byP.set(v.product_id, []); byP.get(v.product_id).push(v); }
  const bids = [...new Set(rows.map((r) => r.brand_id).filter(Boolean))];
  const brands = bids.length ? await db.all(`SELECT id, name, handle FROM brands WHERE id IN (${bids.map(() => '?').join(',')})`, bids) : [];
  const bm = new Map(brands.map((b) => [b.id, b]));
  return rows.map((r) => {
    const list = byP.get(r.id) || [];
    const v = list.find(variantAvailable) || list[0] || {};
    const b = bm.get(r.brand_id);
    return {
      id: r.id, handle: r.handle, title: r.title, image: r.image, alt: r.image_alt || r.title, tax: r.tax_class, bid: r.brand_id || null, cid: r.category_id || null,
      variantId: v.id || null, variantTitle: r.variant_count > 1 ? v.title : '', price: Number(v.price ?? r.price_min),
      compare: v.compare_at != null ? Number(v.compare_at) : null, available: !!(v.id && variantAvailable(v)),
      rating: r.rating != null ? Number(r.rating) : null, ratingCount: r.rating_count || 0,
      best: /(^|,)\s*bestseller\s*(,|$)/i.test(r.tags || ''), brand: b ? b.name : '', brandHandle: b ? b.handle : '',
      // one option (e.g. weight 500 g / 1 kg / 5 kg) → small pills on the card; several options → "Choose options"
      ...(list.length > 1 ? (parseJSON(r.option_names, []).length <= 1 && list.length <= 6
        ? { opts: list.map((x) => ({ id: x.id, label: x.option1 || x.title, price: Number(x.price), compare: x.compare_at != null ? Number(x.compare_at) : null, available: variantAvailable(x) })) }
        : { multi: true }) : {}),
    };
  });
}

export async function productCards(where = '1=1', params = [], order = 'p.sold DESC, p.id DESC', limit = 12, offset = 0) {
  return cached(`cards:${where}:${JSON.stringify(params)}:${order}:${limit}:${offset}`, async () => {
    const rows = await db.all(`SELECT ${CARD_COLS} FROM products p WHERE p.status = 'active' AND (${where}) ORDER BY ${order} LIMIT ${Number(limit)} OFFSET ${Number(offset)}`, params);
    return decorateCards(rows);
  });
}

// ---------- categories ----------
export const categoryByHandle = (h) => cached(`cat:${h}`, () => db.get('SELECT * FROM categories WHERE handle = ?', [h]));
export const categoryChildren = (id) => {
  const only = hideEmpty() ? ' AND product_count > 0' : '';
  return cached(`catc:${id}:${only ? 1 : 0}`, () => (id ? db.all(`SELECT * FROM categories WHERE parent_id = ?${only} ORDER BY sort, title`, [id]) : db.all(`SELECT * FROM categories WHERE parent_id IS NULL${only} ORDER BY sort, title`)));
};
export async function categoryTrail(cat) {
  const out = [];
  let c = cat, guard = 0;
  while (c && guard++ < 6) { out.unshift(c); c = c.parent_id ? await cached(`catid:${c.parent_id}`, () => db.get('SELECT * FROM categories WHERE id = ?', [c.parent_id])) : null; }
  return out;
}

// ---------- listing with filters ----------
const SORTS = {
  'best-selling': 'p.sold DESC, p.id DESC', 'created-descending': 'p.id DESC', 'created-ascending': 'p.id ASC',
  'price-ascending': 'p.price_min ASC, p.id ASC', 'price-descending': 'p.price_min DESC, p.id DESC',
  'title-ascending': 'p.title ASC', 'title-descending': 'p.title DESC', relevance: 'p.sold DESC, p.id DESC',
};
export const SORT_OPTIONS = [
  ['best-selling', 'Best selling'], ['title-ascending', 'Alphabetically, A-Z'], ['title-descending', 'Alphabetically, Z-A'],
  ['price-ascending', 'Price, low to high'], ['price-descending', 'Price, high to low'], ['created-descending', 'Date, new to old'], ['created-ascending', 'Date, old to new'],
];

/**
 * scope: { categoryId } | { brandId } | { q } | {}
 * f: { brands:[handles], min, max (base currency), inStock, tag, sort, page, per }
 */
export async function listProducts(scope, f) {
  const w = ["p.status = 'active'"], p = [];
  if (scope.categoryId) { w.push('p.id IN (SELECT product_id FROM product_categories WHERE category_id = ?)'); p.push(scope.categoryId); }
  if (scope.brandId) { w.push('p.brand_id = ?'); p.push(scope.brandId); }
  if (scope.q) addSearch(scope.q, w, p);
  const baseW = [...w], baseP = [...p];
  if (f.brands?.length) { w.push(`p.brand_id IN (SELECT id FROM brands WHERE handle IN (${f.brands.map(() => '?').join(',')}))`); p.push(...f.brands); }
  if (f.min != null) { w.push('p.price_min >= ?'); p.push(f.min); }
  if (f.max != null) { w.push('p.price_min <= ?'); p.push(f.max); }
  if (f.inStock) w.push('p.available = 1');
  if (f.tag) { w.push('p.tags LIKE ?'); p.push(`%${f.tag}%`); }
  const where = w.join(' AND ');
  const per = Math.min(Number(f.per) || 24, 60);
  const page = Math.max(1, Number(f.page) || 1);
  const order = SORTS[f.sort] || (scope.q ? SORTS.relevance : SORTS['best-selling']);
  const key = `list:${where}:${JSON.stringify(p)}:${order}:${page}:${per}`;
  return cached(key, async () => {
    const total = Number(await db.val(`SELECT COUNT(*) FROM products p WHERE ${where}`, p));
    const rows = await db.all(`SELECT ${CARD_COLS} FROM products p WHERE ${where} ORDER BY ${order} LIMIT ${per} OFFSET ${(page - 1) * per}`, p);
    const bw = baseW.join(' AND ');
    const facets = await cached(`facets:${bw}:${JSON.stringify(baseP)}`, async () => ({
      brands: (await db.all(`SELECT b.handle, b.name, COUNT(*) AS n FROM products p JOIN brands b ON b.id = p.brand_id WHERE ${bw} GROUP BY b.handle, b.name ORDER BY b.name LIMIT 400`, baseP)).map((r) => ({ ...r, n: Number(r.n) })),
      maxPrice: Number(await db.val(`SELECT MAX(p.price_min) FROM products p WHERE ${bw}`, baseP)) || 0,
      inStock: Number(await db.val(`SELECT COUNT(*) FROM products p WHERE ${bw} AND p.available = 1`, baseP)),
      tags: offerTags(await db.all(`SELECT p.tags FROM products p WHERE ${bw} AND p.tags LIKE ? LIMIT 2000`, [...baseP, '%off%'])),
    }));
    return { total, page, per, pages: Math.max(1, Math.ceil(total / per)), items: await decorateCards(rows), facets };
  });
}
function offerTags(rows) {
  const m = new Map();
  for (const r of rows) for (const t of String(r.tags || '').split(',')) { const x = t.trim(); if (/off/i.test(x)) m.set(x, (m.get(x) || 0) + 1); }
  return [...m].map(([t, n]) => ({ t, n })).sort((a, b) => a.t.localeCompare(b.t)).slice(0, 20);
}

const STOP = new Set(['a', 'about', 'an', 'are', 'as', 'at', 'be', 'by', 'com', 'de', 'en', 'for', 'from', 'how', 'in', 'is', 'it', 'la', 'of', 'on', 'or', 'that', 'the', 'this', 'to', 'was', 'what', 'when', 'where', 'who', 'will', 'with', 'und', 'www']);
function addSearch(q, w, p) {
  const words = String(q).toLowerCase().replace(/[^\p{L}\p{N}\s'-]/gu, ' ').split(/\s+/).filter((x) => x.length > 1).slice(0, 6);
  if (!words.length) { w.push('1=0'); return; }
  if (driver === 'mysql') {
    // InnoDB full-text ignores words under 3 letters and common stop-words, so those are matched with LIKE instead
    const ft = words.map((x) => x.replace(/[+\-<>()~*"@']/g, '')).filter((x) => x.length >= 3 && !STOP.has(x));
    if (ft.length) { w.push('MATCH(p.title, p.search_text) AGAINST (? IN BOOLEAN MODE)'); p.push(ft.map((x) => `+${x}*`).join(' ')); }
    for (const x of words.filter((y) => y.length < 3 || STOP.has(y))) { w.push('p.title LIKE ?'); p.push(`%${x}%`); }
  }
  else for (const x of words) { w.push('(p.title LIKE ? OR p.search_text LIKE ?)'); p.push(`%${x}%`, `%${x}%`); }
}

export async function suggest(q) {
  const s = String(q || '').trim();
  if (s.length < 2) return { products: [], brands: [], cats: [] };
  return cached(`sug:${s.toLowerCase()}`, async () => {
    const w = ["p.status = 'active'"], p = [];
    addSearch(s, w, p);
    const rows = await db.all(`SELECT ${CARD_COLS} FROM products p WHERE ${w.join(' AND ')} ORDER BY p.sold DESC LIMIT 6`, p);
    return {
      products: await decorateCards(rows),
      brands: await db.all('SELECT name, handle, logo FROM brands WHERE name LIKE ? ORDER BY product_count DESC LIMIT 5', [`%${s}%`]),
      cats: await db.all('SELECT title, handle FROM categories WHERE title LIKE ? AND product_count > 0 ORDER BY level LIMIT 5', [`%${s}%`]),
    };
  });
}

// ---------- product ----------
export async function productByHandle(handle, includeDraft = false) {
  return cached(`p:${handle}:${includeDraft}`, async () => {
    const p = await db.get('SELECT * FROM products WHERE handle = ?', [handle]);
    if (!p || (p.status !== 'active' && !includeDraft)) return null;
    const [variants, images, brand, category] = await Promise.all([
      db.all('SELECT * FROM variants WHERE product_id = ? ORDER BY sort, id', [p.id]),
      db.all('SELECT url, alt FROM product_images WHERE product_id = ? ORDER BY sort, id', [p.id]),
      p.brand_id ? db.get('SELECT * FROM brands WHERE id = ?', [p.brand_id]) : null,
      p.category_id ? db.get('SELECT * FROM categories WHERE id = ?', [p.category_id]) : null,
    ]);
    return {
      ...p, info: parseJSON(p.info, {}), optionNames: parseJSON(p.option_names, []), images,
      variants: variants.map((v) => ({ ...v, price: Number(v.price), compare_at: v.compare_at != null ? Number(v.compare_at) : null, available: variantAvailable(v) })),
      brand: brand ? { ...brand, data: parseJSON(brand.data, {}) } : null, category,
      trail: category ? await categoryTrail(category) : [],
    };
  });
}

export const brandByHandle = (h) => cached(`b:${h}`, async () => { const b = await db.get('SELECT * FROM brands WHERE handle = ?', [h]); return b ? { ...b, data: parseJSON(b.data, {}) } : null; });
export const allBrands = () => cached('brands:all', () => db.all('SELECT id, name, handle, logo, product_count FROM brands WHERE product_count > 0 OR logo IS NOT NULL ORDER BY name'));
export const brandsWithLogo = (limit = 24) => cached(`brands:logo:${limit}`, () => db.all("SELECT name, handle, logo FROM brands WHERE logo IS NOT NULL AND logo <> '' ORDER BY product_count DESC LIMIT " + Number(limit)));
/** top-level category of every brand (for the brand finder filter on /pages/brands) */
export const brandTopCats = () => cached('brands:tops', async () => {
  const rows = await db.all("SELECT DISTINCT p.brand_id AS b, CASE WHEN c.parent_id IS NULL THEN c.id WHEN c2.parent_id IS NULL THEN c2.id ELSE COALESCE(c3.id, c2.id) END AS t FROM products p JOIN categories c ON c.id = p.category_id LEFT JOIN categories c2 ON c2.id = c.parent_id LEFT JOIN categories c3 ON c3.id = c2.parent_id WHERE p.status = 'active' AND p.brand_id IS NOT NULL");
  const tops = await db.all(`SELECT id, title FROM categories WHERE parent_id IS NULL${hideEmpty() ? ' AND product_count > 0' : ''} ORDER BY sort, title`);
  return { rows, tops };
});
/** categories the brand sells in (for "Popular <Brand> Categories") */
export const brandCategories = (brandId) => cached(`bc:${brandId}`, () => db.all('SELECT c.title, c.handle, c.image, COUNT(*) AS n FROM products p JOIN categories c ON c.id = p.category_id WHERE p.brand_id = ? AND p.status = ? GROUP BY c.title, c.handle, c.image ORDER BY n DESC LIMIT 8', [brandId, 'active']));
