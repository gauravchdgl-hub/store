// "Delete all products": every product with its variants, pictures, categories, reviews – and the picture files
// in the database that only those products used. Orders keep their own copy (title, price, picture), so order
// history, invoices and reports stay correct. Brands, categories, pages, theme, customers and settings are not touched.
import { db, driver } from './db.js';
import { refreshCounts } from './products.js';
import { deleteFromR2 } from './r2move.js';

const fileId = (u) => { const m = /\/files\/([A-Za-z0-9_-]+)\.[a-z0-9]+/.exec(String(u || '')); return m ? m[1] : null; };

export async function deleteAllProducts() {
  const out = { products: 0, variants: 0, images: 0, reviews: 0, files: 0, cache: 0 };
  // 1. picture files used by products
  const used = new Set();
  for (const r of await db.all('SELECT url FROM product_images')) { const id = fileId(r.url); if (id) used.add(id); }
  for (const r of await db.all("SELECT image FROM variants WHERE image LIKE '%/files/%'")) { const id = fileId(r.image); if (id) used.add(id); }
  for (const r of await db.all("SELECT image FROM products WHERE image LIKE '%/files/%'")) { const id = fileId(r.image); if (id) used.add(id); }
  // …but keep the ones something else still shows (orders, brands, categories, settings, theme, pages, e-mails)
  const keepText = [
    ...(await db.all("SELECT image AS t FROM order_items WHERE image LIKE '%/files/%'")),
    ...(await db.all("SELECT logo AS t FROM brands WHERE logo LIKE '%/files/%'")), ...(await db.all("SELECT banner AS t FROM brands WHERE banner LIKE '%/files/%'")),
    ...(await db.all("SELECT data AS t FROM brands WHERE data LIKE '%/files/%'")),
    ...(await db.all("SELECT image AS t FROM categories WHERE image LIKE '%/files/%'")), ...(await db.all("SELECT banner AS t FROM categories WHERE banner LIKE '%/files/%'")),
    ...(await db.all("SELECT banner_mobile AS t FROM categories WHERE banner_mobile LIKE '%/files/%'")),
    ...(await db.all("SELECT v AS t FROM settings WHERE v LIKE '%/files/%'")), ...(await db.all("SELECT data AS t FROM templates WHERE data LIKE '%/files/%'")),
    ...(await db.all("SELECT data AS t FROM drafts WHERE data LIKE '%/files/%'").catch(() => [])),
    ...(await db.all("SELECT body AS t FROM pages WHERE body LIKE '%/files/%'")), ...(await db.all("SELECT sections AS t FROM pages WHERE sections LIKE '%/files/%'")),
    ...(await db.all("SELECT body AS t FROM notify_templates WHERE body LIKE '%/files/%'").catch(() => [])),
  ].map((r) => r.t).join('\n');
  for (const m of keepText.matchAll(/\/files\/([A-Za-z0-9_-]+)\.[a-z0-9]+/g)) used.delete(m[1]);
  const ids = [...used];
  for (let i = 0; i < ids.length; i += 500) {
    const part = ids.slice(i, i + 500);
    await deleteFromR2(`id IN (${part.map(() => '?').join(',')})`, part);
    out.files += (await db.run(`DELETE FROM files WHERE id IN (${part.map(() => '?').join(',')})`, part)).changes || 0;
  }
  // 2. pictures cached by /img (downloaded from other websites) – they are re-downloaded when needed
  await deleteFromR2("id LIKE 'r%' AND name LIKE '[web]%'");
  out.cache = (await db.run("DELETE FROM files WHERE id LIKE 'r%' AND name LIKE '[web]%'")).changes || 0;
  // 3. the products themselves
  out.reviews = (await db.run('DELETE FROM reviews')).changes || 0;
  out.images = (await db.run('DELETE FROM product_images')).changes || 0;
  out.variants = (await db.run('DELETE FROM variants')).changes || 0;
  await db.run('DELETE FROM product_categories');
  out.products = (await db.run('DELETE FROM products')).changes || 0;
  await db.run("DELETE FROM jobs WHERE k IN ('images', 'import')");
  await refreshCounts();
  // give the space back to the server
  try { if (driver === 'mysql') await db.run('OPTIMIZE TABLE files, products, variants, product_images'); else await db.exec('VACUUM'); } catch { /* not allowed on every host */ }
  return out;
}
