// Draft → Preview → Publish.
// Admin edits are first saved as drafts. An admin who opens the store with ?preview=1 (the preview
// frame in the admin does this) sees the drafts; customers only ever see what is published.
import { AsyncLocalStorage } from 'node:async_hooks';
import { db, now } from './db.js';
import { parseJSON } from './util.js';

export const als = new AsyncLocalStorage();
/** drafts for this request (only inside an admin preview), else null */
export const previewDrafts = () => als.getStore()?.drafts || null;
export const inPreview = () => !!als.getStore();

export async function loadDrafts() {
  const out = {};
  for (const r of await db.all('SELECT k, data FROM drafts')) out[r.k] = parseJSON(r.data, null);
  return out;
}
export const getDraft = async (k) => { const r = await db.get('SELECT data, updated_at, updated_by FROM drafts WHERE k = ?', [k]); return r ? { data: parseJSON(r.data, null), updated_at: r.updated_at, updated_by: r.updated_by } : null; };
export const saveDraft = (k, data, by = '') => db.upsert('drafts', { k, data: JSON.stringify(data ?? null), updated_at: now(), updated_by: by }, ['k']);
export const dropDraft = (k) => db.run('DELETE FROM drafts WHERE k = ?', [k]);
export const draftKeys = async () => (await db.all('SELECT k, updated_at, updated_by FROM drafts ORDER BY updated_at DESC')).map((r) => r);

// keys that may be previewed from settings (branding / look)
export const PREVIEW_SETTINGS = ['store_name', 'store_tagline', 'logo', 'logo_white', 'favicon', 'color_navy', 'color_orange', 'color_cream', 'color_text', 'card_btn', 'free_ship_bar', 'cart_note', 'whatsapp', 'store_phone', 'store_email', 'store_address'];

/** apply a draft on top of a product / brand / category / page row */
export function overlay(kind, row) {
  const d = previewDrafts();
  if (!d || !row) return row;
  const x = d[`${kind}:${row.id}`];
  if (!x) return row;
  if (kind === 'product') {
    const p = x.product || {};
    const out = { ...row };
    for (const k of ['title', 'body_html', 'seo_title', 'seo_description', 'tags', 'product_type']) if (p[k] !== undefined) out[k] = p[k];
    if (p.info) out.info = { ...(row.info || {}), ...p.info };
    if (Array.isArray(x.images) && x.images.length) { out.images = x.images.map((i) => (typeof i === 'string' ? { url: i, alt: '' } : { url: i.url, alt: i.alt || '' })); out.image = out.images[0]?.url || row.image; }
    if (Array.isArray(x.variants) && row.variants) out.variants = row.variants.map((v) => { const n = x.variants.find((y) => Number(y.id) === Number(v.id)); return n ? { ...v, price: Number(n.price ?? v.price), compare_at: n.compare_at ? Number(n.compare_at) : null, title: n.title || v.title } : v; });
    return out;
  }
  const src = x.brand || x.category || x.page || x;
  const out = { ...row };
  for (const [k, v] of Object.entries(src)) if (v !== undefined && k !== 'id' && typeof v !== 'object') out[k] = v;
  if (src.data && typeof src.data === 'object') out.data = { ...(row.data || {}), ...src.data };
  if (kind === 'page' && Array.isArray(src.sections)) out.sections = JSON.stringify(src.sections);
  if (kind === 'page' && src.published !== undefined) out.published = src.published ? 1 : 0;
  return out;
}
