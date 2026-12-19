// Shopify CSV import (products + variants + pictures) and brand list import.
import fs from 'node:fs';
import path from 'node:path';
import { db, now } from './db.js';
import { slugify } from './util.js';
import { refreshProduct, refreshCounts, setProductCategory, brandId } from './products.js';
import { ROOT } from './config.js';
import { marketsIn, marketsOut } from './store.js';

/** RFC-4180 CSV → array of objects (handles quotes, commas and new lines inside fields, BOM) */
export function parseCSV(text) {
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; continue; }
    if (c === '"') q = true; else if (c === ',') { row.push(f); f = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; } else f += c;
  }
  if (f !== '' || row.length) { row.push(f); rows.push(row); }
  const head = rows.shift() || [];
  return rows.filter((r) => r.length > 1 || r[0]).map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), r[i] ?? ''])));
}

async function categoryChain(names) {
  let parent = null, last = null;
  for (const n of names.map((x) => String(x || '').trim()).filter(Boolean)) {
    let c = await db.get(parent ? 'SELECT id FROM categories WHERE title = ? AND parent_id = ?' : 'SELECT id FROM categories WHERE title = ? AND parent_id IS NULL', parent ? [n, parent] : [n]);
    if (!c) {
      let h = slugify(n);
      if (await db.get('SELECT id FROM categories WHERE handle = ?', [h])) h = `${h}-${Math.random().toString(36).slice(2, 6)}`;
      const level = parent ? Number(await db.val('SELECT level FROM categories WHERE id = ?', [parent])) + 1 : 1;
      c = { id: await db.insert('categories', { parent_id: parent, title: n, handle: h, level, sort: 999 }) };
    }
    parent = last = c.id;
  }
  return last;
}

const FOOD = /grocer|food|snack|beverage|sweet|spice|tea|coffee|rice|atta|dal|honey|nuts/i;
/** value of a Shopify metafield column, e.g. mf(row, 'category') reads "Category (product.metafields.custom.category)" */
const mf = (row, key, ns = 'custom|reviews') => Object.entries(row).find(([k]) => new RegExp(`\\(product\\.metafields\\.(?:${ns})\\.${key}\\)`).test(k))?.[1] || '';
const INFO_KEYS = ['subtitle', 'highlights', 'ingredients', 'allergens', 'key_points', 'specifications', 'how_to_use', 'nutrition_facts', 'reviews', 'rating_breakdown'];

/**
 * @param csvText Shopify "products_export.csv"
 * @param mapText optional CSV: handle, category, subcategory, sub_subcategory, brand
 * @param fx price factor (Shopify price × fx = base currency price)
 */
// ---------- Stop / Stop & undo ----------
// Checked before every product, so the import stops at once (a product is never left half-written:
// each one is saved in its own transaction). "undo" also deletes the products this run created.
const LOCAL = { stop: null };   // same app process: instant
export async function requestImportStop(undo = false) {
  const st = undo ? 'stopping_undo' : 'stopping';
  const r = await db.run("UPDATE jobs SET status = ?, updated_at = ? WHERE k = 'import' AND status IN ('running', 'stopping', 'stopping_undo')", [st, now()]);
  if (r.changes > 0) LOCAL.stop = st;
  return r.changes > 0;
}
const stopAsked = async () => { const s = await db.val("SELECT status FROM jobs WHERE k = 'import'"); return s === 'stopping' || s === 'stopping_undo' ? s : null; };

async function deleteProducts(ids) {
  for (let i = 0; i < ids.length; i += 500) {
    const part = ids.slice(i, i + 500); const q = part.map(() => '?').join(',');
    for (const t of ['variants', 'product_images', 'product_categories']) await db.run(`DELETE FROM ${t} WHERE product_id IN (${q})`, part);
    await db.run(`DELETE FROM products WHERE id IN (${q})`, part);
  }
}

export async function importShopify(csvText, mapText = null, fx = 1, onProgress = () => {}) {
  const map = new Map();
  if (mapText) for (const r of parseCSV(mapText)) map.set(r.handle || r.Handle, r);
  const groups = new Map();
  for (const r of parseCSV(csvText)) { const h = r.Handle; if (!h) continue; if (!groups.has(h)) groups.set(h, []); groups.get(h).push(r); }
  const stats = { created: 0, updated: 0, variants: 0, images: 0, total: groups.size };
  const ids = []; const createdIds = [];
  LOCAL.stop = null;
  Object.defineProperty(stats, 'ids', { value: ids, enumerable: false }); // product ids touched (not sent to the browser)
  let n = 0;
  await db.upsert('jobs', { k: 'import', status: 'running', done: 0, total: groups.size, message: '', updated_at: now() }, ['k']);
  // handles are VARCHAR(191): shorten longer ones the same way every time (cut at a word), never letting two products share one
  const shortHandle = new Map();
  const cutHandle = (h, n) => { let c = h.slice(0, n); if (h.length > n && c.lastIndexOf('-') > n / 2) c = c.slice(0, c.lastIndexOf('-')); return c.replace(/-+$/, ''); };
  for (const raw of groups.keys()) if (raw.length <= 191) shortHandle.set(raw, raw);
  const usedHandles = new Set(shortHandle.values());
  for (const raw of groups.keys()) {
    if (raw.length <= 191) continue;
    let h = cutHandle(raw, 191); let i = 2;
    while (usedHandles.has(h)) { const sfx = `-${i++}`; h = cutHandle(raw, 191 - sfx.length) + sfx; }
    usedHandles.add(h); shortHandle.set(raw, h);
  }
  for (const [rawHandle, rows] of groups) {
    const handle = shortHandle.get(rawHandle);
    const st = LOCAL.stop || (n % 10 === 0 ? await stopAsked() : null);
    if (st) { stats.stopped = true; stats.undo = st === 'stopping_undo'; break; }
    const f = rows[0];
    if (!f.Title) { n++; continue; }
    const m = map.get(handle) || {};
    const info = {};
    for (const [k, v] of Object.entries(f)) { const mm = /\(product\.metafields\.(?:custom|reviews)\.([a-z_]+)\)/.exec(k); if (mm && v && INFO_KEYS.includes(mm[1])) info[mm[1]] = v; }
    const rating = mf(f, 'rating', 'reviews') || mf(f, 'rating', 'custom');
    const rcount = mf(f, 'rating_count', 'reviews') || mf(f, 'review_count', 'custom');
    // category: map file first, otherwise the Category / Subcategory / Sub-subcategory columns of the CSV itself
    const catId = await categoryChain(m.category ? [m.category, m.subcategory, m.sub_subcategory] : [mf(f, 'category'), mf(f, 'subcategory'), mf(f, 'sub_subcategory')]);
    const bId = await brandId(m.brand_name || f.Vendor || m.vendor || '');
    const optionNames = [f['Option1 Name'], f['Option2 Name'], f['Option3 Name']].filter((x) => x && x !== 'Title');
    const data = {
      title: f.Title, body_html: f['Body (HTML)'] || '', brand_id: bId, category_id: catId, product_type: f.Type || f['Product Category'] || '', tags: f.Tags || '',
      status: String(f.Status || 'active').toLowerCase() === 'active' && String(f.Published || 'true').toLowerCase() !== 'false' ? 'active' : 'draft',
      tax_class: FOOD.test(`${m.category || ''} ${f.Type || ''}`) ? 'reduced' : 'standard', info: JSON.stringify(info), option_names: JSON.stringify(optionNames),
      seo_title: f['SEO Title'] || '', seo_description: f['SEO Description'] || '', updated_at: now(),
    };
    // market / verification columns: only when the CSV has them (a re-import without them keeps what the admin set)
    if (String(f.Markets ?? '').trim()) data.markets = marketsIn(f.Markets);
    if (String(f['Verification Visible'] ?? '').trim()) data.verify_visible = /^(1|y|yes|true|on)$/i.test(String(f['Verification Visible']).trim()) ? 1 : 0;
    const hsn = String(mf(f, 'hsn') || f.HSN || '').replace(/[^\d]/g, '').slice(0, 12);
    if (hsn) data.hsn = hsn;
    if (rating) {
      let v = null;
      try { const rj = JSON.parse(rating); v = Number(typeof rj === 'object' ? rj.value : rj); } catch { v = Number(String(rating).replace(/[^0-9.]/g, '')); }
      if (v > 0 && v <= 5) { data.rating = v; data.rating_count = Number(rcount) || 0; }
    }
    await db.tx(async (t) => {
      const ex = await t.get('SELECT id FROM products WHERE handle = ?', [handle]);
      let id;
      if (ex) { id = ex.id; await db.update('products', data, 'id = ?', [id], t); stats.updated++; } else { id = await db.insert('products', { ...data, handle, created_at: now() }, t); stats.created++; createdIds.push(id); }
      await setProductCategory(id, catId, t);
      await t.run('DELETE FROM variants WHERE product_id = ?', [id]);
      await t.run('DELETE FROM product_images WHERE product_id = ?', [id]);
      const seen = new Set(); let sort = 0;
      for (const r of rows) {
        const src = r['Image Src'];
        if (src && !seen.has(src)) { seen.add(src); await db.insert('product_images', { product_id: id, url: src, alt: (r['Image Alt Text'] || f.Title).slice(0, 250), sort: Number(r['Image Position']) || seen.size }, t); stats.images++; }
        if (r['Variant Price'] !== '' && r['Variant Price'] !== undefined) {
          const opts = [r['Option1 Value'], r['Option2 Value'], r['Option3 Value']].map((x) => x || null);
          const title = opts.filter(Boolean).join(' / ');
          await db.insert('variants', {
            product_id: id, title: !title || title === 'Default Title' ? 'Default' : title, option1: opts[0] === 'Default Title' ? null : opts[0], option2: opts[1], option3: opts[2],
            sku: r['Variant SKU'] || null, barcode: r['Variant Barcode'] || r['Variant Barcodes'] || null, price: round(Number(r['Variant Price']) * fx), compare_at: r['Variant Compare At Price'] ? round(Number(r['Variant Compare At Price']) * fx) : null,
            cost: r['Cost per item'] ? round(Number(r['Cost per item']) * fx) : null, stock: Number(r['Variant Inventory Qty'] || 0), track: r['Variant Inventory Tracker'] === 'shopify' ? 1 : 0,
            continue_selling: r['Variant Inventory Policy'] === 'continue' ? 1 : 0, weight_g: Math.round(Number(r['Variant Grams'] || 0)), image: r['Variant Image'] || null, sort: sort++,
          }, t);
          stats.variants++;
        }
      }
      await refreshProduct(id, t);
      ids.push(id);
    });
    if (++n % 20 === 0) await db.run('UPDATE jobs SET done = ?, updated_at = ? WHERE k = ?', [n, now(), 'import']); // progress only – never overwrite a Stop
    if (n % 200 === 0) onProgress(n, groups.size);
  }
  if (stats.undo && createdIds.length) {
    await deleteProducts(createdIds);
    for (let k = ids.length - 1; k >= 0; k--) if (createdIds.includes(ids[k])) ids.splice(k, 1);
    stats.removed = createdIds.length; stats.created = 0;
  }
  LOCAL.stop = null;
  await refreshCounts();
  await db.upsert('jobs', { k: 'import', status: stats.stopped ? 'stopped' : 'done', done: n, total: groups.size,
    message: stats.undo ? `Stopped and undone – ${stats.removed || 0} new products removed${stats.updated ? ` (${stats.updated} existing products were already updated and stay updated)` : ''}`
      : `${stats.created} new · ${stats.updated} updated${stats.stopped ? ' – stopped by you' : ''}`, updated_at: now() }, ['k']);
  return stats;
}
const round = (x) => Math.round(x * 100) / 100;

// ---------- export (Shopify CSV format – the same file can be imported again) ----------
const MF_COLS = [
  ['Subtitle', 'custom', 'subtitle'], ['Highlights', 'custom', 'highlights'], ['Key points', 'custom', 'key_points'], ['Ingredients', 'custom', 'ingredients'],
  ['Allergens', 'custom', 'allergens'],
  ['How to use', 'custom', 'how_to_use'], ['Nutrition facts', 'custom', 'nutrition_facts'], ['Specifications', 'custom', 'specifications'],
  ['Reviews', 'custom', 'reviews'], ['Rating breakdown', 'custom', 'rating_breakdown'],
];
const EXPORT_HEAD = [
  'Handle', 'Title', 'Body (HTML)', 'Vendor', 'Type', 'Tags', 'Published', 'Status',
  'Option1 Name', 'Option1 Value', 'Option2 Name', 'Option2 Value', 'Option3 Name', 'Option3 Value',
  'Variant SKU', 'Variant Grams', 'Variant Inventory Tracker', 'Variant Inventory Qty', 'Variant Inventory Policy', 'Variant Fulfillment Service',
  'Variant Price', 'Variant Compare At Price', 'Variant Requires Shipping', 'Variant Taxable', 'Variant Barcode', 'Variant Image', 'Variant Weight Unit', 'Cost per item',
  'Image Src', 'Image Position', 'Image Alt Text', 'SEO Title', 'SEO Description',
  'Category (product.metafields.custom.category)', 'Subcategory (product.metafields.custom.subcategory)', 'Sub-subcategory (product.metafields.custom.sub_subcategory)',
  ...MF_COLS.map(([l, ns, k]) => `${l} (product.metafields.${ns}.${k})`),
  'Rating (product.metafields.reviews.rating)', 'Rating count (product.metafields.reviews.rating_count)', 'HSN (product.metafields.custom.hsn)',
  'Markets', 'Verification Visible',
];
const cell = (v) => { const s = v === null || v === undefined ? '' : String(v); return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
const csvLine = (a) => `${a.map(cell).join(',')}\r\n`;
const json = (t, d) => { try { return JSON.parse(t || '') ?? d; } catch { return d; } };

/**
 * writes every product (or only `status`) as a Shopify-style CSV, in batches, through write(chunk)
 * @param opts { status?: 'active'|'draft', ids?: number[] }
 */
export async function exportShopify(write, opts = {}) {
  const cats = new Map((await db.all('SELECT id, parent_id, title FROM categories')).map((c) => [Number(c.id), c]));
  const brands = new Map((await db.all('SELECT id, name FROM brands')).map((b) => [Number(b.id), b.name]));
  const chain = (id) => { const out = []; for (let c = cats.get(Number(id)), i = 0; c && i < 6; c = cats.get(Number(c.parent_id)), i++) out.unshift(c.title); return out; };
  write(`\ufeff${csvLine(EXPORT_HEAD)}`);
  const where = []; const args = [];
  if (opts.status) { where.push('status = ?'); args.push(opts.status); }
  if (opts.ids?.length) { where.push(`id IN (${opts.ids.map(() => '?').join(',')})`); args.push(...opts.ids); }
  let last = 0, n = 0;
  for (;;) {
    const ps = await db.all(`SELECT * FROM products WHERE id > ?${where.length ? ` AND ${where.join(' AND ')}` : ''} ORDER BY id LIMIT 300`, [last, ...args]);
    if (!ps.length) break;
    last = ps[ps.length - 1].id;
    const ids = ps.map((p) => p.id); const q = ids.map(() => '?').join(',');
    const vs = await db.all(`SELECT * FROM variants WHERE product_id IN (${q}) ORDER BY product_id, sort, id`, ids);
    const ims = await db.all(`SELECT * FROM product_images WHERE product_id IN (${q}) ORDER BY product_id, sort, id`, ids);
    const byP = (rows) => { const m = new Map(); for (const r of rows) { const k = Number(r.product_id); if (!m.has(k)) m.set(k, []); m.get(k).push(r); } return m; };
    const V = byP(vs), I = byP(ims);
    let out = '';
    for (const p of ps) {
      const pv = V.get(Number(p.id)) || [], pi = I.get(Number(p.id)) || [];
      const on = json(p.option_names, []); const info = json(p.info, {});
      const [c1, c2, c3] = chain(p.category_id);
      const rows = Math.max(1, pv.length, pi.length);
      for (let i = 0; i < rows; i++) {
        const v = pv[i], im = pi[i], first = i === 0;
        const r = Object.fromEntries(EXPORT_HEAD.map((h) => [h, '']));
        r.Handle = p.handle;
        if (first) {
          Object.assign(r, {
            Title: p.title, 'Body (HTML)': p.body_html || '', Vendor: brands.get(Number(p.brand_id)) || '', Type: p.product_type || '', Tags: p.tags || '',
            Published: p.status === 'active' ? 'true' : 'false', Status: p.status === 'active' ? 'active' : 'draft', 'SEO Title': p.seo_title || '', 'SEO Description': p.seo_description || '', Markets: marketsOut(p.markets ?? 'EU,UK'), 'Verification Visible': Number(p.verify_visible) ? 'yes' : 'no',
            'Category (product.metafields.custom.category)': c1 || '', 'Subcategory (product.metafields.custom.subcategory)': c2 || '', 'Sub-subcategory (product.metafields.custom.sub_subcategory)': c3 || '',
          });
          for (const [l, ns, k] of MF_COLS) r[`${l} (product.metafields.${ns}.${k})`] = info[k] || '';
          r['HSN (product.metafields.custom.hsn)'] = p.hsn || '';
          if (p.rating) { r['Rating (product.metafields.reviews.rating)'] = JSON.stringify({ scale_min: '1.0', scale_max: '5.0', value: String(Number(p.rating)) }); r['Rating count (product.metafields.reviews.rating_count)'] = p.rating_count || 0; }
        }
        if (v) {
          const names = [on[0] || (v.option1 ? 'Option' : 'Title'), on[1] || '', on[2] || ''];
          Object.assign(r, {
            'Option1 Name': names[0], 'Option1 Value': v.option1 || (names[0] === 'Title' ? 'Default Title' : ''), 'Option2 Name': v.option2 ? names[1] : '', 'Option2 Value': v.option2 || '', 'Option3 Name': v.option3 ? names[2] : '', 'Option3 Value': v.option3 || '',
            'Variant SKU': v.sku || '', 'Variant Grams': v.weight_g || 0, 'Variant Inventory Tracker': v.track ? 'shopify' : '', 'Variant Inventory Qty': v.stock ?? 0,
            'Variant Inventory Policy': v.continue_selling ? 'continue' : 'deny', 'Variant Fulfillment Service': 'manual', 'Variant Price': Number(v.price).toFixed(2),
            'Variant Compare At Price': v.compare_at ? Number(v.compare_at).toFixed(2) : '', 'Variant Requires Shipping': 'true', 'Variant Taxable': 'true',
            'Variant Barcode': v.barcode || '', 'Variant Image': v.image || '', 'Variant Weight Unit': 'g', 'Cost per item': v.cost ? Number(v.cost).toFixed(2) : '',
          });
        }
        if (im) Object.assign(r, { 'Image Src': im.url, 'Image Position': i + 1, 'Image Alt Text': im.alt || '' });
        out += csvLine(EXPORT_HEAD.map((h) => r[h]));
      }
      n++;
    }
    write(out);
  }
  return n;
}

/** brands.csv: name/handle, tagline, description, logo, banner (+ extra fields kept for the brand page) */
export async function importBrands(text) {
  let n = 0;
  for (const r of parseCSV(text)) {
    const name = r.name || r.Name; if (!name) continue;
    const handle = slugify(name);
    const urlOrNull = (u) => (u && /^https?:\/\//.test(u) ? u : null);
    const extra = {};
    for (const k of ['hero_text', 'button_label', 'about_title', 'about_text', 'point1_title', 'point1_text', 'point2_title', 'point2_text', 'point3_title', 'point3_text', 'about_image', 'background']) if (r[k]) extra[k] = k.endsWith('image') || k === 'background' ? urlOrNull(r[k]) : r[k];
    const data = { name, tagline: r.tagline || '', description: r.description || '', data: JSON.stringify(extra) };
    const logo = urlOrNull(r.logo), banner = urlOrNull(r.banner);
    if (logo) data.logo = logo; if (banner) data.banner = banner;
    const ex = await db.get('SELECT id FROM brands WHERE handle = ?', [handle]);
    if (ex) await db.update('brands', data, 'id = ?', [ex.id]); else await db.insert('brands', { ...data, handle });
    n++;
  }
  return n;
}

export const seedFile = (f) => fs.readFileSync(path.join(ROOT, 'seed', f), 'utf8');
