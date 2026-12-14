// Installable apps (PWA): the store app ("Add to home screen" / install) and the admin app for staff.
// Android Play Store: package the store URL with PWABuilder / Bubblewrap (TWA) and paste the
// assetlinks JSON it gives you into Settings → Apps; it is served at /.well-known/assetlinks.json.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { settings, setting } from './store.js';
import { brandColor } from '../src/shared/brand.js';

// App screenshots: drop PNG/JPG/WebP files into public/t/screenshots/ and they appear in the
// manifest automatically (sorted by file name). Size is read from the file itself; portrait =
// phone ("narrow"), landscape = desktop ("wide"). The file name becomes the label (home-mobile.png → "Home mobile").
const SHOTS_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 't', 'screenshots');
const SHOT_TYPES = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };
let shotCache = { at: 0, list: [] };

function imageSize(buf) {
  if (buf.length > 24 && buf.readUInt32BE(0) === 0x89504e47) return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
  if (buf.length > 4 && buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) { i++; continue; }
      const m = buf[i + 1], len = buf.readUInt16BE(i + 2);
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return [buf.readUInt16BE(i + 7), buf.readUInt16BE(i + 5)];
      i += 2 + len;
    }
  }
  if (buf.length > 30 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
    const kind = buf.toString('ascii', 12, 16);
    if (kind === 'VP8X') return [1 + buf.readUIntLE(24, 3), 1 + buf.readUIntLE(27, 3)];
    if (kind === 'VP8L') { const b = buf.readUInt32LE(21); return [1 + (b & 0x3fff), 1 + ((b >> 14) & 0x3fff)]; }
    if (kind === 'VP8 ') return [buf.readUInt16LE(26) & 0x3fff, buf.readUInt16LE(28) & 0x3fff];
  }
  return null;
}

function screenshots() {
  if (Date.now() - shotCache.at < 60000) return shotCache.list;
  const list = [];
  try {
    for (const f of fs.readdirSync(SHOTS_DIR).sort()) {
      const type = SHOT_TYPES[path.extname(f).toLowerCase()];
      if (!type) continue;
      const fd = fs.openSync(path.join(SHOTS_DIR, f), 'r'), buf = Buffer.alloc(65536);
      const n = fs.readSync(fd, buf, 0, buf.length, 0); fs.closeSync(fd);
      const size = imageSize(buf.subarray(0, n));
      if (!size || !size[0] || !size[1]) continue;
      const v = Math.round(fs.statSync(path.join(SHOTS_DIR, f)).mtimeMs / 1000);
      const label = path.basename(f, path.extname(f)).replace(/^\d+[-_ ]*/, '').replace(/[-_]+/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
      list.push({ src: `/t/screenshots/${encodeURIComponent(f)}?v=${v}`, sizes: `${size[0]}x${size[1]}`, type, form_factor: size[0] > size[1] ? 'wide' : 'narrow', label });
    }
  } catch {}
  shotCache = { at: Date.now(), list };
  return list;
}

export function manifest(kind = 'store') {
  const s = settings();
  const admin = kind === 'admin';
  return {
    id: admin ? '/admin' : '/', lang: 'en', dir: 'ltr', name: admin ? `${s.store_name} Admin` : s.store_name, short_name: admin ? 'Store Admin' : (s.app_short_name || 'Desi Store'),
    description: admin ? 'Orders, customers, chat and sales on the go' : (s.store_tagline || ''),
    start_url: admin ? '/admin?source=app' : '/?utm_source=app&utm_medium=pwa', scope: admin ? '/admin' : '/', display: 'standalone', orientation: 'portrait',
    background_color: '#ffffff', theme_color: admin ? '#031B3D' : brandColor(s.color_navy || '#031B3D'), categories: admin ? ['business', 'productivity'] : ['shopping', 'food'],
    icons: admin
      ? [{ src: '/t/admin-192.png', sizes: '192x192', type: 'image/png' }, { src: '/t/admin-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }]
      : [{ src: '/t/app-192.png?v=ds2', sizes: '192x192', type: 'image/png' }, { src: '/t/app-512.png?v=ds2', sizes: '512x512', type: 'image/png' }, { src: '/t/app-maskable-512.png?v=ds2', sizes: '512x512', type: 'image/png', purpose: 'maskable' }],
    shortcuts: admin
      ? [{ name: 'Orders', url: '/admin/orders' }, { name: 'Inbox', url: '/admin/inbox' }, { name: 'Products', url: '/admin/products' }]
      : [{ name: 'My orders', url: '/account#orders' }, { name: 'Offers', url: '/collections/all?sort=best-selling' }, { name: 'Cart', url: '/cart' }],
    ...(admin ? {} : (() => { const shots = screenshots(); return shots.length ? { screenshots: shots } : {}; })()),
  };
}

// cache only versioned files; pages always come fresh from the server (prices, stock, cart)
export const SW = `const V='ds-v13';const OFF='/offline.html';
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll([OFF,'/t/app-192.png?v=ds2'])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
if(u.pathname.startsWith('/build/')||u.pathname.startsWith('/t/')){e.respondWith(caches.match(r).then(h=>h||fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(x=>x.put(r,c))}return res})));return}
if(r.mode==='navigate'){e.respondWith(fetch(r).catch(()=>caches.match(OFF)))}});`;

export const OFFLINE = (name) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Offline – ${name}</title><style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;font-family:Manrope,Arial,sans-serif;background:#FFF8EF;color:#071B41;text-align:center;padding:20px}img{width:96px}button{margin-top:16px;border:0;background:#F36A0A;color:#fff;font-weight:700;padding:12px 22px;border-radius:10px;font-size:15px}</style></head><body><div><img src="/t/app-192.png" alt=""><h1>You are offline</h1><p>Please check your internet connection.</p><button onclick="location.reload()">Try again</button></div></body></html>`;

export const assetLinks = () => { try { const j = JSON.parse(setting('android_assetlinks', '') || '[]'); return Array.isArray(j) ? j : []; } catch { return []; } };
