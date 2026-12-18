import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { ICONS, STRIP_ICONS } from '../shared/icons.js';
import { money as fmt } from '../shared/price.js';
import { asset, pic, imgUrl, resizable as canResize } from '../shared/img.js';

export { asset, pic, imgUrl };
export const App = createContext(null);
export const useApp = () => useContext(App);

// ---------- icons (same SVGs as the Shopify theme) ----------
const ATTR = { 'stroke-width': 'strokeWidth', 'stroke-linecap': 'strokeLinecap', 'stroke-linejoin': 'strokeLinejoin', 'fill-rule': 'fillRule', 'clip-rule': 'clipRule', 'stroke-miterlimit': 'strokeMiterlimit', 'aria-hidden': 'aria-hidden', class: 'className', 'xmlns:xlink': 'xmlnsXlink', 'stop-color': 'stopColor', 'stop-opacity': 'stopOpacity' };
const parsed = {};
function parseSvg(src) {
  const m = /^<svg([^>]*)>([\s\S]*)<\/svg>$/.exec(src.trim());
  if (!m) return null;
  const attrs = {};
  for (const a of m[1].matchAll(/([\w:-]+)="([^"]*)"/g)) attrs[ATTR[a[1]] || a[1]] = a[2];
  return { attrs, inner: m[2] };
}
function svgFrom(table, name, size) {
  const key = `${table === STRIP_ICONS ? 's' : 'i'}:${name}`;
  if (!(key in parsed)) parsed[key] = table[name] ? parseSvg(table[name]) : null;
  const p = parsed[key];
  if (!p) return null;
  const props = {};
  for (const [k, v] of Object.entries(p.attrs)) props[k] = v === '__S__' ? size : v === '__H__' ? Math.round(size * 0.7) : v;
  return <svg {...props} aria-hidden="true" dangerouslySetInnerHTML={{ __html: p.inner.replace(/__S__/g, size) }} />;
}
export const Icon = ({ name, size = 24 }) => svgFrom(ICONS, name, size);
export const StripIcon = ({ name }) => svgFrom(STRIP_ICONS, name, 34);

export function Flag({ code, size = 22 }) {
  const c = String(code || '').toLowerCase().replace('uk', 'gb');
  if (c.length !== 2) return <Icon name="globe" size={size} />;
  return <img className="yd-cflag yd-cflag-img" src={`https://flagcdn.com/w80/${c}.png`} srcSet={`https://flagcdn.com/w160/${c}.png 2x`} width={size} height={size} style={{ width: size, height: size }} alt={code} loading="lazy" />;
}
export const Mark = ({ size = 22 }) => <img className="ys-mark" src={asset('yd-logo-icon-filled.png')} alt="" width={size} height={size} loading="lazy" aria-hidden="true" />;
export const Html = ({ html, as: Tag = 'div', ...rest }) => (html ? <Tag {...rest} dangerouslySetInnerHTML={{ __html: html }} /> : null);
export const nl2br = (s) => String(s || '').split('\n').flatMap((x, i) => (i ? [<br key={i} />, x] : [x]));

export function useMoney() {
  const { layout } = useApp();
  return (v) => fmt(v, layout.ctx);
}

/** picture with sizes for Shopify CDN / our own files */
export function Img({ src, alt = '', w = 600, widths, sizes, className, loading = 'lazy', ...rest }) {
  const u = pic(src);
  if (!u) return null;
  const ws = widths || [Math.round(w / 2), w, w * 2].filter((x) => x <= 2400);
  const resizable = canResize(u);
  return <img src={imgUrl(u, w)} srcSet={resizable ? ws.map((x) => `${imgUrl(u, x)} ${x}w`).join(', ') : undefined} sizes={resizable ? sizes || `${w}px` : undefined} alt={alt} className={className} loading={loading} decoding="async" onError={(e) => { const im = e.currentTarget; if (im.dataset.f) return; im.dataset.f = '1'; im.removeAttribute('srcset'); im.classList.add('yd-img-broken'); im.src = 'data:image/gif;base64,R0lGODlhAQABAAAAACw='; }} {...rest} />;
}

export function SecHead({ title, align = 'left', link, label, titleLink }) {
  if (!title) return null;
  return (
    <div className={`yd-sechead yd-sechead-${align}`}>
      <h2 className="yd-sechead-title">{titleLink ? <a href={titleLink} style={{ color: 'inherit', textDecoration: 'none' }}>{title}</a> : title}</h2>
      {label ? <a className="yd-viewall" href={link || '/collections/all'}>{label} <Icon name="arrow" size={20} /></a> : null}
    </div>
  );
}

// ---------- horizontal slider with arrows + dots (same behaviour as the theme's yd-global.js) ----------
const ARROW = (d) => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;
export function Slider({ className = '', trackClass = '', style, children }) {
  const track = useRef(null);
  const [st, setSt] = useState({ over: false, pages: 1, cur: 0 });
  useEffect(() => {
    const t = track.current; if (!t) return;
    const upd = () => {
      const max = Math.max(0, t.scrollWidth - t.clientWidth);
      const pages = t.clientWidth ? Math.max(1, Math.ceil(t.scrollWidth / t.clientWidth - 0.08)) : 1;
      setSt({ over: max > 4, pages, cur: max ? Math.round((t.scrollLeft / max) * (pages - 1)) : 0 });
    };
    upd();
    t.addEventListener('scroll', upd, { passive: true });
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(upd) : null;
    ro && ro.observe(t);
    return () => { t.removeEventListener('scroll', upd); ro && ro.disconnect(); };
  }, []);
  const go = (i) => { const t = track.current; const max = t.scrollWidth - t.clientWidth; t.scrollTo({ left: st.pages > 1 ? (max * i) / (st.pages - 1) : 0, behavior: 'smooth' }); };
  const step = (d) => { const t = track.current; t.scrollBy({ left: d * t.clientWidth * 0.9, behavior: 'smooth' }); };
  return (
    <div className={`yd-slider yd-arrows-always ${className}${st.over ? ' has-overflow' : ''}`}>
      <div className={`yd-scroll ${trackClass}`} style={style} ref={track}>{children}</div>
      <button type="button" className="yd-arrow yd-arrow-prev" aria-label="Previous" onClick={() => step(-1)} disabled={st.cur <= 0}>{ARROW('m15 18-6-6 6-6')}</button>
      <button type="button" className="yd-arrow yd-arrow-next" aria-label="Next" onClick={() => step(1)} disabled={st.cur >= st.pages - 1}>{ARROW('m9 18 6-6-6-6')}</button>
      <div className="yd-sdots">{st.over && Array.from({ length: st.pages }, (_, i) => <button key={i} type="button" aria-label={`Go to slide ${i + 1}`} className={i === st.cur ? 'is-active' : ''} onClick={() => go(i)} />)}</div>
    </div>
  );
}

export function Stars({ value, size = 15, cls = 'yd-pc-stars' }) {
  const r = Number(value) || 0;
  return <span className={cls}>{[1, 2, 3, 4, 5].map((s) => <span key={s} className={r < s - 0.5 ? 'off' : r < s ? 'half' : ''}><Icon name="star" size={size} /></span>)}</span>;
}

// ---------- product card (same markup as snippets/yd-product-card.liquid) ----------
export function ProductCard({ p, layout: lay, atc, btn, wish = true, stock = false }) {
  const { cart, wishlist } = useApp();
  const money = useMoney();
  const [busy, setBusy] = useState(false);
  const sel = p.opts ? Math.max(0, p.opts.findIndex((o) => o.id === p.variantId)) : 0;
  const cur = p.opts ? { ...p, ...p.opts[sel], variantId: p.opts[sel].id } : p;
  const off = cur.compare && cur.compare > cur.price ? Math.round(((cur.compare - cur.price) * 100) / cur.compare) : 0;
  const url = `/products/${p.handle}`;
  const label = atc || 'Add to Cart';
  const add = async (e) => { e.preventDefault(); if (p.multi) { location.href = url; return; } if (!cur.variantId) return; setBusy(true); await cart.add(cur.variantId, 1, { id: p.id, title: p.title, price: cur.price }); setBusy(false); };
  const vl = !p.multi && !/\d\s*(kg|g|gm|ml|l|ltr|pcs?)\b/i.test(p.title) && (cur.variantTitle || p.variantTitle) && !/default/i.test(cur.variantTitle || p.variantTitle) && !p.title.toLowerCase().includes(String(cur.variantTitle || p.variantTitle).toLowerCase()) ? (cur.label || cur.variantTitle || p.variantTitle) : '';
  return (
    <div className={`ds-pc${lay === 'row' ? ' ds-pc-row' : ''}${btn ? ` ds-pc-${btn}` : ''}`}>
      <div className="ds-pc-media">
        {off > 0 ? <span className="ds-pc-off">-{off}%</span> : p.best ? <span className="ds-pc-off is-best">Bestseller</span> : null}
        {wish ? <button type="button" className={`ds-pc-wish${wishlist.has(p.handle) ? ' is-on' : ''}`} aria-label={`Add ${p.title} to wishlist`} onClick={() => wishlist.toggle(p.handle)}><Icon name="heart" size={20} /></button> : null}
        <a href={url} className="ds-pc-img" tabIndex={-1} aria-hidden="true">{p.image ? <Img src={p.image} alt={p.alt || p.title} w={400} sizes="(min-width:1200px) 220px, 45vw" /> : <img src={asset('yd-product-1.jpg')} alt="" loading="lazy" />}</a>
      </div>
      <div className="ds-pc-body">
        <a href={url} className="ds-pc-title">{p.title}{vl ? ` – ${vl}` : ''}</a>
        <div className="ds-pc-rating">{p.rating ? <><Stars value={p.rating} />{p.ratingCount ? <small>({Number(p.ratingCount).toLocaleString('en')})</small> : null}</> : null}</div>
        <div className="ds-pc-price">{p.multi ? <small>From</small> : null}<b>{money(cur.price)}</b>{off > 0 ? <s>{money(cur.compare)}</s> : null}</div>
        {stock ? <p className={`ds-pc-stock${cur.available ? '' : ' is-out'}`}>{cur.available ? 'In Stock' : 'Out of Stock'}</p> : null}
        <form className="ds-pc-form" onSubmit={add}>
          <button type="submit" className="ds-pc-btn" disabled={(!p.multi && !cur.available) || busy}><Icon name={p.multi ? 'arrow' : 'cart'} size={16} /> <span>{p.multi ? 'Choose Options' : cur.available ? (busy ? 'Adding…' : label) : 'Sold Out'}</span></button>
        </form>
      </div>
    </div>
  );
}

export function Crumbs({ items }) {
  return (
    <nav className="yd-crumbs" aria-label="Breadcrumb">
      <a href="/"><Icon name="home" size={16} /> Home</a>
      {items.map((x, i) => (
        <React.Fragment key={i}><span>›</span>{x.url && i < items.length - 1 ? <a href={x.url}>{x.title}</a> : <b className="is-current">{x.title}</b>}</React.Fragment>
      ))}
    </nav>
  );
}

export async function api(path, body) {
  const r = await fetch(`/api${path}`, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {});
  const j = await r.json().catch(() => ({ error: 'Network error' }));
  if (!r.ok && !j.error) j.error = 'Something went wrong';
  return j;
}
// ---------- own analytics (no cookies): one visit id per browser tab, renewed after 30 min idle ----------
const MKT = /^(utm_\w+|gclid|gbraid|wbraid|msclkid|fbclid|ttclid)$/i;
export function visitId() {
  try {
    const now = Date.now();
    const v = JSON.parse(sessionStorage.getItem('yd_v') || 'null');
    if (v && now - v.t < 30 * 60e3) { v.t = now; sessionStorage.setItem('yd_v', JSON.stringify(v)); return { id: v.id, fresh: false }; }
    const id = (crypto.randomUUID ? crypto.randomUUID().replace(/-/g, '') : Math.random().toString(36).slice(2) + now.toString(36)).slice(0, 32);
    sessionStorage.setItem('yd_v', JSON.stringify({ id, t: now }));
    return { id, fresh: true };
  } catch { return { id: '', fresh: false }; }
}
export function beacon(t, extra = {}) {
  try {
    if (navigator.webdriver) return;
    const v = visitId();
    if (!v.id) return;
    const body = { s: v.id, t, p: location.pathname + location.search, ...extra };
    if (t === 'page' && v.fresh) {
      body.r = document.referrer || '';
      body.q = Object.fromEntries([...new URLSearchParams(location.search)].filter(([k]) => MKT.test(k)));
    }
    const data = JSON.stringify(body);
    if (!(navigator.sendBeacon && navigator.sendBeacon('/a', new Blob([data], { type: 'text/plain' })))) fetch('/a', { method: 'POST', body: data, keepalive: true }).catch(() => {});
  } catch { /* ignore */ }
}
const BEACON = { PageView: 'page', ViewContent: 'product', AddToCart: 'cart', InitiateCheckout: 'checkout' };
export const track = (name, data, eventID) => {
  try { if (BEACON[name]) beacon(BEACON[name], { i: data?.content_ids?.[0] || undefined, v: data?.value || undefined }); } catch { /* ignore */ }
  try { if (window.fbq) window.fbq('track', name, data, eventID ? { eventID } : undefined); } catch { /* ignore */ }
  try { if (window.gtag) { const [ev, params] = ga4(name, data || {}, eventID); window.gtag('event', ev, params); } } catch { /* ignore */ }
};
// Meta pixel event → Google Analytics 4 recommended event (so GA4 e-commerce reports fill in)
const GA4 = { PageView: 'page_view', ViewContent: 'view_item', AddToCart: 'add_to_cart', InitiateCheckout: 'begin_checkout', Purchase: 'purchase', Search: 'search', AddToWishlist: 'add_to_wishlist', CompleteRegistration: 'sign_up', Lead: 'generate_lead', Contact: 'contact' };
function ga4(name, d, eventID) {
  const ev = GA4[name] || name.replace(/([a-z])([A-Z])/g, '$1_$2').toLowerCase();
  if (ev === 'page_view') return [ev, { page_location: location.href, page_title: document.title }];
  if (ev === 'search') return [ev, { search_term: d.search_string || d.q || '' }];
  const p = {};
  if (d.currency) p.currency = d.currency;
  if (d.value != null) p.value = Number(d.value) || 0;
  const ids = d.content_ids || [];
  const items = (d.contents && d.contents.length ? d.contents.map((c) => ({ item_id: String(c.id), quantity: c.quantity || 1, price: c.item_price })) : ids.map((id) => ({ item_id: String(id), item_name: d.content_name, quantity: 1 })));
  if (items.length) p.items = items;
  if (ev === 'purchase') p.transaction_id = String(eventID || '').replace(/^Purchase-/, '') || undefined;
  return [ev, p];
}
export const eid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);
