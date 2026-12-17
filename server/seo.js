// robots.txt, XML sitemaps (split for 100k+ products), product feeds for Meta (Facebook/Instagram) and Google Merchant.
import { db } from './db.js';
import { setting, ctxFor, countries, showPrice, ruleMult } from './store.js';
import { esc, stripHtml, truncate } from './util.js';
import { siteUrl } from './loaders.js';

const PER_MAP = 10000;
export function robots() {
  const base = siteUrl();
  return `# AI use of this content (contentsignals.org)\nContent-Signal: search=yes, ai-input=yes, ai-train=no\n\nUser-agent: *\nDisallow: /admin\nDisallow: /api/\nDisallow: /cart\nDisallow: /checkout\nDisallow: /account\nDisallow: /orders/\nDisallow: /search\nDisallow: /*?*sort=\nDisallow: /*?*brand=\n${setting('robots_extra')}\n\nSitemap: ${base}/sitemap.xml\n# Site summary for AI agents: ${base}/llms.txt\n`;
}
export async function sitemapIndex() {
  const base = siteUrl();
  const n = Number(await db.val("SELECT COUNT(*) FROM products WHERE status = 'active'"));
  const parts = ['pages', 'collections', 'brands'];
  for (let i = 1; i <= Math.max(1, Math.ceil(n / PER_MAP)); i++) parts.push(`products-${i}`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${parts.map((p) => `<sitemap><loc>${base}/sitemap-${p}.xml</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></sitemap>`).join('')}</sitemapindex>`;
}
const urlset = (rows) => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${rows.join('')}</urlset>`;
export async function sitemapPart(name) {
  const base = siteUrl();
  const day = (d) => (d ? String(d).slice(0, 10) : '');
  if (name === 'pages') {
    const pages = await db.all('SELECT handle, updated_at FROM pages WHERE published = 1');
    return urlset([`<url><loc>${base}/</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod><changefreq>daily</changefreq><priority>1.0</priority></url>`, `<url><loc>${base}/pages/brands</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>`, ...pages.filter((p) => p.handle !== 'brands').map((p) => `<url><loc>${base}/pages/${esc(p.handle)}</loc><lastmod>${day(p.updated_at) || new Date().toISOString().slice(0, 10)}</lastmod></url>`)]);
  }
  const today = new Date().toISOString().slice(0, 10);
  if (name === 'collections') return urlset((await db.all('SELECT handle FROM categories WHERE product_count > 0')).map((c) => `<url><loc>${base}/collections/${esc(c.handle)}</loc><lastmod>${today}</lastmod><changefreq>daily</changefreq></url>`));
  if (name === 'brands') return urlset((await db.all('SELECT handle FROM brands WHERE product_count > 0')).map((b) => `<url><loc>${base}/pages/brand/${esc(b.handle)}</loc><lastmod>${today}</lastmod></url>`));
  const m = /^products-(\d+)$/.exec(name);
  if (!m) return null;
  const rows = await db.all(`SELECT handle, title, image, updated_at FROM products WHERE status = 'active' ORDER BY id LIMIT ${PER_MAP} OFFSET ${(Number(m[1]) - 1) * PER_MAP}`);
  return urlset(rows.map((p) => `<url><loc>${base}/products/${esc(p.handle)}</loc>${p.updated_at ? `<lastmod>${day(p.updated_at)}</lastmod>` : ''}${p.image ? `<image:image><image:loc>${esc(p.image)}</image:loc><image:title>${esc(p.title)}</image:title></image:image>` : ''}</url>`));
}

/**
 * Product feed – one row per variant. ?country=DE gives prices in that country's currency (with tax where included).
 * Meta Commerce Manager → Catalog → Data sources → Data feed → Scheduled feed → this URL.
 */
export async function* feedRows(countryCode) {
  const c = countries().find((x) => x.code === String(countryCode || '').toUpperCase()) || countries().find((x) => x.code === setting('default_country')) || countries()[0];
  const ctx = ctxFor(c);
  const base = siteUrl();
  let last = 0;
  for (;;) {
    const ps = await db.all(`SELECT p.id, p.handle, p.title, p.body_html, p.image, p.tax_class, p.brand_id, p.category_id, p.product_type, p.variant_count, b.name AS brand, c.title AS cat FROM products p LEFT JOIN brands b ON b.id = p.brand_id LEFT JOIN categories c ON c.id = p.category_id WHERE p.status = 'active' AND p.id > ? ORDER BY p.id LIMIT 500`, [last]);
    if (!ps.length) return;
    last = ps[ps.length - 1].id;
    const vs = await db.all(`SELECT * FROM variants WHERE product_id IN (${ps.map(() => '?').join(',')}) ORDER BY product_id, sort`, ps.map((p) => p.id));
    const imgs = await db.all(`SELECT product_id, url FROM product_images WHERE product_id IN (${ps.map(() => '?').join(',')}) ORDER BY product_id, sort`, ps.map((p) => p.id));
    for (const p of ps) {
      const more = imgs.filter((i) => i.product_id === p.id).slice(1, 10).map((i) => i.url);
      for (const v of vs.filter((x) => x.product_id === p.id)) {
        const avail = !v.track || v.continue_selling || v.stock > 0;
        const pm = ruleMult(ctx, p.brand_id, p.category_id);
        const price = showPrice(v.compare_at && v.compare_at > v.price ? v.compare_at : v.price, ctx, p.tax_class, pm);
        const sale = v.compare_at && v.compare_at > v.price ? showPrice(v.price, ctx, p.tax_class, pm) : null;
        yield {
          id: String(v.id), item_group_id: String(p.id), title: p.variant_count > 1 ? `${p.title} – ${v.title}`.slice(0, 150) : p.title.slice(0, 150),
          description: truncate(stripHtml(p.body_html) || p.title, 4900), availability: avail ? 'in stock' : 'out of stock', condition: 'new',
          price: `${price.toFixed(2)} ${ctx.currency}`, sale_price: sale ? `${sale.toFixed(2)} ${ctx.currency}` : '', link: `${base}/products/${p.handle}?variant=${v.id}`,
          image_link: v.image || p.image || '', additional_image_link: more.join(','), brand: p.brand || setting('store_name'), google_product_category: '', product_type: p.cat || p.product_type || '',
          gtin: v.barcode || '', mpn: v.sku || '', identifier_exists: v.barcode ? 'yes' : 'no', shipping_weight: v.weight_g ? `${v.weight_g} g` : '',
        };
      }
    }
  }
}
export const FEED_COLS = ['id', 'item_group_id', 'title', 'description', 'availability', 'condition', 'price', 'sale_price', 'link', 'image_link', 'additional_image_link', 'brand', 'google_product_category', 'product_type', 'gtin', 'mpn', 'identifier_exists', 'shipping_weight'];
export const csvCell = (v) => { const s = String(v ?? ''); return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };

/** /llms.txt – short Markdown summary of the shop for AI agents (llmstxt.org) */
export async function llmsTxt() {
  const base = siteUrl();
  const name = setting('store_name') || 'Desi Store';
  const cats = await db.all('SELECT handle, title, product_count FROM categories WHERE product_count > 0 ORDER BY product_count DESC LIMIT 25');
  const brands = await db.all('SELECT handle, name FROM brands WHERE product_count > 0 ORDER BY product_count DESC LIMIT 30');
  const pages = await db.all('SELECT handle, title FROM pages WHERE published = 1 ORDER BY id LIMIT 20');
  const email = setting('store_email') || setting('email_support');
  const n = Number(await db.val("SELECT COUNT(*) FROM products WHERE status = 'active'"));
  return [`# ${name}`, '', `> ${setting('seo_description') || `${name} sells authentic Indian groceries, spices, snacks, personal care and home & kitchen products, delivered across Europe.`}`, '',
    `- Website: ${base}/`, `- Products: about ${n}`, '- Ships to: countries across Europe (prices shown in the visitor\'s currency)', email ? `- Contact: ${email}` : '', '',
    '## Shop', `- [All categories](${base}/collections/all)`, `- [Brands](${base}/pages/brands)`, `- [Search](${base}/search?q=)`,
    ...cats.map((c) => `- [${c.title}](${base}/collections/${c.handle}): ${c.product_count} products`), '',
    brands.length ? '## Popular brands' : '', ...brands.map((b) => `- [${b.name}](${base}/pages/brand/${b.handle})`), '',
    pages.length ? '## Information' : '', ...pages.map((p) => `- [${p.title}](${base}/pages/${p.handle})`), '',
    '## Optional', `- [MCP server (read-only catalogue for AI assistants)](${base}/mcp) – card: ${base}/.well-known/mcp/server-card.json`, `- [Sitemap](${base}/sitemap.xml)`, `- [Product feed](${base}/feeds/google.csv)`, ''].filter((l, i, a) => l !== '' || a[i - 1] !== '').join('\n');
}
