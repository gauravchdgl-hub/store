import WEBP from './webp.json';
let CDN = ''; let CDN_T = false; // set by setCdn() below
/** theme picture by file name (uses the small .webp copy when there is one) */
// ?v= makes browsers fetch pictures again after a brand change
export const asset = (f) => `${CDN_T ? CDN : ''}/t/${WEBP[f] || f}?v=ds11`;
/** picture from settings/admin: ignore Shopify-only references (shopify://…) */
export const pic = (u) => (u && (/^https?:\/\//.test(u) || u.startsWith('/')) ? u : '');
/** resized picture URL, always on our own domain:
 *  /files/… resizes itself; any outside picture (Shopify CDN, old WordPress, …) goes through /img,
 *  which copies it once and serves a small WebP for the width asked */
// public CDN address for pictures (Cloudflare R2 custom domain), set from the page state when switched on in the admin
export const setCdn = (b, t) => { CDN = String(b || '').replace(/\/+$/, ''); CDN_T = !!(CDN && t); };
const CDN_W = [200, 400, 600, 800, 1200, 1600];
const cdnFile = (path, w) => {
  const m = /^\/files\/([A-Za-z0-9_-]+)\.([a-z]+)$/.exec(path);
  if (!m) return '';
  if (!w || ['svg', 'gif', 'ico'].includes(m[2])) return `${CDN}${path}`;
  return `${CDN}/files/${m[1]}-w${CDN_W.find((x) => x >= w) || 1600}.webp`;
};
export function imgUrl(u, w = 800) {
  u = pic(u);
  if (!u) return '';
  if (CDN && u.startsWith(`${CDN}/`)) { const p = u.slice(CDN.length).split('?')[0]; return (p.startsWith('/files/') && cdnFile(p, w)) || u; } // already on the CDN
  const own = /^https?:\/\/[^/]+(\/files\/[^?#]+)/.exec(u);
  if (own) u = own[1];
  if (u.startsWith('/files/')) return (CDN && cdnFile(u.split('?')[0], w)) || `${u.split('?')[0]}?w=${w}`;
  if (/^https?:\/\//.test(u)) return `/img?u=${encodeURIComponent(u.replace(/([?&])width=\d+&?/, '$1').replace(/[?&]$/, ''))}&w=${w}`;
  return u;
}
/** true when imgUrl() can give different widths (for srcset) */
export const resizable = (u) => /^\/files\/|^https?:\/\//.test(pic(u));
