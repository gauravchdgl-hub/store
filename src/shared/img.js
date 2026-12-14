import WEBP from './webp.json';
/** theme picture by file name (uses the small .webp copy when there is one) */
// ?v= makes browsers fetch pictures again after a brand change
export const asset = (f) => `/t/${WEBP[f] || f}?v=ds11`;
/** picture from settings/admin: ignore Shopify-only references (shopify://…) */
export const pic = (u) => (u && (/^https?:\/\//.test(u) || u.startsWith('/')) ? u : '');
/** resized picture URL – Shopify CDN and our own /files/ both resize on request */
export function imgUrl(u, w) {
  u = pic(u);
  if (!u) return '';
  if (/cdn\.shopify\.com/.test(u)) return u.replace(/([?&])width=\d+&?/, '$1').replace(/[?&]$/, '') + (u.includes('?') ? '&' : '?') + `width=${w}`;
  if (u.startsWith('/files/')) return `${u.split('?')[0]}?w=${w}`;
  return u;
}
