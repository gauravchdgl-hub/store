// Uploaded pictures live in the database, so they survive every redeploy and are part of every DB backup.
// If the optional "sharp" package is installed they are shrunk + converted to WebP on upload and resized on request.
import crypto from 'node:crypto';
import { db, now } from './db.js';
import { fail, LRU } from './util.js';
import { fetchImage } from './fetch-image.js';
import { r2Enabled, r2Key, r2Put, r2Get, SIZE_W, r2SizeKey, r2AllKeys, r2Delete } from './r2.js';
export const EXT_OF = (mime) => OK[mime] || 'bin';

let sharp = null;
import('sharp').then((m) => { sharp = m.default; }).catch(() => { /* optional */ });
const OK = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/svg+xml': 'svg', 'image/avif': 'avif', 'image/x-icon': 'ico', 'image/vnd.microsoft.icon': 'ico' };
const sniff = (b) => (b[0] === 0xff && b[1] === 0xd8 ? 'image/jpeg' : b[0] === 0x89 && b[1] === 0x50 ? 'image/png' : b.slice(8, 12).toString() === 'WEBP' ? 'image/webp' : b.slice(0, 3).toString() === 'GIF' ? 'image/gif' : /<svg[\s>]/i.test(b.slice(0, 500).toString()) ? 'image/svg+xml' : b.slice(4, 12).toString().includes('ftypavif') ? 'image/avif' : b[0] === 0 && b[1] === 0 && b[2] === 1 ? 'image/x-icon' : null);

/** puts the smaller WebP copies of a picture into R2; 1 = done (or not needed), 0 = could not make them */
export async function makeSizes(id, data, mime) {
  if (['image/svg+xml', 'image/gif', 'image/x-icon', 'image/vnd.microsoft.icon'].includes(mime)) return 1; // served as they are
  if (!sharp) return 0;
  for (const w of SIZE_W) {
    const b = await sharp(data).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
    await r2Put(r2SizeKey(id, w), b, 'image/webp');
  }
  return 1;
}
export async function saveFile(f) {
  let mime = sniff(f.data);
  if (!mime || !OK[mime]) fail(400, `${f.filename}: only JPG, PNG, WEBP, GIF, SVG or ICO pictures.`);
  let data = f.data;
  if (mime === 'image/svg+xml' && /<script|on\w+=|javascript:/i.test(data.toString())) fail(400, 'This SVG contains scripts and cannot be used.');
  if (sharp && ['image/jpeg', 'image/png'].includes(mime) && data.length > 60000) {
    try { data = await sharp(data).rotate().resize({ width: 2400, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer(); mime = 'image/webp'; } catch { /* keep original */ }
  }
  const id = f.id || crypto.randomBytes(9).toString('base64url');
  const src = f.source ? { source: String(f.source).slice(0, 300), hash: f.hash || null } : {};
  if (r2Enabled()) {
    // picture → Cloudflare R2; the database keeps only the record
    await r2Put(r2Key(id, OK[mime]), data, mime);
    const sizes = await makeSizes(id, data, mime).catch((e) => { console.error('[r2] sizes', id, e.message); return 0; });
    await db.insert('files', { id, name: f.filename.slice(0, 250), mime, size: data.length, data: Buffer.alloc(0), storage: 'r2', sizes, created_at: now(), ...src });
  } else {
    await db.insert('files', { id, name: f.filename.slice(0, 250), mime, size: data.length, data, created_at: now(), ...src });
  }
  return { url: `/files/${id}.${OK[mime]}`, name: f.filename, size: data.length };
}

/** removes a picture that nothing uses any more (database row + its R2 objects) */
export async function deleteFileRow(id) {
  const row = await db.get('SELECT mime, storage FROM files WHERE id = ?', [id]);
  if (!row) return;
  if (row.storage === 'r2' && r2Enabled()) await r2Delete(r2AllKeys(id, OK[row.mime])).catch(() => {});
  await db.run('DELETE FROM files WHERE id = ?', [id]);
}

const mem = new LRU(300, 60 * 60 * 1000);
export async function serveFile(res, idWithExt, w) {
  const id = idWithExt.replace(/\.[a-z]+$/, '');
  const width = Math.min(2400, Math.max(0, Number(w) || 0));
  const key = `${id}:${width}`;
  let hit = mem.get(key);
  if (!hit) {
    const row = await db.get('SELECT mime, storage, data FROM files WHERE id = ?', [id]);
    if (!row) { res.writeHead(404); return res.end(); }
    let data = row.storage === 'r2' ? await r2Get(r2Key(id, OK[row.mime])).catch((e) => { console.error('[r2] read', id, e.message); return null; }) : Buffer.from(row.data);
    if (!data) { res.writeHead(row.storage === 'r2' ? 503 : 404, { 'Cache-Control': 'no-store' }); return res.end(); }
    let mime = row.mime;
    if (sharp && width && !['image/svg+xml', 'image/gif', 'image/x-icon'].includes(mime)) {
      try { data = await sharp(data).resize({ width, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer(); mime = 'image/webp'; } catch { /* original */ }
    }
    hit = mem.set(key, { data, mime, store: row.storage === 'r2' ? 'r2' : 'database' });
  }
  res.writeHead(200, { 'Content-Type': hit.mime, 'Content-Length': hit.data.length, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff', 'X-Storage': hit.store || 'database', ...(hit.mime === 'image/svg+xml' ? { 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'" } : {}) });
  res.end(hit.data);
}

// ---------- /img?u=<outside picture URL>&w=<width> ----------
// First visit downloads the picture once, keeps it in our database (as WebP) and from then on serves it
// from our own domain, resized + compressed for the requested width. If the download fails the browser
// is sent to the original address, so the picture still shows.
const SIZES = [80, 120, 160, 200, 300, 400, 500, 600, 800, 1000, 1200, 1400, 1600, 2000, 2400];
const bucket = (w) => SIZES.find((x) => x >= (Number(w) || 0)) || 2400;
const failed = new LRU(2000, 10 * 60 * 1000);
const busy = new Map();
const known = new LRU(5000, 24 * 60 * 60 * 1000);

let hosts = null, hostsAt = 0;
export const resetImageHosts = () => { hosts = null; };
async function allowedHosts() {
  if (hosts && Date.now() - hostsAt < 10 * 60 * 1000) return hosts;
  const set = new Set(String(process.env.IMG_PROXY_HOSTS || '').split(',').map((x) => x.trim()).filter(Boolean));
  const q = [
    "SELECT DISTINCT url AS u FROM product_images WHERE url LIKE 'http%'", "SELECT DISTINCT image AS u FROM variants WHERE image LIKE 'http%'",
    "SELECT DISTINCT logo AS u FROM brands WHERE logo LIKE 'http%'", "SELECT DISTINCT banner AS u FROM brands WHERE banner LIKE 'http%'",
    "SELECT DISTINCT image AS u FROM categories WHERE image LIKE 'http%'", "SELECT DISTINCT banner AS u FROM categories WHERE banner LIKE 'http%'",
  ];
  for (const sql of q) for (const r of await db.all(sql).catch(() => [])) { try { set.add(new URL(r.u).hostname); } catch { /* bad url */ } }
  hosts = set; hostsAt = Date.now();
  return hosts;
}

export async function serveRemote(res, u, w) {
  u = String(u || '').trim();
  if (u.startsWith('//')) u = `https:${u}`;
  if (!/^https?:\/\/[^/]/i.test(u) || u.length > 1500) { res.writeHead(404); return res.end(); }
  const id = `r${crypto.createHash('sha256').update(u).digest('base64url').slice(0, 24)}`;
  const width = bucket(w || 1200);
  if (!known.get(id)) {
    if (!Number(await db.val('SELECT COUNT(*) FROM files WHERE id = ?', [id]))) {
      // Admin → Import → Picture downloads OFF: no new downloads, the browser loads the original
      if ((await db.val("SELECT v FROM settings WHERE k = 'pictures_download'")) === '0') { res.writeHead(302, { Location: u, 'Cache-Control': 'no-store' }); return res.end(); }
      // only websites our own catalog already points to (stops strangers using us as a free image host)
      if (!(await allowedHosts()).has(new URL(u).hostname)) { res.writeHead(302, { Location: u, 'Cache-Control': 'public, max-age=600' }); return res.end(); }
      if (failed.get(id)) { res.writeHead(302, { Location: u, 'Cache-Control': 'public, max-age=600' }); return res.end(); }
      try {
        if (!busy.has(id)) busy.set(id, (async () => { const { data, name } = await fetchImage(u); await saveFile({ id, filename: `[web] ${name}`, data }).catch((e) => { if (!/duplicate|unique/i.test(e.message)) throw e; }); })().finally(() => busy.delete(id)));
        await busy.get(id);
      } catch (e) {
        failed.set(id, 1);
        console.warn('img proxy:', u.slice(0, 120), e.message);
        res.writeHead(302, { Location: u, 'Cache-Control': 'public, max-age=600' }); return res.end();
      }
    }
    known.set(id, 1);
  }
  return serveFile(res, id, width);
}
