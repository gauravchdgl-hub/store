// Read-only MCP server (Model Context Protocol, Streamable HTTP, JSON answers) at /mcp,
// plus its server card at /.well-known/mcp/server-card.json.
// AI assistants (ChatGPT, Claude, …) can search the catalogue, read a product, list categories and brands.
// Nothing can be changed or bought through it and no customer data is shown.
import { db } from './db.js';
import { setting, countries, ctxFor, ruleMult, showPrice } from './store.js';
import { stripHtml, truncate, limit, clientIp } from './util.js';
import { siteUrl } from './loaders.js';

const PROTOCOL = '2025-06-18';
const VERSION = '1.0.0';
const name = () => setting('store_name') || 'Desi Store';

const TOOLS = [
  { name: 'search_products', title: 'Search products',
    description: 'Search the shop by words (product, brand or category). Prices are in the currency of the delivery country.',
    inputSchema: { type: 'object', properties: {
      query: { type: 'string', description: 'What to look for, e.g. "basmati rice", "MDH garam masala", "atta 10kg"' },
      country: { type: 'string', description: 'Delivery country code, e.g. GB, DE, FR, NL (default: the shop\'s main country)' },
      limit: { type: 'integer', minimum: 1, maximum: 25, description: 'How many results (default 10)' },
    }, required: ['query'] },
    annotations: { readOnlyHint: true, openWorldHint: false } },
  { name: 'get_product', title: 'Product details',
    description: 'Full details of one product: description, brand, category, variants (sizes) with price and stock.',
    inputSchema: { type: 'object', properties: {
      handle: { type: 'string', description: 'Product handle from search_products (the last part of its URL)' },
      country: { type: 'string', description: 'Delivery country code, e.g. GB, DE' },
    }, required: ['handle'] },
    annotations: { readOnlyHint: true, openWorldHint: false } },
  { name: 'list_categories', title: 'Categories', description: 'All shop categories that have products, with links.',
    inputSchema: { type: 'object', properties: {} }, annotations: { readOnlyHint: true, openWorldHint: false } },
  { name: 'list_brands', title: 'Brands', description: 'Brands sold in the shop, with links.',
    inputSchema: { type: 'object', properties: { query: { type: 'string', description: 'Optional part of the brand name' } } },
    annotations: { readOnlyHint: true, openWorldHint: false } },
  { name: 'shop_info', title: 'Shop information', description: 'Where the shop delivers, currencies, contact and key pages.',
    inputSchema: { type: 'object', properties: {} }, annotations: { readOnlyHint: true, openWorldHint: false } },
];

export function serverCard() {
  const base = siteUrl();
  return {
    $schema: 'https://static.modelcontextprotocol.io/schemas/mcp-server-card/v1.json',
    version: '1.0', protocolVersion: PROTOCOL,
    serverInfo: { name: 'desistore-shop', title: `${name()} – product catalogue`, version: VERSION },
    name: 'desistore-shop', title: `${name()} – product catalogue`,
    description: `Search ${name()}'s Indian grocery catalogue (UK & Europe delivery): products, prices, stock, categories and brands. Read-only.`,
    websiteUrl: `${base}/`, iconUrl: `${base}/t/app-192.png`,
    endpoint: `${base}/mcp`, url: `${base}/mcp`,
    transport: { type: 'streamable-http', url: `${base}/mcp` },
    remotes: [{ type: 'streamable-http', url: `${base}/mcp` }],
    capabilities: { tools: { listChanged: false } },
    authentication: { required: false, schemes: [] },
    tools: TOOLS.map((t) => ({ name: t.name, title: t.title, description: t.description })),
  };
}

const country = (code) => {
  const all = countries();
  return all.find((c) => c.code === String(code || '').toUpperCase()) || all.find((c) => c.code === setting('default_country')) || all[0];
};
const fmt = (v, ctx) => (v == null ? null : `${Number(v).toFixed(ctx.decimals ?? 2)} ${ctx.currency}`);

async function searchProducts({ query, country: cc, limit: n }) {
  const q = String(query || '').trim().slice(0, 100);
  if (!q) throw new Error('query is required');
  const c = country(cc); const ctx = ctxFor(c); const base = siteUrl();
  const words = q.toLowerCase().split(/\s+/).filter(Boolean).slice(0, 6);
  const where = words.map(() => '(LOWER(p.title) LIKE ? OR LOWER(COALESCE(p.search_text, \'\')) LIKE ?)').join(' AND ');
  const rows = await db.all(`SELECT p.handle, p.title, p.price_min, p.price_max, p.available, p.tax_class, p.brand_id, p.category_id, p.image, b.name AS brand, k.title AS category
    FROM products p LEFT JOIN brands b ON b.id = p.brand_id LEFT JOIN categories k ON k.id = p.category_id
    WHERE p.status = 'active' AND ${where} ORDER BY p.available DESC, p.sold DESC, p.id DESC LIMIT ${Math.min(25, Math.max(1, Number(n) || 10))}`,
  words.flatMap((w) => [`%${w}%`, `%${w}%`]));
  return { country: c.code, currency: ctx.currency, results: rows.map((p) => {
    const m = ruleMult(ctx, p.brand_id, p.category_id);
    return { title: p.title, handle: p.handle, url: `${base}/products/${p.handle}`, brand: p.brand || null, category: p.category || null,
      price_from: fmt(showPrice(p.price_min, ctx, p.tax_class, m), ctx), in_stock: !!p.available, image: p.image ? (p.image.startsWith('/') ? base + p.image : p.image) : null };
  }) };
}

async function getProduct({ handle, country: cc }) {
  const p = await db.get(`SELECT p.*, b.name AS brand, k.title AS category FROM products p LEFT JOIN brands b ON b.id = p.brand_id LEFT JOIN categories k ON k.id = p.category_id
    WHERE p.handle = ? AND p.status = 'active'`, [String(handle || '').trim()]);
  if (!p) throw new Error('No product with that handle – use search_products first.');
  const c = country(cc); const ctx = ctxFor(c); const base = siteUrl(); const m = ruleMult(ctx, p.brand_id, p.category_id);
  const vs = await db.all('SELECT title, sku, price, compare_at, stock, track, continue_selling FROM variants WHERE product_id = ? ORDER BY sort', [p.id]);
  return { title: p.title, url: `${base}/products/${p.handle}`, brand: p.brand || null, category: p.category || null, country: c.code, currency: ctx.currency,
    description: truncate(stripHtml(p.body_html || ''), 1500),
    image: p.image ? (p.image.startsWith('/') ? base + p.image : p.image) : null,
    rating: p.rating_count ? { value: Number(p.rating), count: p.rating_count } : null,
    variants: vs.map((v) => ({ title: v.title, sku: v.sku || null, price: fmt(showPrice(v.price, ctx, p.tax_class, m), ctx),
      compare_at: v.compare_at && v.compare_at > v.price ? fmt(showPrice(v.compare_at, ctx, p.tax_class, m), ctx) : null,
      in_stock: !v.track || !!v.continue_selling || v.stock > 0 })),
    delivery: { days: c.delivery_days || null, free_over: c.free_over ? fmt(showPrice(c.free_over, ctx), ctx) : null } };
}

async function listCategories() {
  const base = siteUrl();
  return { categories: (await db.all('SELECT handle, title, product_count FROM categories WHERE product_count > 0 ORDER BY product_count DESC LIMIT 200'))
    .map((k) => ({ title: k.title, products: k.product_count, url: `${base}/collections/${k.handle}` })) };
}
async function listBrands({ query }) {
  const base = siteUrl(); const q = String(query || '').trim().toLowerCase().slice(0, 60);
  const rows = await db.all(`SELECT handle, name, product_count FROM brands WHERE product_count > 0${q ? ' AND LOWER(name) LIKE ?' : ''} ORDER BY product_count DESC LIMIT 200`, q ? [`%${q}%`] : []);
  return { brands: rows.map((b) => ({ name: b.name, products: b.product_count, url: `${base}/pages/brand/${b.handle}` })) };
}
function shopInfo() {
  const base = siteUrl();
  return { name: name(), website: `${base}/`, sells: 'Authentic Indian groceries, spices, snacks, personal care and home & kitchen products',
    delivers_to: countries().map((c) => ({ code: c.code, name: c.name, currency: c.currency })),
    contact: { email: setting('store_email') || setting('email_support') || null, phone: setting('store_phone') || null },
    pages: { brands: `${base}/pages/brands`, contact: `${base}/pages/contact`, shipping: `${base}/pages/shipping-policy`, faq: `${base}/pages/faqs`, track_order: `${base}/pages/track-order` } };
}
const RUN = { search_products: searchProducts, get_product: getProduct, list_categories: listCategories, list_brands: listBrands, shop_info: shopInfo };

async function handle(msg) {
  const { id, method, params = {} } = msg || {};
  const ok = (result) => ({ jsonrpc: '2.0', id, result });
  const err = (code, message) => ({ jsonrpc: '2.0', id: id ?? null, error: { code, message } });
  if (!msg || msg.jsonrpc !== '2.0' || typeof method !== 'string') return err(-32600, 'Invalid request');
  if (id === undefined) return null; // notification (e.g. notifications/initialized)
  if (method === 'initialize') return ok({ protocolVersion: PROTOCOL, capabilities: { tools: { listChanged: false } },
    serverInfo: { name: 'desistore-shop', title: `${name()} – product catalogue`, version: VERSION },
    instructions: `Read-only catalogue of ${name()}. Use search_products, then get_product for details. Link customers to the product URL to buy.` });
  if (method === 'ping') return ok({});
  if (method === 'tools/list') return ok({ tools: TOOLS });
  if (method === 'tools/call') {
    const fn = RUN[params.name];
    if (!fn) return err(-32602, `Unknown tool: ${params.name}`);
    try {
      const data = await fn(params.arguments || {});
      return ok({ content: [{ type: 'text', text: JSON.stringify(data, null, 1) }], structuredContent: data, isError: false });
    } catch (e) { return ok({ content: [{ type: 'text', text: e.message }], isError: true }); }
  }
  if (method === 'resources/list') return ok({ resources: [] });
  if (method === 'prompts/list') return ok({ prompts: [] });
  return err(-32601, `Method not found: ${method}`);
}

/** POST /mcp (JSON-RPC, single or batch). GET → 405 (no server-sent stream). */
export async function serveMcp(req, res, readJSON) {
  const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type, Accept, Mcp-Session-Id, Mcp-Protocol-Version', 'Access-Control-Allow-Methods': 'POST, GET, OPTIONS' };
  if (req.method === 'OPTIONS') { res.writeHead(204, cors); return res.end(); }
  if (req.method !== 'POST') { res.writeHead(405, { ...cors, Allow: 'POST', 'Content-Type': 'application/json' }); return res.end(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32000, message: 'Use POST (Streamable HTTP, JSON answers).' } })); }
  try { limit(`mcp:${clientIp(req)}`, 120, 60 * 1000); } catch { res.writeHead(429, cors); return res.end(); }
  let body;
  try { body = await readJSON(req); } catch { res.writeHead(400, { ...cors, 'Content-Type': 'application/json' }); return res.end(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } })); }
  const out = Array.isArray(body) ? (await Promise.all(body.map(handle))).filter(Boolean) : await handle(body);
  if (!out || (Array.isArray(out) && !out.length)) { res.writeHead(202, cors); return res.end(); }
  res.writeHead(200, { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(out));
}
