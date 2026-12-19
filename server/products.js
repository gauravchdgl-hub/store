// Write side of the catalog: keeps the fast "summary" columns on products up to date.
import { db, driver } from './db.js';
import { pub } from './store.js';

export async function refreshProduct(id, t = db) {
  const p = await t.get('SELECT p.id, p.title, p.tags, p.product_type, b.name AS brand FROM products p LEFT JOIN brands b ON b.id = p.brand_id WHERE p.id = ?', [id]);
  if (!p) return;
  const vs = await t.all('SELECT price, compare_at, stock, track, continue_selling, sku FROM variants WHERE product_id = ? ORDER BY sort, id', [id]);
  const img = await t.get('SELECT url, alt FROM product_images WHERE product_id = ? ORDER BY sort, id LIMIT 1', [id]);
  const prices = vs.map((v) => Number(v.price));
  const comps = vs.map((v) => Number(v.compare_at || 0)).filter((x) => x > 0);
  const avail = vs.some((v) => !v.track || v.continue_selling || v.stock > 0);
  const search = [p.title, p.brand, p.product_type, p.tags, ...vs.map((v) => v.sku)].filter(Boolean).join(' ').toLowerCase().slice(0, 2000);
  const sql = 'UPDATE products SET price_min = ?, price_max = ?, compare_max = ?, available = ?, total_stock = ?, variant_count = ?, image = ?, image_alt = ?, search_text = ? WHERE id = ?';
  await t.run(sql, [prices.length ? Math.min(...prices) : 0, prices.length ? Math.max(...prices) : 0, comps.length ? Math.max(...comps) : null, avail ? 1 : 0,
    vs.reduce((s, v) => s + (v.track ? Number(v.stock) : 0), 0), vs.length || 1, img ? img.url : null, img ? img.alt : null, search, id]);
}

/** product counts on categories and brands (run after import or big edits) */
export async function refreshCounts() {
  await db.run('UPDATE categories SET product_count = 0');
  const cc = await db.all(`SELECT pc.category_id AS id, COUNT(*) AS n FROM product_categories pc JOIN products p ON p.id = pc.product_id AND ${pub()} GROUP BY pc.category_id`);
  for (const r of cc) await db.run('UPDATE categories SET product_count = ? WHERE id = ?', [r.n, r.id]);
  await db.run('UPDATE brands SET product_count = 0');
  const bc = await db.all(`SELECT brand_id AS id, COUNT(*) AS n FROM products WHERE ${pub('')} AND brand_id IS NOT NULL GROUP BY brand_id`);
  for (const r of bc) await db.run('UPDATE brands SET product_count = ? WHERE id = ?', [r.n, r.id]);
  if (driver === 'sqlite') await db.exec('ANALYZE');
}

/** product shows on its category and every parent category */
export async function setProductCategory(productId, categoryId, t = db) {
  await t.run('DELETE FROM product_categories WHERE product_id = ?', [productId]);
  let id = categoryId, guard = 0;
  while (id && guard++ < 6) {
    await t.run('INSERT INTO product_categories (product_id, category_id) VALUES (?, ?)', [productId, id]);
    const c = await t.get('SELECT parent_id FROM categories WHERE id = ?', [id]);
    id = c ? c.parent_id : null;
  }
}

export async function brandId(name, t = db) {
  const n = String(name || '').trim();
  if (!n) return null;
  const { slugify } = await import('./util.js');
  const h = slugify(n);
  const b = await t.get('SELECT id FROM brands WHERE handle = ?', [h]);
  if (b) return b.id;
  const r = await t.run('INSERT INTO brands (name, handle) VALUES (?, ?)', [n, h]);
  return r.insertId;
}
