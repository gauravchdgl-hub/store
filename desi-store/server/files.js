// Uploaded pictures live in the database, so they survive every redeploy and are part of every DB backup.
// If the optional "sharp" package is installed they are shrunk + converted to WebP on upload and resized on request.
import crypto from 'node:crypto';
import { db, now } from './db.js';
import { fail, LRU } from './util.js';

let sharp = null;
import('sharp').then((m) => { sharp = m.default; }).catch(() => { /* optional */ });
const OK = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/svg+xml': 'svg', 'image/avif': 'avif', 'image/x-icon': 'ico', 'image/vnd.microsoft.icon': 'ico' };
const sniff = (b) => (b[0] === 0xff && b[1] === 0xd8 ? 'image/jpeg' : b[0] === 0x89 && b[1] === 0x50 ? 'image/png' : b.slice(8, 12).toString() === 'WEBP' ? 'image/webp' : b.slice(0, 3).toString() === 'GIF' ? 'image/gif' : /<svg[\s>]/i.test(b.slice(0, 500).toString()) ? 'image/svg+xml' : b.slice(4, 12).toString().includes('ftypavif') ? 'image/avif' : b[0] === 0 && b[1] === 0 && b[2] === 1 ? 'image/x-icon' : null);

export async function saveFile(f) {
  let mime = sniff(f.data);
  if (!mime || !OK[mime]) fail(400, `${f.filename}: only JPG, PNG, WEBP, GIF, SVG or ICO pictures.`);
  let data = f.data;
  if (mime === 'image/svg+xml' && /<script|on\w+=|javascript:/i.test(data.toString())) fail(400, 'This SVG contains scripts and cannot be used.');
  if (sharp && ['image/jpeg', 'image/png'].includes(mime) && data.length > 60000) {
    try { data = await sharp(data).rotate().resize({ width: 2400, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer(); mime = 'image/webp'; } catch { /* keep original */ }
  }
  const id = crypto.randomBytes(9).toString('base64url');
  await db.insert('files', { id, name: f.filename.slice(0, 250), mime, size: data.length, data, created_at: now() });
  return { url: `/files/${id}.${OK[mime]}`, name: f.filename, size: data.length };
}

const mem = new LRU(300, 60 * 60 * 1000);
export async function serveFile(res, idWithExt, w) {
  const id = idWithExt.replace(/\.[a-z]+$/, '');
  const width = Math.min(2400, Math.max(0, Number(w) || 0));
  const key = `${id}:${width}`;
  let hit = mem.get(key);
  if (!hit) {
    const row = await db.get('SELECT mime, data FROM files WHERE id = ?', [id]);
    if (!row) { res.writeHead(404); return res.end(); }
    let data = Buffer.from(row.data), mime = row.mime;
    if (sharp && width && !['image/svg+xml', 'image/gif', 'image/x-icon'].includes(mime)) {
      try { data = await sharp(data).resize({ width, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer(); mime = 'image/webp'; } catch { /* original */ }
    }
    hit = mem.set(key, { data, mime });
  }
  res.writeHead(200, { 'Content-Type': hit.mime, 'Content-Length': hit.data.length, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff', ...(hit.mime === 'image/svg+xml' ? { 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'" } : {}) });
  res.end(hit.data);
}
