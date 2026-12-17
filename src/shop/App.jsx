// Root of the storefront: shared state (cart, wishlist, menus), in-app navigation, page switch.
import ChatWidget from './chat.jsx';
import InstallApp from './install.jsx';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { App as Ctx, api, track, eid, beacon } from './ui.jsx';
import { Sections, MobileMenu, CartDrawer } from './sections.jsx';
import * as P from './pages.jsx';
import Account from './account.jsx';
import { autoCountry } from './geo.js';
import { setCdn } from '../shared/img.js';

const PAGES = { home: P.Home, collection: P.Collection, collections: P.CollectionsList, product: P.Product, brands: P.Brands, brand: P.Brand, search: P.Search, cart: P.Cart, checkout: P.Checkout, account: Account, order: P.Order, page: P.Page, wishlist: P.Wishlist, 404: P.NotFound };

export default function App({ initial }) {
  setCdn(initial && initial.cdn, initial && initial.cdnT);
  const [st, setSt] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [cartData, setCartData] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [count, setCount] = useState(initial.layout.cartCount || 0);
  const [wish, setWish] = useState([]);
  const req = useRef(0);

  // ---------- navigation without full page reloads ----------
  const navigate = useCallback(async (url, opts = {}) => {
    const u = new URL(url, location.href);
    if (u.origin !== location.origin) { location.href = url; return; }
    const id = ++req.current;
    setLoading(true); setMobile(false); setCartOpen(false);
    try {
      const r = await fetch(`/api/page?path=${encodeURIComponent(u.pathname)}&${u.searchParams}`);
      const page = await r.json();
      if (id !== req.current) return;
      if (!opts.replace) history.pushState({}, '', u.pathname + u.search + u.hash);
      setSt((s) => ({ ...s, page, path: u.pathname, query: Object.fromEntries(u.searchParams) }));
      document.title = page.seo?.title || document.title;
      if (u.hash) setTimeout(() => { try { document.querySelector(u.hash)?.scrollIntoView({ behavior: 'smooth' }); } catch { /* hash is not a selector (e.g. #order/YD123) */ } }, 50);
      else if (!opts.keepScroll) window.scrollTo(0, 0);
      else document.querySelector('.yd-plp-main')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      track('PageView');
      document.body.classList.add('yd-nohover');
      const off = () => { document.body.classList.remove('yd-nohover'); window.removeEventListener('mousemove', off); };
      setTimeout(() => window.addEventListener('mousemove', off), 300);
    } catch { location.href = url; } finally { if (id === req.current) setLoading(false); }
  }, []);

  // first visit: delivery country (and prices) from the browser's time zone, not from its language
  useEffect(() => { autoCountry(initial.layout, api).then((reload) => { if (reload) location.reload(); }); }, []);

  useEffect(() => {
    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest('a[href]');
      if (!a || a.target === '_blank' || a.hasAttribute('download') || a.dataset.reload !== undefined) return;
      const href = a.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return;
      const u = new URL(a.href);
      if (u.origin !== location.origin || /^\/(admin|api|files|t|build|feeds|sitemap|orders\/)/.test(u.pathname) || u.pathname === '/checkout' && false) return;
      if (u.pathname === location.pathname && u.search === location.search && u.hash) return;
      e.preventDefault();
      navigate(u.href);
    };
    const onPop = () => navigate(location.href, { replace: true, keepScroll: false });
    document.addEventListener('click', onClick);
    window.addEventListener('popstate', onPop);
    let local = [];
    try { local = JSON.parse(localStorage.getItem('yd_wish') || '[]'); setWish(local); } catch { /* */ }
    // signed in: the wishlist is kept on the account too (shows in the admin, works on every device)
    if (st.layout.customer) api('/account/wishlist', { merge: local }).then((r) => { if (Array.isArray(r.list)) { setWish(r.list); try { localStorage.setItem('yd_wish', JSON.stringify(r.list)); } catch { /* */ } } });
    beacon('page'); // first page of this load (later pages are counted in navigate)
    return () => { document.removeEventListener('click', onClick); window.removeEventListener('popstate', onPop); };
  }, [navigate]);

  // ---------- cart ----------
  const applyCart = (r) => { if (r.cart) { setCartData(r.cart); setCount(r.cart.count); } return r; };
  const cart = useMemo(() => ({
    data: cartData, count, isOpen: cartOpen,
    refresh: async () => applyCart(await api('/cart')),
    open: async () => { setCartOpen(true); applyCart(await api('/cart')); },
    close: () => setCartOpen(false),
    add: async (variantId, qty = 1, info = {}, openDrawer = true) => {
      const eventId = eid();
      const r = applyCart(await api('/cart/add', { variantId, qty, eventId, value: (info.price || 0) * qty }));
      if (r.error) { alert(r.error); return r; }
      track('AddToCart', { content_ids: [String(info.id)], content_type: 'product', content_name: info.title, value: (info.price || 0) * qty, currency: st.layout.ctx.currency }, eventId);
      if (openDrawer) setCartOpen(true);
      return r;
    },
    update: async (variantId, qty) => applyCart(await api('/cart/update', { variantId, qty: Math.max(0, qty) })),
    code: async (code, email) => applyCart(await api('/cart/code', { code, email })),
  }), [cartData, count, cartOpen, st.layout.ctx.currency]);

  const wishlist = useMemo(() => ({
    list: wish, count: wish.length, has: (h) => wish.includes(h),
    toggle: (h) => { const n = wish.includes(h) ? wish.filter((x) => x !== h) : [...wish, h]; setWish(n); try { localStorage.setItem('yd_wish', JSON.stringify(n)); } catch { /* */ } if (st.layout.customer) api('/account/wishlist', { list: n }); if (!wish.includes(h)) track('AddToWishlist', { content_ids: [h] }); },
  }), [wish]);

  const ctx = { ...st, layout: { ...st.layout }, navigate, cart, wishlist, ui: { mobile, setMobile } };
  const Page = PAGES[st.page.type] || P.NotFound;
  return (
    <Ctx.Provider value={ctx}>
      <div className={`hx-root hx-pt-${st.page.type}`} style={{ display: 'contents' }}>
      {loading ? <div className="yd-navbar-loading" aria-hidden="true" /> : null}
      <Sections list={st.layout.header} />
      <main id="MainContent" className="content-for-layout" role="main"><Page page={st.page} key={st.path + JSON.stringify(st.query)} /></main>
      <Sections list={(st.layout.footer || []).filter((x) => x.type !== 'yd-features')} />
      </div>
      <MobileMenu />
      <CartDrawer />
      <ChatWidget />
      <InstallApp />
    </Ctx.Provider>
  );
}
