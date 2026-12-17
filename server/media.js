// Copies every outside picture (Shopify CDN etc.) into our own database, so the store never depends on Shopify again.
// Also fetches the brand logos from the old Shopify store's brand pages.
import { db, now } from './db.js';
import { saveFile } from './files.js';
import { setting, invalidate } from './store.js';
import { refreshProduct } from './products.js';
import { fetchImage } from './fetch-image.js';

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
