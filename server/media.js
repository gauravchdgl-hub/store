// Copies every outside picture (Shopify CDN etc.) into our own database, so the store never depends on Shopify again.
// Also fetches the brand logos from the old Shopify store's brand pages.
import crypto from 'node:crypto';
import { db, now } from './db.js';
import { saveFile, deleteFileRow } from './files.js';
import { setting, invalidate } from './store.js';
import { refreshProduct } from './products.js';
import { fetchImage } from './fetch-image.js';

const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/svg+xml': 'svg', 'image/x-icon': 'ico', 'image/avif': 'avif' };
let running = false;
/** Stop button for "Copy all pictures": workers finish the picture they are on, then stop */
export async function stopImages() {
  abort?.abort();   // this process: stop at once, also the pictures being downloaded right now
  return (await db.run("UPDATE jobs SET status = 'stopping', updated_at = ? WHERE k = 'images' AND status = 'running'", [now()])).changes > 0;
}
export async function setDownloads(on) {
  await db.upsert('settings', { k: 'pictures_download', v: on ? '1' : '0' }, ['k']);
  if (!on) await stopImages();
}
async function job(k, patch) { await db.upsert('jobs', { k, updated_at: now(), ...patch }, ['k']); }
export const jobStatus = (k) => db.get('SELECT * FROM jobs WHERE k = ?', [k]);

/** Admin switch "Picture downloads": off = no copying and no new downloads through /img */
export const downloadsOn = async () => (await db.val("SELECT v FROM settings WHERE k = 'pictures_download'")) !== '0';
let abort = null;   // cuts the downloads that are in progress when Stop is pressed
async function download(url) {
  const { data, name } = await fetchImage(url, { signal: abort?.signal });
  return (await saveFile({ filename: name, data })).url;
}

/**
 * run in the background; poll jobStatus('images')
 * @param opts.productIds only the pictures of these products (e.g. right after an import)
 * @param opts.force start even if an earlier copy looks stuck
 */
export function copyImages(opts = {}) {
  if (running && !opts.force) return false;
  running = true;
  abort = new AbortController();
  const ctl = abort;
  (async () => {
    if (!(await downloadsOn())) { await job('images', { status: 'stopped', message: 'Picture downloads are switched off.' }); return; }
    const isExt = "(url LIKE 'http%' AND url NOT LIKE '%/files/%')";
    const ids = (opts.productIds || []).map(Number).filter(Boolean);
    const only = ids.length ? ` AND product_id IN (${ids.join(',')})` : '';
    const imgs = await db.all(`SELECT DISTINCT url FROM product_images WHERE ${isExt}${only}`);
    const more = ids.length ? await db.all(`SELECT DISTINCT image AS url FROM variants WHERE image LIKE 'http%' AND image NOT LIKE '%/files/%'${only}`) : [
      ...(await db.all("SELECT DISTINCT image AS url FROM variants WHERE image LIKE 'http%' AND image NOT LIKE '%/files/%'")),
      ...(await db.all("SELECT DISTINCT logo AS url FROM brands WHERE logo LIKE 'http%'")),
      ...(await db.all("SELECT DISTINCT banner AS url FROM brands WHERE banner LIKE 'http%'")),
      ...(await db.all("SELECT DISTINCT image AS url FROM categories WHERE image LIKE 'http%'")),
      ...(await db.all("SELECT DISTINCT banner AS url FROM categories WHERE banner LIKE 'http%'")),
    ];
    const all = [...new Set([...imgs, ...more].map((r) => r.url).filter(Boolean))];
    await job('images', { status: 'running', done: 0, total: all.length, message: '' });
    let done = 0, failed = 0; const bad = []; let stop = false;
    const touched = new Set();
    const queue = [...all];
    const worker = async () => {
      for (let url; (url = queue.shift());) {
        if (stop || ctl.signal.aborted) { stop = true; break; }
        try {
          const mine = await download(url);
          for (const [t, c] of [['product_images', 'url'], ['variants', 'image'], ['brands', 'logo'], ['brands', 'banner'], ['categories', 'image'], ['categories', 'banner']]) await db.run(`UPDATE ${t} SET ${c} = ? WHERE ${c} = ?`, [mine, url]);
          for (const r of await db.all('SELECT product_id FROM product_images WHERE url = ?', [mine])) touched.add(r.product_id);
        } catch (e) { if (ctl.signal.aborted) { stop = true; break; } failed++; if (bad.length < 5) bad.push(`${url.split('/').pop().slice(0, 40)} (${e.message})`); }
        if (++done % 10 === 0) await db.run('UPDATE jobs SET done = ?, message = ?, updated_at = ? WHERE k = ?', [done, `${failed} failed`, now(), 'images']); // keeps a Stop
      }
    };
    // the Stop button sets the job to "stopping"; every worker sees it within 2 seconds
    const watch = setInterval(async () => { try { if ((await db.val("SELECT status FROM jobs WHERE k = 'images'")) === 'stopping') stop = true; } catch { /* */ } }, 2000);
    try { await Promise.all([worker(), worker(), worker(), worker()]); } finally { clearInterval(watch); }
    for (const id of touched) await refreshProduct(id);
    await invalidate();
    await job('images', { status: stop ? 'stopped' : 'done', done, total: all.length, message: `${done - failed} copied, ${failed} failed${stop ? ` – stopped by you (${all.length - done} left; press Copy again to continue)` : ''}${bad.length ? ` – e.g. ${bad.join('; ')}` : ''}` });
  })().catch(async (e) => { console.error('copyImages', e); await job('images', { status: 'error', message: e.message }); }).finally(() => { running = false; });
  return true;
}

/** read logos (and banners) from the old Shopify store's brand pages */
export async function brandLogosFromShopify(base) {
  const site = String(base || setting('shopify_url') || '').replace(/\/$/, '');
  if (!/^https?:\/\//.test(site)) throw Object.assign(new Error('Enter your old store address, e.g. https://yamunadesistore.myshopify.com'), { status: 400 });
  const r = await fetch(`${site}/pages/brands`, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  const html = await r.text();
  if (/password/i.test(r.url) || /template-password/.test(html)) throw Object.assign(new Error('Your Shopify store is password-protected – remove the password for a minute (Online Store → Preferences) and try again.'), { status: 400 });
  const found = new Map();
  // <a ... href="/pages/brand/HANDLE" ...> ... <img src="//cdn.shopify.com/..."
  const re = /href="(?:https?:\/\/[^"]+)?\/pages\/brand\/([a-z0-9-]+)"[^>]*>([\s\S]{0,900}?)<\/a>/g;
  for (let m; (m = re.exec(html));) {
    const img = /<img[^>]+src="([^"]+)"/.exec(m[2]);
    if (img && !/logo-yamuna|yd-logo|placeholder/.test(img[1]) && !found.has(m[1])) found.set(m[1], img[1].replace(/&amp;/g, '&').replace(/^\/\//, 'https://').replace(/([?&])width=\d+/, '$1width=600'));
  }
  let n = 0;
  for (const [handle, logo] of found) n += (await db.run("UPDATE brands SET logo = ? WHERE handle = ? AND (logo IS NULL OR logo = '')", [logo, handle])).changes;
  await invalidate();
  return { found: found.size, updated: n };
}

// ---------- pictures uploaded as a .zip (downloaded on the owner's own computer, e.g. when the old site blocks servers) ----------
import zlib from 'node:zlib';
/** small .zip reader (stored + deflate, what Windows / PowerShell make); returns [{ name, data }] */
export function readZip(buf) {
  let e = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 70000); i--) if (buf.readUInt32LE(i) === 0x06054b50) { e = i; break; }
  if (e < 0) throw Object.assign(new Error('This is not a .zip file.'), { status: 400 });
  const count = buf.readUInt16LE(e + 10); let p = buf.readUInt32LE(e + 16);
  const out = [];
  for (let n = 0; n < count; n++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) break;
    const method = buf.readUInt16LE(p + 10), csize = buf.readUInt32LE(p + 20), nlen = buf.readUInt16LE(p + 28), xlen = buf.readUInt16LE(p + 30), clen = buf.readUInt16LE(p + 32), off = buf.readUInt32LE(p + 42);
    const name = buf.slice(p + 46, p + 46 + nlen).toString('utf8').replace(/\\/g, '/');
    p += 46 + nlen + xlen + clen;
    if (name.endsWith('/')) continue;
    const start = off + 30 + buf.readUInt16LE(off + 26) + buf.readUInt16LE(off + 28);
    const raw = buf.slice(start, start + csize);
    try { out.push({ name, data: method === 0 ? raw : method === 8 ? zlib.inflateRawSync(raw) : null }); } catch { /* broken entry */ }
  }
  return out.filter((f) => f.data);
}
const PIC_COLS = [['product_images', 'url'], ['variants', 'image'], ['brands', 'logo'], ['brands', 'banner'], ['categories', 'image'], ['categories', 'banner']];
/**
 * every picture in the zip replaces the outside link that ends with the same path
 * (e.g. 2025/01/abc.jpg ↔ https://old-site.com/wp-content/uploads/2025/01/abc.jpg). Runs in the background (job "images").
 */
export async function importPictureZip(buf) {
  if (running) throw Object.assign(new Error('A picture copy is running – wait until it is done or press Stop.'), { status: 409 });
  const files = readZip(buf).filter((f) => /\.(jpe?g|png|webp|gif|avif)$/i.test(f.name));
  if (!files.length) throw Object.assign(new Error('No pictures (.jpg .png .webp .gif) found in the zip.'), { status: 400 });
  running = true;
  (async () => {
    await job('images', { status: 'running', done: 0, total: files.length, message: 'From zip' });
    let done = 0, used = 0, unused = 0, same = 0, replaced = 0; const touched = new Set();
    const urlOf = (r) => `/files/${r.id}.${EXT[r.mime] || 'jpg'}`;
    const setUrl = async (from, to) => { for (const [t, c] of PIC_COLS) await db.run(`UPDATE ${t} SET ${c} = ? WHERE ${c} = ?`, [to, from]); for (const r of await db.all('SELECT product_id FROM product_images WHERE url = ?', [to])) touched.add(r.product_id); };
    for (const f of files) {
      const rel = f.name.replace(/^.*?(?:wp-content\/uploads\/|files\/|^)/, '').replace(/^\/+/, '');
      const hash = crypto.createHash('sha256').update(f.data).digest('hex');
      try {
        // the picture this path got last time (zip re-upload / replacement)
        const prev = await db.get('SELECT id, mime, hash FROM files WHERE source = ? ORDER BY created_at DESC LIMIT 1', [rel]);
        const urls = new Set();
        // full path first (2025/01/abc.jpg), then only the file name (pictures saved by a browser into one folder)
        for (const tail of [`/${rel}`, `/${rel.split('/').pop()}`]) {
          for (const [t, c] of PIC_COLS) for (const r of await db.all(`SELECT DISTINCT ${c} AS u FROM ${t} WHERE ${c} LIKE ? OR ${c} LIKE ?`, [`%${tail}`, `%${tail}?%`])) if (r.u && /^https?:/.test(r.u) && !r.u.includes('/files/')) urls.add(r.u);
          if (urls.size) break;
        }
        if (urls.size) {
          // outside links still waiting for this picture: reuse the copy we already have when it is the same picture
          const mine = prev && prev.hash === hash ? urlOf(prev) : (await saveFile({ filename: rel.split('/').pop(), data: f.data, source: rel, hash })).url;
          for (const u of urls) await setUrl(u, mine);
          used++;
        } else if (prev && prev.hash === hash) same++;            // same picture uploaded again → nothing changes
        else if (prev) {                                           // new picture for the same slot → replace, no extra image rows
          const mine = (await saveFile({ filename: rel.split('/').pop(), data: f.data, source: rel, hash })).url;
          const old = urlOf(prev);
          await setUrl(old, mine);
          const still = await db.get('SELECT 1 AS x FROM product_images WHERE url = ? UNION ALL SELECT 1 FROM variants WHERE image = ? LIMIT 1', [old, old]);
          if (!still) await deleteFileRow(prev.id).catch(() => {});
          replaced++;
        } else unused++;
      } catch (e) { console.error('[zip picture]', rel, e.message); unused++; }
      if (++done % 10 === 0) await db.run('UPDATE jobs SET done = ? , updated_at = ? WHERE k = ?', [done, now(), 'images']);
    }
    for (const id of touched) await refreshProduct(id);
    await invalidate();
    await job('images', { status: 'done', done, total: files.length, message: `From zip: ${used} pictures added${replaced ? `, ${replaced} replaced` : ''}${same ? `, ${same} already up to date` : ''}${unused ? `, ${unused} not used (no product links to them yet, or unreadable)` : ''}` });
  })().catch(async (e) => { console.error('importPictureZip', e); await job('images', { status: 'error', message: e.message }); }).finally(() => { running = false; });
  return { files: files.length };
}
