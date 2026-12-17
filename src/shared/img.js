import WEBP from './webp.json';
/** theme picture by file name (uses the small .webp copy when there is one) */
// ?v= makes browsers fetch pictures again after a brand change
export const asset = (f) => `/t/${WEBP[f] || f}?v=ds11`;
/** picture from settings/admin: ignore Shopify-only references (shopify://…) */
export const pic = (u) => (u && (/^https?:\/\//.test(u) || u.startsWith('/')) ? u : '');
/** resized picture URL, always on our own domain:
 *  /files/… resizes itself; any outside picture (Shopify CDN, old WordPress, …) goes through /img,
 *  which copies it once and serves a small WebP for the width asked */
export function imgUrl(u, w = 800) {
  u = pic(u);
  if (!u) return '';
  const own = /^https?:\/\/[^/]+(\/files\/[^?#]+)/.exec(u);
  if (own) u = own[1];
  if (u.startsWith('/files/')) return `${u.split('?')[0]}?w=${w}`;
  if (/^https?:\/\//.test(u)) return `/img?u=${encodeURIComponent(u.replace(/([?&])width=\d+&?/, '$1').replace(/[?&]$/, ''))}&w=${w}`;
  return u;
}
/** true when imgUrl() can give different widths (for srcset) */
export const resizable = (u) => /^\/files\/|^https?:\/\//.test(pic(u));
