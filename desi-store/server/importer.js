// Shopify CSV import (products + variants + pictures) and brand list import.
import fs from 'node:fs';
import path from 'node:path';
import { db, now } from './db.js';
import { slugify } from './util.js';
import { refreshProduct, refreshCounts, setProductCategory, brandId } from './products.js';
import { ROOT } from './config.js';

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
const INFO_KEYS = ['subtitle', 'highlights', 'ingredients', 'key_points', 'specifications', 'how_to_use', 'nutrition_facts', 'reviews', 'rating_breakdown'];

/**
 * @param csvText Shopify "products_export.csv"
 * @param mapText optional CSV: handle, category, subcategory, sub_subcategory, brand
 * @param fx price factor (Shopify price × fx = base currency price)
 */
export async function importShopify(csvText, mapText = null, fx = 1, onProgress = () => {}) {
  const map = new Map();
  if (mapText) for (const r of parseCSV(mapText)) map.set(r.handle || r.Handle, r);
  const groups = new Map();
  for (const r of parseCSV(csvText)) { const h = r.Handle; if (!h) continue; if (!groups.has(h)) groups.set(h, []); groups.get(h).push(r); }
  const stats = { created: 0, updated: 0, variants: 0, images: 0, total: groups.size };
  let n = 0;
  for (const [handle, rows] of groups) {
    const f = rows[0];
    if (!f.Title) continue;
    const m = map.get(handle) || {};
    const info = {};
    for (const [k, v] of Object.entries(f)) { const mm = /\(product\.metafields\.(?:custom|reviews)\.([a-z_]+)\)/.exec(k); if (mm && v && INFO_KEYS.includes(mm[1])) info[mm[1]] = v; }
    const rating = Object.entries(f).find(([k]) => /metafields\.reviews\.rating\)/.test(k))?.[1];
    const rcount = Object.entries(f).find(([k]) => /metafields\.reviews\.rating_count\)/.test(k))?.[1];
    const catId = await categoryChain([m.category, m.subcategory, m.sub_subcategory]);
    const bId = await brandId(m.brand_name || f.Vendor || m.vendor || '');
    const optionNames = [f['Option1 Name'], f['Option2 Name'], f['Option3 Name']].filter((x) => x && x !== 'Title');
    const data = {
      title: f.Title, body_html: f['Body (HTML)'] || '', brand_id: bId, category_id: catId, product_type: f.Type || f['Product Category'] || '', tags: f.Tags || '',
      status: String(f.Status || 'active').toLowerCase() === 'active' && String(f.Published || 'true').toLowerCase() !== 'false' ? 'active' : 'draft',
      tax_class: FOOD.test(`${m.category || ''} ${f.Type || ''}`) ? 'reduced' : 'standard', info: JSON.stringify(info), option_names: JSON.stringify(optionNames),
      seo_title: f['SEO Title'] || '', seo_description: f['SEO Description'] || '', updated_at: now(),
    };
    try { const rj = rating && JSON.parse(rating); if (rj && rj.value) { data.rating = Number(rj.value); data.rating_count = Number(rcount) || 0; } } catch { /* not JSON */ }
    await db.tx(async (t) => {
      const ex = await t.get('SELECT id FROM products WHERE handle = ?', [handle]);
      let id;
      if (ex) { id = ex.id; await db.update('products', data, 'id = ?', [id], t); stats.updated++; } else { id = await db.insert('products', { ...data, handle, created_at: now() }, t); stats.created++; }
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
            sku: r['Variant SKU'] || null, barcode: r['Variant Barcode'] || null, price: round(Number(r['Variant Price']) * fx), compare_at: r['Variant Compare At Price'] ? round(Number(r['Variant Compare At Price']) * fx) : null,
            cost: r['Cost per item'] ? round(Number(r['Cost per item']) * fx) : null, stock: Number(r['Variant Inventory Qty'] || 0), track: r['Variant Inventory Tracker'] === 'shopify' ? 1 : 0,
            continue_selling: r['Variant Inventory Policy'] === 'continue' ? 1 : 0, weight_g: Math.round(Number(r['Variant Grams'] || 0)), image: r['Variant Image'] || null, sort: sort++,
          }, t);
          stats.variants++;
        }
      }
      await refreshProduct(id, t);
    });
    if (++n % 200 === 0) onProgress(n, groups.size);
  }
  await refreshCounts();
  return stats;
}
const round = (x) => Math.round(x * 100) / 100;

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
