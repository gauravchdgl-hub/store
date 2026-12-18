// Desi Store – web server (Node.js, no framework).  Start: node server/index.js
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { config, ROOT } from './config.js';
import { connect, db } from './db.js';
import { migrate } from './schema.js';
import { seed } from './seed.js';
import { demoProducts } from './demo.js';
import { cdnBase, syncThemeToR2, themeOnCdn } from './r2move.js';
import { loadStore, visitorCountry, visitorRegion, ctxFor, setting, settings, version, siteHost, siteBase, domainSet, isTempHost } from './store.js';
let QR_CACHE = { url: '', svg: '' };
import { loadPage, layout, setHost } from './loaders.js';
import { getCustomer, getAdmin, cleanupSessions, startSession } from './auth.js';
import { getCart, saveCart, totals } from './cart.js';
import { handleShopApi, stripeWebhook } from './shop-api.js';
import { handleAdminApi } from './admin-api.js';
import { serveFile, serveRemote } from './files.js';
import { llmsTxt, robots, sitemapIndex, sitemapPart, feedRows, FEED_COLS, csvCell } from './seo.js';
import { esc, redirect, LRU, sha256, readJSON } from './util.js';
import { webhook17, pushWebhook, startTrackingJobs } from './tracking.js';
import { ensureEurope, startFxJobs } from './fx.js';
import { moveToDefaultDomain } from './domain.js';
import { applyEuText } from './eutext.js';
import { serveMcp, serverCard } from './mcp.js';
import { maintenanceOn, maintenancePage, launchSignup } from './launch.js';
import QRCode from 'qrcode';
import { startShipGlobalJobs } from './shipglobal.js';
import { paypalReturn, paypalWebhook, cashfreeReturn, cashfreeWebhook, cashfreePay } from './payments.js';
import { collect, startAnalyticsJobs } from './analytics.js';
import { invoiceHtml, invoicePdf, invoiceFileName } from './invoice.js';
import { als, loadDrafts, inPreview } from './preview.js';
import { whatsappWebhook } from './chat.js';
import { handleApiV1 } from './api-v1.js';
import { manifest as pwaManifest, SW, OFFLINE, assetLinks } from './pwa.js';
import { brandColor } from '../src/shared/brand.js';

async function main() {
// ---------- start-up: if anything fails, show the reason instead of a blank 503 ----------
let startError = null;
let ssr, manifest;
try {
  const dbu = config.databaseUrl;
  if (dbu && !/^mysql:\/\//.test(dbu) && !/^sqlite:/.test(dbu)) throw new Error(`DATABASE_URL must start with mysql://  (now it starts with "${dbu.slice(0, 12)}…"). Format: mysql://USER:PASSWORD@HOST:3306/DATABASE`);
  await connect();
  await migrate();
  await seed();
  await ensureEurope();
  try { await demoProducts(); } catch (e) { console.error('Demo products skipped:', e.message); }
  await loadStore();
  await moveToDefaultDomain().catch((e) => console.error('[domain]', e.message));
  await applyEuText().catch((e) => console.error('[eu-text]', e.message));
  if (!fs.existsSync(path.join(ROOT, 'dist', 'ssr.mjs'))) throw new Error('Build missing – the build command must be: npm run build');
  ssr = await import(path.join(ROOT, 'dist', 'ssr.mjs'));
  manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'public', 'build', 'manifest.json'), 'utf8'));
} catch (e) {
  startError = e;
  console.error('START-UP FAILED:', e);
}
if (startError) {
  const msg = String(startError.code ? `${startError.code}: ${startError.message}` : startError.message).replace(/:[^:@/]*@/, ':****@');
  http.createServer((req, res) => {
    res.writeHead(503, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(`<!doctype html><meta name="robots" content="noindex"><body style="font-family:system-ui;max-width:720px;margin:60px auto;padding:0 20px"><h1>Store is starting up – setup problem</h1><p>The app could not start. Reason:</p><pre style="background:#fee;padding:14px;border-radius:8px;white-space:pre-wrap">${msg.replace(/</g, '&lt;')}</pre><p>Fix it in Hostinger → Environment variables (DATABASE_URL, APP_SECRET) and press Redeploy.</p></body>`);
  }).listen(config.port, () => console.log('Setup-problem page on port', config.port));
} else {
setInterval(() => cleanupSessions().catch(() => {}), 6 * 3600 * 1000).unref();
startTrackingJobs();
startFxJobs();
syncThemeToR2().catch((e) => console.error('[r2] theme pictures', e.message));
startShipGlobalJobs();
startAnalyticsJobs();

// ---------- static files (theme pictures, css, js) with gzip/brotli kept in memory ----------
const TYPES = { '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8', '.map': 'application/json' };
const staticCache = new LRU(800, 24 * 3600 * 1000);
function sendCompressed(req, res, status, type, body, headers = {}) {
  const ae = String(req.headers['accept-encoding'] || '');
  const buf = Buffer.isBuffer(body) ? body : Buffer.from(body);
  const h = { 'Content-Type': type, Vary: 'Accept-Encoding', ...headers };
  if (buf.length > 1024 && /text|json|xml|javascript|svg/.test(type)) {
    if (ae.includes('br')) { const z = zlib.brotliCompressSync(buf, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } }); res.writeHead(status, { ...h, 'Content-Encoding': 'br', 'Content-Length': z.length }); return res.end(z); }
    if (ae.includes('gzip')) { const z = zlib.gzipSync(buf, { level: 6 }); res.writeHead(status, { ...h, 'Content-Encoding': 'gzip', 'Content-Length': z.length }); return res.end(z); }
  }
  res.writeHead(status, { ...h, 'Content-Length': buf.length });
  res.end(buf);
}
function serveStatic(req, res, urlPath) {
  const file = path.normalize(path.join(ROOT, 'public', decodeURIComponent(urlPath)));
  if (!file.startsWith(path.join(ROOT, 'public'))) return false;
  const ae = String(req.headers['accept-encoding'] || '');
  const enc = ae.includes('br') ? 'br' : ae.includes('gzip') ? 'gzip' : '';
  const key = `${file}:${enc}`;
  let hit = staticCache.get(key);
  if (!hit) {
    let st; try { st = fs.statSync(file); } catch { return false; }
    if (!st.isFile()) return false;
    const type = TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream';
    let data = fs.readFileSync(file), encoding = '';
    if (enc && /text|javascript|json|svg|xml/.test(type) && data.length > 1024) {
      data = enc === 'br' ? zlib.brotliCompressSync(data, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11 } }) : zlib.gzipSync(data, { level: 9 });
      encoding = enc;
    }
    hit = staticCache.set(key, { data, type, encoding, etag: `"${st.size.toString(36)}-${st.mtimeMs.toString(36)}"` });
  }
  if (req.headers['if-none-match'] === hit.etag) { res.writeHead(304); res.end(); return true; }
  // hashed build files never change; theme pictures (/t/) can be replaced (e.g. a new logo), so they revalidate daily
  const longCache = /^\/build\//.test(urlPath) && /[.-][a-z0-9]{8}\.(js|css)$/i.test(urlPath);
  res.writeHead(200, { 'Content-Type': hit.type, 'Content-Length': hit.data.length, ETag: hit.etag, Vary: 'Accept-Encoding', 'Cache-Control': longCache ? 'public, max-age=31536000, immutable' : /^\/t\//.test(urlPath) ? 'public, max-age=86400, stale-while-revalidate=604800' : 'public, max-age=3600', ...(hit.encoding ? { 'Content-Encoding': hit.encoding } : {}) });
  res.end(hit.data);
  return true;
}

// ---------- HTML shell ----------
function headTags(seo, s, lay) {
  const t = [];
  t.push(`<title>${esc(seo.title)}</title>`);
  if (seo.description) t.push(`<meta name="description" content="${esc(seo.description)}">`);
  if (seo.canonical && !seo.noindex) t.push(`<link rel="canonical" href="${esc(seo.canonical)}">`);
  if (seo.noindex) t.push('<meta name="robots" content="noindex,follow">');
  t.push(`<meta property="og:site_name" content="${esc(s.store_name)}"><meta property="og:locale" content="en_GB"><meta property="og:type" content="${seo.type || 'website'}"><meta property="og:title" content="${esc(seo.title)}">`);
  if (seo.description) t.push(`<meta property="og:description" content="${esc(seo.description)}">`);
  if (seo.canonical) t.push(`<meta property="og:url" content="${esc(seo.canonical)}">`);
  if (seo.image) t.push(`<meta property="og:image" content="${esc(seo.image)}"><meta name="twitter:card" content="summary_large_image">`);
  if (s.google_verification) t.push(`<meta name="google-site-verification" content="${esc(s.google_verification)}">`);
  if (s.bing_verification) t.push(`<meta name="msvalidate.01" content="${esc(s.bing_verification)}">`);
  for (const j of seo.jsonld || []) t.push(`<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`);
  // marketing tags (only when set in Admin → Marketing)
  if (s.gtm_id) t.push(`<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;f.parentNode.insertBefore(j,f)})(window,document,'script','dataLayer','${esc(s.gtm_id)}');</script>`);
  if (s.ga4_id || s.google_ads_id) t.push(`<script async src="https://www.googletagmanager.com/gtag/js?id=${esc(s.ga4_id || s.google_ads_id)}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());${s.ga4_id ? `gtag('config','${esc(s.ga4_id)}');` : ''}${s.google_ads_id ? `gtag('config','${esc(s.google_ads_id)}');` : ''}</script>`);
  if (s.meta_pixel_id) t.push(`<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${esc(s.meta_pixel_id)}');</script>`);
  if (s.head_html) t.push(s.head_html);
  return t.join('\n');
}
function page(req, res, status, state, seo) {
  const s = settings();
  state.cdn = cdnBase();
  state.cdnT = !!(state.cdn && themeOnCdn());
  const html = ssr.render(state);
  const bc = (k, d) => brandColor(s[k] || d);
  const colors = `:root{--yd-navy:${bc('color_navy', '#031B3D')};--ys-navy:${bc('color_navy', '#031B3D')};--yd-orange:${bc('color_orange', '#FF6B00')};--ys-orange:${bc('color_orange', '#FF6B00')};--yd-red:${bc('color_orange', '#FF6B00')};--yd-cream-2:${bc('color_cream', '#F7F9FC')};--yd-text:${bc('color_text', '#172033')}}html body .yd-news{background:${bc('color_navy', '#031B3D')}}`;
  const doc = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="preconnect" href="https://cdn.shopify.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&family=Manrope:wght@400;500;600;700;800&display=swap">
<meta name="ds-version" content="v15"><link rel="stylesheet" href="/t/theme.css?v=${manifest.css}"><style>${colors}</style>
<link rel="icon" href="${esc(s.favicon || '/t/yd-logo-icon-filled.png?v=ds2')}"><link rel="manifest" href="/manifest.webmanifest"><meta name="theme-color" content="${esc(bc('color_navy', '#031B3D'))}"><link rel="apple-touch-icon" href="/t/app-apple-180.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="${esc(s.app_short_name || s.store_name)}">${headTags(seo, s, state.layout)}
<link rel="modulepreload" href="/build/${manifest.shop}"><script>if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js',{scope:'/'}).catch(function(){});</script></head>
<body class="yd-body">${inPreview() ? '<div style="position:fixed;z-index:99999;left:50%;bottom:14px;transform:translateX(-50%);background:#111827;color:#fff;font:600 13px/1 Manrope,Arial,sans-serif;padding:10px 14px;border-radius:99px;box-shadow:0 6px 24px rgba(0,0,0,.25);display:flex;gap:10px;align-items:center" id="yd-preview-bar">● Preview – unpublished changes are shown <a href="?preview=0" style="color:#FDBA74">Exit</a></div>' : ''}${s.gtm_id ? `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${esc(s.gtm_id)}" height="0" width="0" style="display:none"></iframe></noscript>` : ''}<div id="root">${html}</div>
<script>window.__STATE__=${JSON.stringify(state).replace(/</g, '\\u003c')}</script><script type="module" src="/build/${manifest.shop}"></script>${s.body_html || ''}</body></html>`;
  sendCompressed(req, res, status, 'text/html; charset=utf-8', doc, { Link: '</llms.txt>; rel="describedby"; type="text/plain", </sitemap.xml>; rel="sitemap"; type="application/xml"', ...(inPreview() ? { 'X-Robots-Tag': 'noindex', 'Cache-Control': 'no-store' } : {}), 'Cache-Control': inPreview() ? 'no-store' : 'no-cache', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Frame-Options': 'SAMEORIGIN' });
}
function adminShell(req, res) {
  const doc = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Admin · ${esc(setting('store_name'))}</title><link rel="icon" href="${esc(setting('favicon') || '/t/yd-logo-icon-filled.png?v=ds2')}"><link rel="manifest" href="/admin/manifest.webmanifest"><meta name="theme-color" content="#071B41"><link rel="apple-touch-icon" href="/t/admin-192.png"><meta name="apple-mobile-web-app-capable" content="yes"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&family=Manrope:wght@400;500;600;700;800&display=swap"><link rel="stylesheet" href="/build/${manifest.admincss}"></head><body><div id="admin"></div><script type="module" src="/build/${manifest.admin}"></script></body></html>`;
  sendCompressed(req, res, 200, 'text/html; charset=utf-8', doc, { 'Cache-Control': 'no-store', 'X-Frame-Options': 'DENY' });
}

// ---------- redirects (old Shopify URLs etc.) ----------
async function firebaseProxy(req, res) {
  const project = setting('firebase_project_id');
  if (!project) { res.writeHead(404); return res.end(); }
  try {
    const r = await fetch(`https://${project}.firebaseapp.com${req.url}`, { method: req.method === 'HEAD' ? 'HEAD' : 'GET', headers: { 'user-agent': req.headers['user-agent'] || '', accept: req.headers.accept || '*/*' }, redirect: 'manual' });
    const h = {};
    for (const k of ['content-type', 'cache-control', 'location']) { const v = r.headers.get(k); if (v) h[k] = v; }
    res.writeHead(r.status, h);
    res.end(req.method === 'HEAD' ? undefined : Buffer.from(await r.arrayBuffer()));
  } catch (e) { res.writeHead(502, { 'Content-Type': 'text/plain' }); res.end('Sign-in helper not reachable'); }
}

const SHOPIFY_PATHS = [[/^\/collections\/[^/]+\/products\/([^/]+)$/, '/products/$1'], [/^\/collections\/vendors$/, '/pages/brands'], [/^\/pages\/account$/, '/account'], [/^\/account\/orders(\/.*)?$/, '/account#orders'], [/^\/account\/addresses(\/.*)?$/, '/account#addresses'], [/^\/blogs\/[^/]+.*$/, '/']];
async function findRedirect(p) {
  const r = await db.get('SELECT to_path, code FROM redirects WHERE from_path = ?', [p.slice(0, 190)]);
  if (r) return r;
  for (const [re, to] of SHOPIFY_PATHS) if (re.test(p)) return { to_path: p.replace(re, to), code: 301 };
  return null;
}

// admin preview: drafts are shown to a signed-in admin who opened the store with ?preview=1
async function handle(req, res) {
  const pv = /(?:^|[?&])preview=([01])/.exec(req.url || '');
  const ck = /(?:^|;\s*)yd_pv=1/.test(req.headers.cookie || '');
  if (pv || ck) {
    const admin = await getAdmin(req);
    if (admin && pv?.[1] === '0') res.setHeader('Set-Cookie', 'yd_pv=; Path=/; Max-Age=0; SameSite=Lax');
    else if (admin) {
      if (pv?.[1] === '1' && !ck) res.setHeader('Set-Cookie', 'yd_pv=1; Path=/; HttpOnly; SameSite=Lax');
      return als.run({ drafts: await loadDrafts() }, () => handleRequest(req, res));
    }
  }
  return handleRequest(req, res);
}
async function handleRequest(req, res) {
  const u = new URL(req.url, 'http://x');
  let p = u.pathname;
  const query = Object.fromEntries(u.searchParams);
  if (req.headers.host) setHost(`${String(req.headers['x-forwarded-proto'] || (req.socket.encrypted ? 'https' : 'http')).split(',')[0]}://${req.headers.host}`);
  // security headers on every answer; HTTPS + one host (www / non-www) in production
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(self), payment=(self "https://checkout.stripe.com" "https://www.paypal.com" "https://sdk.cashfree.com" "https://payments.cashfree.com" "https://sandbox.cashfree.com")');
  if (config.isProd) {
    const proto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim();
    const want = siteHost();
    const host = String(req.headers.host || '').toLowerCase();
    // www ↔ bare domain, and any earlier domain of the store (Admin → Change domain) → the current one
    const oldDomain = want && host !== want && String(setting('old_domains') || '').split(',').map((d) => d.trim().toLowerCase()).filter(Boolean)
      .some((d) => host === d || host === `www.${d}`);
    // the temporary Hostinger address → the real domain (admin, API and webhooks stay reachable there, in case the domain is not ready)
    const tempHost = domainSet() && want && host !== want && isTempHost(host) && !isTempHost(want) && !/^\/(admin|api|hooks|stripe|paypal|cashfree)(\/|$)/.test(p);
    const otherWww = want && (host === `www.${want}` || want === `www.${host}` || oldDomain || tempHost);
    const isHook = p.startsWith('/hooks/') || p.startsWith('/stripe/') || p === '/paypal/webhook' || p === '/cashfree/webhook';
    // http → https here only with FORCE_HTTPS=1 (normally Hostinger's own "Force HTTPS" does it – two redirects could loop)
    if (!isHook && ((proto === 'http' && process.env.FORCE_HTTPS === '1') || otherWww) && ['GET', 'HEAD'].includes(req.method)) return redirect(res, `https://${otherWww ? want : host}${req.url}`, 301);
    if (proto === 'https') res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  if (p.length > 1 && p.endsWith('/')) return redirect(res, p.replace(/\/+$/, '') + u.search, 301);
  if (p.startsWith('/t/') || p.startsWith('/build/')) { if (serveStatic(req, res, p)) return; res.writeHead(404); return res.end(); }
  // QR code of the store's own address (footer) – follows "Change domain" automatically
  if (p === '/qr.svg') {
    const url = `${siteBase() || `https://${req.headers.host}`}/`;
    if (QR_CACHE.url !== url) QR_CACHE = { url, svg: await QRCode.toString(url, { type: 'svg', margin: 1, errorCorrectionLevel: 'M' }) };
    res.writeHead(200, { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=3600' });
    return res.end(QR_CACHE.svg);
  }
  if (p.startsWith('/files/')) return serveFile(res, p.slice(7), query.w);
  if (p === '/img') return serveRemote(res, query.u, query.w);
  // installable apps (PWA)
  if (p === '/manifest.webmanifest' || p === '/admin/manifest.webmanifest') { res.writeHead(200, { 'Content-Type': 'application/manifest+json', 'Cache-Control': 'public, max-age=3600' }); return res.end(JSON.stringify(pwaManifest(p.startsWith('/admin') ? 'admin' : 'store'))); }
  if (p === '/sw.js') { res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-cache', 'Service-Worker-Allowed': '/' }); return res.end(SW); }
  if (p === '/offline.html') { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); return res.end(OFFLINE(esc(setting('store_name')))); }
  if (p === '/.well-known/assetlinks.json') { res.writeHead(200, { 'Content-Type': 'application/json' }); return res.end(JSON.stringify(assetLinks())); }
  // coupon links (/discount/SAVE10?redirect=/cart) put the code on the cart
  if (/^\/discount\/[^/]+$/.test(p)) {
    const cart = await getCart(req, res, true);
    cart.code = decodeURIComponent(p.slice(10)).trim().toUpperCase().slice(0, 40);
    await saveCart(cart);
    return redirect(res, /^\/[^/]/.test(query.redirect || '') ? query.redirect : '/cart', 302);
  }
  // AI agents asking for Markdown get the shop summary instead of HTML
  if ((p === '/' || p === '/index.md') && req.method === 'GET' && (p === '/index.md' || /text\/markdown/i.test(String(req.headers.accept || '')))) return sendCompressed(req, res, 200, 'text/markdown; charset=utf-8', await llmsTxt(), { 'Cache-Control': 'public, max-age=3600', Vary: 'Accept' });
  if (p === '/.well-known/mcp/server-card.json' || p === '/.well-known/mcp.json') return sendCompressed(req, res, 200, 'application/json; charset=utf-8', JSON.stringify(serverCard(), null, 1), { 'Cache-Control': 'public, max-age=3600', 'Access-Control-Allow-Origin': '*' });
  if (p === '/mcp') return serveMcp(req, res, readJSON);
  if (p === '/llms.txt') return sendCompressed(req, res, 200, 'text/plain; charset=utf-8', await llmsTxt(), { 'Cache-Control': 'public, max-age=3600' });
  if (p === '/robots.txt') return sendCompressed(req, res, 200, 'text/plain; charset=utf-8', robots(), { 'Cache-Control': 'public, max-age=3600' });
  if (p === '/sitemap.xml') return sendCompressed(req, res, 200, 'application/xml; charset=utf-8', await sitemapIndex(), { 'Cache-Control': 'public, max-age=3600' });
  let m = p.match(/^\/sitemap-([a-z0-9-]+)\.xml$/);
  if (m) { const x = await sitemapPart(m[1]); if (x) return sendCompressed(req, res, 200, 'application/xml; charset=utf-8', x, { 'Cache-Control': 'public, max-age=3600' }); }
  if ((m = p.match(/^\/feeds\/(meta|google)\.(csv|tsv)$/))) {
    const sep = m[2] === 'tsv' ? '\t' : ',';
    res.writeHead(200, { 'Content-Type': `text/${m[2] === 'tsv' ? 'tab-separated-values' : 'csv'}; charset=utf-8`, 'Cache-Control': 'public, max-age=1800' });
    res.write(FEED_COLS.join(sep) + '\n');
    for await (const row of feedRows(query.country)) res.write(FEED_COLS.map((c) => (sep === ',' ? csvCell(row[c]) : String(row[c] ?? '').replace(/[\t\n\r]/g, ' '))).join(sep) + '\n');
    return res.end();
  }
  if (p === '/stripe/webhook' && req.method === 'POST') return stripeWebhook(req, res);
  if (p === '/paypal/webhook' && req.method === 'POST') return paypalWebhook(req, res);
  if (p === '/paypal/return' && req.method === 'GET') return paypalReturn(req, res, query);
  if (p === '/cashfree/webhook' && req.method === 'POST') return cashfreeWebhook(req, res);
  if (p === '/cashfree/return' && req.method === 'GET') return cashfreeReturn(req, res, query);
  if (p === '/cashfree/pay' && req.method === 'GET') return cashfreePay(req, res, query);
  if (p === '/a' && req.method === 'POST') return collect(req, res);
  if (p === '/account/magic') {
    // one-time sign-in link from the "forgot / reset" e-mail
    const k = `reset:${sha256(String(query.t || ''))}`;
    const r = await db.get('SELECT * FROM otp_codes WHERE k = ?', [k]);
    if (r) await db.run('DELETE FROM otp_codes WHERE k = ?', [k]);
    if (!r || r.expires_at < new Date().toISOString().slice(0, 19).replace('T', ' ')) return redirect(res, '/account/login?expired=1');
    await startSession(res, 'customer', Number(r.code_hash), 60);
    return redirect(res, '/account');
  }
  // invoice for the customer (the long order token is the key, like the order page)
  if ((m = p.match(/^\/invoice\/([A-Za-z0-9_-]{20,})(\.pdf)?$/))) {
    const o = await db.get('SELECT * FROM orders WHERE token = ?', [m[1]]);
    if (!o) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Not found'); }
    if (m[2]) { const pdf = await invoicePdf(o); res.writeHead(200, { 'Content-Type': 'application/pdf', 'Content-Disposition': `${query.dl ? 'attachment' : 'inline'}; filename="${invoiceFileName(o)}"`, 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' }); return res.end(pdf); }
    const html = await invoiceHtml(o, { pdfUrl: `/invoice/${o.token}.pdf?dl=1`, autoPrint: query.print === '1' });
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' });
    return res.end(html);
  }
  if (p === '/hooks/17track' && req.method === 'POST') return webhook17(req, res);
  if (p === '/hooks/tracking' && req.method === 'POST') return pushWebhook(req, res);
  if (p === '/hooks/whatsapp') return whatsappWebhook(req, res, query);
  // coming-soon landing page: sign-up form
  if (p === '/launch/signup' && req.method === 'POST') {
    try { const r = await launchSignup(await readJSON(req), req); res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); return res.end(JSON.stringify(r)); }
    catch (e) { res.writeHead(e.status || 400, { 'Content-Type': 'application/json' }); return res.end(JSON.stringify({ error: e.message })); }
  }
  if (p === '/launch/preview') return sendCompressed(req, res, 200, 'text/html; charset=utf-8', maintenancePage(), { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' });
  // coming-soon / maintenance mode: everyone except signed-in admins sees the landing page (admin, webhooks, pictures keep working)
  if (maintenanceOn() && p !== '/admin' && !p.startsWith('/admin/') && !p.startsWith('/api/admin/') && !p.startsWith('/__/') && !(await getAdmin(req))) {
    const head = { 'Cache-Control': 'no-store', 'Retry-After': '3600', 'X-Robots-Tag': 'noindex' };
    if (p.startsWith('/api/')) { res.writeHead(503, { ...head, 'Content-Type': 'application/json' }); return res.end(JSON.stringify({ error: 'The shop opens soon.' })); }
    return sendCompressed(req, res, 503, 'text/html; charset=utf-8', maintenancePage(), head);
  }
  if (p === '/api/v1' || p.startsWith('/api/v1/')) return handleApiV1(req, res, p.slice(7), query);
  if (p.startsWith('/api/admin/')) return handleAdminApi(req, res, p.slice(10), query);
  if (p.startsWith('/api/')) return handleShopApi(req, res, p.slice(4), query);
  if (p === '/admin' || p.startsWith('/admin/')) return adminShell(req, res);
  // Firebase sign-in helper on our own domain, so the Google sign-in window shows desistore.eu
  // (set authDomain = your domain in Admin → Settings → Login, and add https://<domain>/__/auth/handler as a redirect URI in Google Cloud)
  if (p.startsWith('/__/auth/') || p.startsWith('/__/firebase/')) return firebaseProxy(req, res);
  if (p === '/favicon.ico') return redirect(res, setting('favicon') || '/t/yd-logo-icon-filled.png?v=ds2', 302);
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }

  // storefront page (server-rendered React)
  const country = visitorCountry(req);
  const ctx = ctxFor(country, visitorRegion(req, country));
  const [user, admin] = await Promise.all([getCustomer(req), getAdmin(req)]);
  const data = await loadPage(p, query, ctx, admin ? { ...(user || {}), admin: true } : user);
  if (data.status === 404) { const r = await findRedirect(p); if (r) return redirect(res, r.to_path, r.code); }
  if ((p === '/account' && !user) || ((p === '/account/login' || p === '/account/register') && user)) return redirect(res, user ? '/account' : '/account/login');
  const cart = await getCart(req, res);
  const lay = await layout(ctx, user, cart.items.reduce((s2, x) => s2 + x.q, 0));
  page(req, res, data.status || 200, { layout: lay, page: data, path: p, query, v: version }, data.seo);
}

const server = http.createServer((req, res) => {
  handle(req, res).catch((e) => {
    console.error(new Date().toISOString(), req.method, req.url, e);
    if (!res.headersSent) { res.writeHead(500, { 'Content-Type': 'text/html; charset=utf-8' }); res.end('<h1>Sorry, something went wrong.</h1><p>Please try again in a moment.</p>'); }
    else if (!res.writableEnded) res.end(); // never leave a request hanging
  });
});
server.keepAliveTimeout = 65000;
server.listen(config.port, () => console.log(`${setting('store_name')} running on http://localhost:${config.port}  (database: ${config.databaseUrl.startsWith('mysql') ? 'MySQL' : 'SQLite'})`));
process.on('unhandledRejection', (e) => console.error('unhandled', e));
}
}

main().catch((e) => { console.error('START-UP FAILED:', e); });
