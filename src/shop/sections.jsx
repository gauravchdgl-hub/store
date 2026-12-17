// Every section of the Desi Store theme as a React component. Settings + blocks come from Admin → Theme.
import React, { useEffect, useRef, useState } from 'react';
import { convert } from '../shared/price.js';
import { Icon, StripIcon, Flag, Mark, Html, nl2br, Img, SecHead, Slider, ProductCard, asset, pic, imgUrl, useApp, useMoney, api } from './ui.jsx';
/** theme pictures: served from our own domain, compressed (big enough for full-width banners) */
const wide = (u) => imgUrl(u, 1600);

const pad = (s) => ({ '--pt': `${s.pt ?? 36}px`, '--pb': `${s.pb ?? 36}px` });

// ---------- top bar ----------
function Announcement() {
  const { layout } = useApp();
  const st = layout.store, ctx = layout.ctx;
  const free = ctx.freeOver > 0 ? fmtShort(convert(ctx.freeOver, ctx), ctx) : '';
  const items = [
    free ? ['truck', `Free Delivery over ${free}`] : ['truck', 'Fast Delivery Across Europe'],
    ['shield', '100% Genuine Indian Products'],
    ['returns', 'Easy Returns (14 Days)'],
    ['lock', 'Secure Payments'],
    ['eu', 'Delivery Across Europe'],
  ];
  return (
    <div className="ds-top">
      <div className="ds-wrap ds-top-row">
        <ul className="ds-top-list">
          {items.map(([ic, t], i) => <li key={i}>{ic === 'eu' ? <img src={asset('yd-eu-stars.svg')} alt="" width="18" height="18" /> : <Icon name={ic} size={17} />}<span>{t}</span></li>)}
        </ul>
      </div>
    </div>
  );
}
/** the logo from Admin → Settings → Brand (falls back to the built-in DesiStore Europe logo) */
export const siteLogo = (st, s = {}) => imgUrl(pic(st.logo) || pic(s.logo), 600) || asset('yd-logo-europe.svg'); // small copy (logo shows ~200px wide)
export const siteLogoWhite = (st) => imgUrl(pic(st.logoWhite) || pic(st.logo), 600) || asset('yd-logo-europe-white.svg');
const fmtShort = (v, ctx) => `${ctx.symbol}${Number(v) % 1 ? Number(v).toFixed(2) : Number(v)}`;
const NAV_ICON = [[/grocer|food|atta|rice/i, 'basket'], [/beauty|personal|care\b/i, 'sparkle'], [/baby|kid/i, 'baby'], [/kitchen|home/i, 'pot'], [/pet/i, 'paw'], [/household|clean/i, 'spray'], [/fashion|cloth|wear/i, 'shirt'], [/health|well|ayur/i, 'heartpulse'], [/brand/i, 'tagbrand'], [/pooja|puja/i, 'flame'], [/snack|namkeen|sweet/i, 'gift']];
const navIcon = (t) => (NAV_ICON.find(([r]) => r.test(t)) || [0, 'grid'])[1];

// ---------- header (logo, deliver-to, search with suggestions, account, cart, mega menu) ----------
function Header({ s }) {
  const { layout, cart, ui, wishlist } = useApp();
  const st = layout.store;
  const [deliver, setDeliver] = useState(false);
  const [allcat, setAllcat] = useState(false);
  const menu = layout.menu || [];
  const cn = layout.ctx.countryName;
  useEffect(() => {
    const close = (e) => { if (!e.target.closest('[data-yd-deliver]')) setDeliver(false); if (!e.target.closest('.ds-allcat')) setAllcat(false); };
    document.addEventListener('click', close);
    return () => document.removeEventListener('click', close);
  }, []);
  const setCountry = async (code) => { await api('/country', { code }); location.reload(); };
  const [locating, setLocating] = useState('');
  const useLocation = async () => {
    setLocating('Finding you…');
    try {
      const { locate } = await import('./geo.js');
      const g = await locate(layout.places.key);
      if (!layout.countries.some((c) => c.code === g.country)) { setLocating(`We do not deliver to your location (${g.country}) yet.`); return; }
      await api('/country', { code: g.country, region: g.region });
      location.reload();
    } catch (e) { setLocating(e.message); }
  };
  const many = layout.countries.length > 1 || layout.regions?.length > 0;
  return (
    <header className="ds-header">
      <div className="ds-head">
        <div className="ds-wrap ds-head-row">
          <button className="ds-burger" type="button" aria-label="Menu" onClick={() => ui.setMobile(true)}><Icon name="menu" size={26} /></button>
          <a href="/" className="ds-logo" aria-label={st.name}>
            <img src={siteLogo(st, s)} alt={st.name} width="200" height="58" />
          </a>
          <span className="ds-tagline" aria-hidden="true">Indian Products<br />Across Europe</span>
          <SearchBox s={s} />
          <div className={`ds-deliver${deliver ? ' is-open' : ''}`} data-yd-deliver>
            <button type="button" className="ds-deliver-btn" aria-expanded={deliver} aria-haspopup="true" disabled={!many} onClick={() => setDeliver(!deliver)}>
              <Icon name="pin" size={24} />
              <span><small>{s.deliver_label || 'Deliver to'}</small><b>{cn}{layout.ctx.region ? `, ${layout.ctx.region}` : ''} {many ? <Icon name="chevron" size={12} /> : null}</b></span>
            </button>
            {many && (
              <div className="ds-deliver-drop">
                {layout.regions?.length ? <label className="yd-deliver-state"><span>{layout.ctx.country === 'CA' ? 'Province' : 'State'}</span>
                  <select value={layout.ctx.region || ''} onChange={async (e) => { await api('/country', { code: layout.ctx.country, region: e.target.value }); location.reload(); }}>
                    <option value="">Choose…</option>{layout.regions.map((r) => <option key={r.code} value={r.code}>{r.name}</option>)}
                  </select></label> : null}
                {layout.geo?.locate && layout.places?.key ? <button type="button" className="yd-deliver-locate" onClick={useLocation}><Icon name="pin" size={16} /> Use my location</button> : null}
                {locating ? <small className="yd-deliver-msg">{locating}</small> : null}
                <p>{s.deliver_title || 'Choose your country'}</p>
                {layout.countries.map((c) => (
                  <button type="button" key={c.code} className={c.code === layout.ctx.country ? 'is-on' : ''} onClick={() => setCountry(c.code)}>
                    <span className="yd-deliver-flag"><Flag code={c.code} size={22} /></span>{c.name} <small>({c.currency})</small>
                  </button>
                ))}
              </div>
            )}
          </div>
          <button type="button" className="ds-langcur" data-yd-deliver title="Prices are shown in the currency of your delivery country" onClick={(e) => { e.stopPropagation(); if (many) setDeliver(true); }}><span>EN <Icon name="chevron" size={11} /></span><span>{layout.ctx.currency} {layout.ctx.symbol && layout.ctx.symbol !== layout.ctx.currency ? layout.ctx.symbol : ''} <Icon name="chevron" size={11} /></span></button>
          <div className="ds-acts">
            <div className="ds-acc">
              <a className="ds-act" href={layout.customer ? '/account' : '/account/login'}>
                <Icon name="user" size={26} /><span className="ds-acc-lbl">{layout.customer ? <>Hi, {String(layout.customer.name || '').split(' ')[0].slice(0, 10)}<br />My Account</> : <>Sign In<br />Account <Icon name="chevron" size={11} /></>}</span>
              </a>
              <div className="ds-acc-drop">
                {layout.customer ? (
                  <><p className="ds-acc-hi">Hello, <b>{layout.customer.name}</b></p><a href="/account">My Account</a><a href="/account#orders">My Orders</a><a href="/pages/wishlist">My Wishlist</a><a href="#" className="ds-acc-out" onClick={async (e) => { e.preventDefault(); await api('/account/logout', {}); location.href = '/'; }}>Logout</a></>
                ) : (
                  <><p className="ds-acc-hi">Welcome to <b>{layout.store.name || 'Desi Store'}</b></p><a className="ds-acc-btn" href="/account/login">Sign In</a><p className="ds-acc-new">New customer? <a href="/account/register">Create account</a></p><hr /><a href="/pages/track-order">Track Your Order</a><a href="/pages/wishlist">My Wishlist</a></>
                )}
              </div>
            </div>
            <a className="ds-act" href="/pages/wishlist"><span className="ds-ic"><Icon name="heart" size={28} /><i className="ds-badge">{wishlist.count || 0}</i></span><span>Wishlist</span></a>
            <a className="ds-act" href="/cart" aria-label="Cart" onClick={(e) => { e.preventDefault(); cart.open(); }}>
              <span className="ds-ic"><Icon name="cart" size={28} /><i className="ds-badge">{cart.count}</i></span><span>Cart</span>
            </a>
          </div>
        </div>
      </div>
      <nav className="ds-nav">
        <div className="ds-wrap ds-nav-row">
          <button type="button" className="ds-navburger" aria-label="Menu" onClick={() => ui.setMobile(true)}><Icon name="menu" size={24} /></button>
          <div className={`ds-allcat${allcat ? ' is-open' : ''}`}>
            <button type="button" className="ds-allcat-btn" onClick={() => (window.innerWidth <= 1180 ? ui.setMobile(true) : setAllcat(!allcat))}><span>{s.all_label || 'All Categories'}</span> <Icon name="chevron" size={14} /></button>
            <ul className="ds-drop ds-drop-cats">
              {menu.map((l, i) => (
                <li key={i} className={l.items?.length ? 'has-sub' : ''}><a href={l.url}><Icon name={navIcon(l.title)} size={18} />{l.title}{l.items?.length ? <Icon name="chevron" size={14} /> : null}</a>
                  {l.items?.length ? (
                    <ul className="ds-sub">
                      {l.items.map((c, j) => <li key={j}><a href={c.url}>{c.title}</a></li>)}
                      <li className="ds-sub-all"><a href={l.url}>View all {l.title} →</a></li>
                    </ul>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
          <MenuRow menu={menu} />
          <a className="ds-deals" href={s.offers_link && s.offers_link !== '#' ? s.offers_link : '/pages/offers'}>Deals <b>%</b></a>
        </div>
      </nav>
    </header>
  );
}

// desktop menu: items that don't fit go into "More"
function MenuRow({ menu }) {
  const ref = useRef(null);
  const [hide, setHide] = useState(0);
  const [moreOpen, setMoreOpen] = useState(false);
  useEffect(() => {
    const ul = ref.current; if (!ul) return;
    const fit = () => {
      if (window.innerWidth <= 1180) return setHide(0);
      const items = [...ul.children].filter((x) => !x.dataset.more);
      items.forEach((x) => x.classList.remove('is-overflow'));
      const edge = ul.getBoundingClientRect().right - 2;
      let n = 0;
      for (let i = items.length - 1; i > 0; i--) { if (items[i - 1].getBoundingClientRect().right + 125 > edge || items[i].getBoundingClientRect().right > edge) { items[i].classList.add('is-overflow'); n++; } else break; }
      setHide(n);
    };
    fit();
    let t; const on = () => { clearTimeout(t); t = setTimeout(fit, 120); };
    window.addEventListener('resize', on);
    document.fonts && document.fonts.ready.then(fit);
    return () => window.removeEventListener('resize', on);
  }, [menu]);
  const over = hide ? menu.slice(menu.length - hide) : [];
  return (
    <ul className="ds-menu" ref={ref}>
      {menu.map((l, i) => {
        const mega = (l.items || []).some((c) => c.items?.length);
        return (
          <li key={i} className={mega ? 'has-mega' : ''}>
            <a href={l.url}>{l.title}{l.items?.length ? <Icon name="chevron" size={14} /> : null}</a>
            {mega ? (
              <div className="ds-mega">
                <div className="ds-mega-top"><b>{l.title}</b><a href={l.url}>View all →</a></div>
                <div className="ds-mega-cols">{l.items.map((c, j) => <div className="ds-mega-col" key={j}><a className="ds-mega-head" href={c.url}>{c.title}</a>{c.items?.length ? <ul>{c.items.map((g, k) => <li key={k}><a href={g.url}>{g.title}</a></li>)}</ul> : null}</div>)}</div>
              </div>
            ) : l.items?.length ? <ul className="ds-drop">{l.items.map((c, j) => <li key={j}><a href={c.url}>{c.title}</a></li>)}</ul> : null}
          </li>
        );
      })}
      <li className={`ds-menu-more${moreOpen ? ' is-open' : ''}`} data-more="1" hidden={!hide}>
        <a href="#" aria-haspopup="true" onClick={(e) => { e.preventDefault(); setMoreOpen(!moreOpen); }}>More<Icon name="chevron" size={14} /></a>
        <ul className="ds-drop">{over.map((l, i) => <li key={i}><a href={l.url}>{l.title}</a></li>)}</ul>
      </li>
    </ul>
  );
}

function SearchBox({ s }) {
  const { layout, page, navigate } = useApp();
  const [q, setQ] = useState(page?.q || '');
  const [res, setRes] = useState(null);
  const [open, setOpen] = useState(false);
  const money = useMoney();
  useEffect(() => {
    if (q.trim().length < 2) { setRes(null); return; }
    const t = setTimeout(async () => setRes(await api(`/suggest?q=${encodeURIComponent(q)}`)), 180);
    return () => clearTimeout(t);
  }, [q]);
  const [cat, setCat] = useState('');
  const cats = (layout.menu || []).map((l) => ({ title: l.title, handle: (String(l.url || '').match(/\/collections\/([^/?#]+)/) || [])[1] })).filter((c) => c.handle && c.handle !== 'all');
  const submit = (e) => { e.preventDefault(); setOpen(false); if (q.trim()) navigate(`/search?q=${encodeURIComponent(q.trim())}${cat ? `&cat=${encodeURIComponent(cat)}` : ''}`); };
  const pops = String(s.popular_searches || '').split(',').map((x) => x.trim()).filter(Boolean);
  return (
    <div className="ds-search-wrap" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setTimeout(() => setOpen(false), 150); }}>
      <form action="/search" method="get" role="search" className="ds-search" autoComplete="off" onSubmit={submit}>
        {cats.length ? <label className="ds-search-cat"><span className="sr-only">Category</span><select name="cat" value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Search in category"><option value="">All Categories</option>{cats.map((c) => <option key={c.handle} value={c.handle}>{c.title}</option>)}</select><Icon name="chevron" size={14} /></label> : null}
        <input type="search" name="q" value={q} onChange={(e) => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} placeholder="Search for products, brands, categories..." aria-label="Search" />
        <button type="submit" aria-label="Search"><Icon name="search" size={24} /></button>
      </form>
      {open && (res || pops.length || (layout.menu || []).length) ? (
        <div className="yd-suggest" role="listbox">
          {res ? (
            <>
              {res.brands?.length ? <div className="yd-suggest-brands"><span className="yd-suggest-label">Brands</span>{res.brands.map((b) => <a key={b.handle} href={`/pages/brand/${b.handle}`}>{b.logo ? <img src={b.logo} alt="" loading="lazy" /> : null}{b.name}</a>)}</div> : null}
              {res.cats?.length ? <div className="yd-suggest-cats"><span className="yd-suggest-label">Categories</span>{res.cats.map((c) => <a key={c.handle} href={`/collections/${c.handle}`}>{c.title}</a>)}</div> : null}
              {res.products?.map((p) => <a key={p.id} className="yd-suggest-item" href={`/products/${p.handle}`}>{p.image ? <Img src={p.image} w={120} alt="" /> : <span />}<div><strong>{p.title}</strong><small>{p.brand}</small></div><b>{money(p.price)}{p.compare ? <> <s>{money(p.compare)}</s></> : null}</b></a>)}
              {res.products?.length ? <a className="yd-suggest-all" href={`/search?q=${encodeURIComponent(q)}`}>View all results for “{q}” →</a> : !res.brands?.length && !res.cats?.length ? <p className="yd-suggest-none">No products found for “{q}”.</p> : null}
            </>
          ) : (
            <>
              {pops.length ? <div className="yd-suggest-pop"><span className="yd-suggest-label">Popular searches</span><div className="yd-chips">{pops.map((p) => <a key={p} href={`/search?q=${encodeURIComponent(p)}`}>{p}</a>)}</div></div> : null}
              <div className="yd-suggest-pop"><span className="yd-suggest-label">Shop by category</span><div className="yd-chips">{(layout.menu || []).map((c) => <a key={c.url} href={c.url}>{c.title}</a>)}</div></div>
            </>
          )}
        </div>
      ) : null}
    </div>
  );
}


// ---------- v11 home hero + promo cards (DesiStore Europe mockup) ----------
export function DsHero({ link }) {
  return (
    <section className="ds-hero-sec"><div className="ds-wrap">
      <div className="ds-hero">
        <img className="ds-hero-art" src={asset('ds-hero-europe.webp')} alt="Indian groceries delivered across Europe" width="1603" height="413" fetchpriority="high" />
        <div className="ds-hero-text">
          <p className="ds-hero-eyebrow">Authentic Indian Products<br />Now in Europe</p>
          <h1><span>Desi<em>Store</em></span><span>Europe <i className="ds-flagwave" aria-hidden="true" /></span></h1>
          <p className="ds-hero-sub">Your One-Stop Shop for<br />Indian Groceries, Daily Essentials<br />&amp; More</p>
          <a className="ds-hero-btn" href={link || '/collections/all'}>Shop Now <Icon name="arrow" size={18} /></a>
        </div>
      </div>
    </div></section>
  );
}
const PROMO_COPY = [
  { h: ['Indian', 'Groceries'], p: 'Essentials for\nYour Everyday Life', b: 'Shop Groceries', cls: 'is-gold', fb: '/collections/all' },
  { h: ['Beauty &', 'Personal Care'], p: 'Trusted Indian Brands\nfor Your Care', b: 'Shop Now', cls: 'is-pink', fb: '/collections/all' },
  { h: ['Healthy', '& Natural'], p: 'Ayurveda, Wellness\n& Daily Care', b: 'Shop Now', cls: 'is-green', fb: '/collections/all' },
];
export function DsPromos({ blocks = [] }) {
  return (
    <section className="ds-promos-sec"><div className="ds-wrap ds-promos">
      {PROMO_COPY.map((c, i) => {
        const l = blocks[i]?.settings?.link;
        return (
          <a key={i} className={`ds-promo ${c.cls}`} href={l && l !== '#' ? l : c.fb}>
            <img src={asset(`ds-promo-${i + 1}.webp`)} alt="" loading="lazy" />
            <div className="ds-promo-text"><h3>{c.h[0]}<br />{c.h[1]}</h3><p>{nl2br(c.p)}</p><span className="ds-promo-btn">{c.b} <Icon name="arrow" size={15} /></span></div>
          </a>
        );
      })}
    </div></section>
  );
}

// ---------- mobile menu + cart drawer live outside the header ----------
export function MobileMenu() {
  const { layout, ui } = useApp();
  const [open, setOpen] = useState({});
  const st = layout.store;
  const tog = (k) => setOpen({ ...open, [k]: !open[k] });
  return (
    <div className={`yd yd-mobile${ui.mobile ? ' is-open' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) ui.setMobile(false); }}>
      <div className="yd-mobile-panel">
        <div className="yd-mobile-head">
          <a href="/" className="yd-mobile-logo" aria-label={st.name}><img src={siteLogo(st)} alt={st.name} /></a>
          <button className="yd-mobile-close" type="button" aria-label="Close menu" onClick={() => ui.setMobile(false)}><Icon name="close" size={24} /></button>
        </div>
        <ul className="yd-mobile-menu">
          {(layout.menu || []).map((l, i) => (
            <li className="yd-mm" key={i}>
              <div className="yd-mm-row"><a href={l.url}>{l.title}</a>{l.items?.length ? <button type="button" className={`yd-mm-tog${open[i] ? ' is-open' : ''}`} aria-expanded={!!open[i]} onClick={() => tog(i)}><Icon name="chevron" size={18} /></button> : null}</div>
              {l.items?.length ? (
                <ul className="yd-mm-sub" hidden={!open[i]}>
                  <li><a href={l.url} className="yd-mm-all">All {l.title}</a></li>
                  {l.items.map((c, j) => (
                    <li className="yd-mm" key={j}>
                      <div className="yd-mm-row"><a href={c.url}>{c.title}</a>{c.items?.length ? <button type="button" className={`yd-mm-tog${open[`${i}-${j}`] ? ' is-open' : ''}`} aria-expanded={!!open[`${i}-${j}`]} onClick={() => tog(`${i}-${j}`)}><Icon name="chevron" size={16} /></button> : null}</div>
                      {c.items?.length ? <ul className="yd-mm-sub" hidden={!open[`${i}-${j}`]}>{c.items.map((g, k) => <li key={k}><a href={g.url}>{g.title}</a></li>)}</ul> : null}
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
          <li><a href="/pages/brands">Brands</a></li>
        </ul>
        <div className="yd-mobile-foot">
          <a href={layout.customer ? '/account' : '/account/login'}><Icon name="user" size={20} /> {layout.customer ? 'My Account' : 'Sign In / Register'}</a>
          <a href="/pages/wishlist"><Icon name="heart" size={20} /> Wishlist</a>
        </div>
      </div>
    </div>
  );
}

export function CartDrawer() {
  const { cart, layout } = useApp();
  const t = cart.data;
  const money = useMoney();
  const pct = t && t.freeOver ? Math.min(100, Math.round((t.subtotal / t.freeOver) * 100)) : 0;
  return (
    <div className={`yd yd-drawer${cart.isOpen ? ' is-open' : ''}`} aria-hidden={!cart.isOpen}>
      <div className="yd-drawer-overlay" onClick={cart.close} />
      <aside className="yd-drawer-panel" role="dialog" aria-label="Cart">
        <div className="yd-drawer-head"><h3>Your Cart (<span>{cart.count}</span>)</h3><button type="button" onClick={cart.close} aria-label="Close"><Icon name="close" size={26} /></button></div>
        {t && t.freeOver > 0 && layout.store.freeShipBar ? <div className="yd-freeship" data-yd-freeship><p>{t.freeLeft > 0 ? <>Add <b>{money(t.freeLeft)}</b> more for <b>FREE shipping</b></> : <>🎉 You have unlocked <b>FREE shipping!</b></>}</p><i><em style={{ width: `${pct}%` }} /></i></div> : null}
        <div className="yd-drawer-items">
          {!t ? <p className="yd-drawer-empty">Loading…</p> : !t.lines.length ? (
            <div className="yd-drawer-empty"><p>Your cart is empty</p><a className="yd-btn" href="/collections/all" onClick={cart.close}>Start Shopping</a></div>
          ) : t.lines.map((l) => (
            <div className="yd-line" key={l.variantId}>
              <a href={`/products/${l.handle}`} className="yd-line-img" onClick={cart.close}>{l.image ? <Img src={l.image} w={180} alt="" /> : null}</a>
              <div className="yd-line-info"><a href={`/products/${l.handle}`} onClick={cart.close}>{l.title}</a>{l.variant ? <small>{l.variant}</small> : null}
                <div className="yd-line-row"><div className="yd-qty yd-qty-sm"><button type="button" aria-label="Decrease" onClick={() => cart.update(l.variantId, l.qty - 1)}>−</button><input type="number" value={l.qty} min="0" aria-label="Quantity" onChange={(e) => cart.update(l.variantId, Number(e.target.value))} /><button type="button" aria-label="Increase" onClick={() => cart.update(l.variantId, l.qty + 1)}>+</button></div>
                  <b>{money(l.total)}{l.compare && l.compare > l.unit ? <> <s>{money(l.compare * l.qty)}</s></> : null}</b></div>
                <button type="button" className="yd-line-remove" onClick={() => cart.update(l.variantId, 0)}>Remove</button>
              </div>
            </div>
          ))}
        </div>
        <div className="yd-drawer-foot" hidden={!t?.lines.length}>
          <div className="yd-drawer-sub"><span>Subtotal</span><b>{money(t?.subtotal)}</b></div>
          <p className="yd-drawer-note">{layout.store.cartNote}</p>
          <a href="/checkout" className={`yd-btn yd-btn-orange yd-drawer-checkout${!t?.lines.length ? ' is-off' : ''}`} onClick={cart.close}>Checkout <Icon name="arrow" size={20} /></a>
          <a href="/cart" className="yd-drawer-view" onClick={cart.close}>View Cart</a>
        </div>
      </aside>
    </div>
  );
}

// ---------- home sections ----------
function HeroBanners({ s, blocks }) {
  const logoSrc = siteLogo(useApp().layout.store);
  const [i, setI] = useState(0);
  const n = blocks.length;
  const timer = useRef(null);
  const x0 = useRef(null);
  const play = () => { clearInterval(timer.current); if (s.autoplay && n > 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches) timer.current = setInterval(() => setI((k) => (k + 1) % n), (Number(s.speed) || 5) * 1000); };
  useEffect(() => { play(); return () => clearInterval(timer.current); }, [n]);
  const go = (k) => { setI((k + n) % n); play(); };
  return (
    <section className="yd yhb" style={{ '--yhb-pt': `${s.pt}px`, '--yhb-pb': `${s.pb}px` }} onMouseEnter={() => clearInterval(timer.current)} onMouseLeave={play}>
      <div className="yhb-view">
        <div className="yhb-track" style={{ transform: `translateX(-${i * 100}%)` }}
          onTouchStart={(e) => { x0.current = [e.touches[0].clientX, e.touches[0].clientY]; }}
          onTouchEnd={(e) => { if (!x0.current) return; const dx = e.changedTouches[0].clientX - x0.current[0], dy = e.changedTouches[0].clientY - x0.current[1]; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(i + (dx < 0 ? 1 : -1)); x0.current = null; }}>
          {blocks.map((b, k) => {
            const t = b.settings, art = t.art || '1', link = t.button_link || '/collections/all';
            const full = pic(t.full_desktop);
            const H = k === 0 ? 'h1' : 'h2';
            const logos = [1, 2, 3, 4, 5, 6, 7, 8].map((n2) => ({ img: pic(t[`brand_${n2}`]), link: t[`brand_${n2}_link`] })).filter((x) => x.img);
            return (
              <div key={k} className={`yhb-slide${full ? ' is-full' : ''}`} style={{ '--bg': t.bg, '--bg2': t.bg2 }} role="group" aria-roledescription="slide" aria-label={`${k + 1} / ${n}`} aria-hidden={k !== i}>
                {full ? (
                  <a className="yhb-full" href={link} aria-label={`${t.title_1} ${t.title_2}`}><picture>{pic(t.full_mobile) ? <source media="(max-width: 767px)" srcSet={pic(t.full_mobile)} /> : null}<img src={full} alt={t.title_1} loading={k ? 'lazy' : 'eager'} /></picture></a>
                ) : (
                  <>
                    <div className="yd-wrap yhb-in">
                      <div className="yhb-text">
                        {s.show_logo ? <><a className="yhb-logo" href="/" tabIndex={-1}><img src={logoSrc} alt="" width="757" height="254" loading="eager" /></a>{s.tagline ? <span className="yhb-tag">{s.tagline}</span> : null}</> : null}
                        <H className="yhb-h">{t.title_1}<span>{t.title_2}</span></H>
                        <Html className="yhb-p" html={t.text} />
                        {t.button_label ? <a className="yhb-btn" href={link} tabIndex={k === i ? 0 : -1}>{t.button_label} <Icon name="arrow" size={18} /></a> : null}
                      </div>
                      <a className="yhb-visual" href={link} tabIndex={-1} aria-hidden="true">
                        <picture>{pic(t.image_mobile) ? <source media="(max-width: 767px)" srcSet={pic(t.image_mobile)} /> : null}
                          <img src={wide(t.image) || asset(`yd-hb${art}-visual.jpg`)} alt="" width="1300" height="592" loading={k === 0 ? 'eager' : 'lazy'} fetchpriority={k === 0 ? 'high' : undefined} /></picture>
                      </a>
                    </div>
                    {t.show_brands ? (
                      <div className="yd-wrap yhb-bwrap"><div className="yhb-bar">
                        {t.brands_label ? <span className="yhb-pill">{t.brands_label}</span> : null}
                        <div className="yhb-logos">{logos.length ? logos.map((l, j) => <a key={j} href={l.link || t.more_link || '#'} className="yhb-logo-i"><img src={l.img} alt="" loading="lazy" /></a>) : <img className="yhb-strip" src={asset(`yd-hb${art}-brands.png`)} alt="Top brands" width="1600" height="100" loading="lazy" />}</div>
                        {t.more_label ? <a className="yhb-more" href={t.more_link || '/pages/brands'}>{t.more_label}</a> : null}
                      </div></div>
                    ) : null}
                  </>
                )}
              </div>
            );
          })}
        </div>
        {n > 1 ? <><button type="button" className="yhb-arrow is-prev" aria-label="Previous banner" onClick={() => go(i - 1)}><Icon name="arrow" size={18} /></button><button type="button" className="yhb-arrow is-next" aria-label="Next banner" onClick={() => go(i + 1)}><Icon name="arrow" size={18} /></button></> : null}
      </div>
      {n > 1 ? <div className="yhb-dots">{blocks.map((_, k) => <button key={k} type="button" aria-label={`Banner ${k + 1}`} className={k === i ? 'is-on' : ''} onClick={() => go(k)} />)}</div> : null}
    </section>
  );
}

function Features({ s, blocks }) {
  const mon = s.style === 'monuments';
  return (
    <section className={`yd ys-features ys-features-${s.style} yd-features${s.style === 'plain' ? ' yd-features-plain' : ''}${s.compact ? ' yd-features-compact' : ''} yd-sec`} style={pad(s)}>
      {mon ? <><span className="ys-mon is-left" aria-hidden="true" /><span className="ys-mon is-right" aria-hidden="true" /></> : null}
      <div className="yd-wrap">
        {s.heading ? <SecHead title={s.heading} align="center" /> : null}
        <div className="yd-features-grid" style={{ '--n': blocks.length }}>
          {blocks.map((b, i) => <div className="yd-feature" key={i}><span className="yd-feature-icon">{pic(b.settings.image) ? <img src={wide(b.settings.image)} width="48" alt="" /> : <Icon name={b.settings.icon} size={46} />}</span><div><strong>{b.settings.title}</strong><span>{b.settings.text}</span></div></div>)}
        </div>
      </div>
    </section>
  );
}

const DEMO = (title, kind) => {
  const t = String(title).toLowerCase();
  const pick = (col, cat) => (kind === 'col' && col ? col : cat);
  if (/festive|gift/.test(t)) return 'yd-col-5.jpg';
  if (/pooja|puja/.test(t)) return pick('yd-col-6.jpg', 'yd-cat-8.png');
  if (/snack|namkeen/.test(t)) return pick('yd-col-1.png', 'yd-cat-9.png');
  if (/sweet|dessert|mithai/.test(t)) return pick('yd-col-2.png', 'yd-cat-11.png');
  if (/spice|masala/.test(t)) return 'yd-cat-10.png';
  if (/tea|coffee|beverage/.test(t)) return 'yd-cat-12.png';
  if (/baby|kid/.test(t)) return pick('yd-col-3.png', 'yd-cat-3.png');
  if (/kitchen|home/.test(t)) return pick('yd-col-4.png', 'yd-cat-4.png');
  if (/ayurved|wellness|herbal|health/.test(t)) return 'yd-cat-6.png';
  if (/beauty|personal/.test(t)) return 'yd-cat-2.png';
  if (/fashion|cloth/.test(t)) return 'yd-cat-5.png';
  if (/pet/.test(t)) return 'yd-cat-7.png';
  if (/grocer|food|atta|rice|grain|dal/.test(t)) return 'yd-cat-1.png';
  return '';
};

function Categories({ s, blocks, data }) {
  return (
    <section className="yd yd-sec ys-cats" style={pad(s)}>
      <div className="yd-wrap">
        <SecHead title={s.heading} align="left" link={s.view_all_link} label={s.view_all_label} />
        <Slider trackClass="yd-cats-grid" style={{ '--n': Math.min(blocks.length, s.per_row || 7) }}>
          {blocks.map((b, i) => {
            if (data?.items?.[i]?.hidden) return null; // category without products
            const title = b.settings.title || '';
            const d = data?.items?.[i] || {};
            const demo = DEMO(title, 'cat') || (i < 8 ? `yd-cat-${i + 1}.png` : '');
            const src = pic(b.settings.image) || pic(d.image) || (demo ? asset(demo) : '');
            return <a className="yd-cat" href={d.url || '#'} key={i}><div className="yd-cat-img">{src ? <img src={imgUrl(src, 600)} alt={title} loading="lazy" /> : null}</div><h3>{nl2br(title)}</h3></a>;
          })}
        </Slider>
      </div>
    </section>
  );
}

function Promos({ s, blocks }) {
  return (
    <section className="yd yd-sec ys-promos" style={pad(s)}>
      <div className="yd-wrap"><Slider className="yd-mslider" trackClass="yd-promos-grid" style={{ '--n': blocks.length }}>
        {blocks.map((b, i) => {
          const t = b.settings;
          const src = pic(t.image) || (i < 3 ? asset(`yd-promo-${i + 1}.jpg`) : '');
          return (
            <a className="yd-promo" href={t.link || '#'} style={{ background: t.bg }} key={i}>
              {src ? <img className="yd-promo-img" src={imgUrl(src, 600)} alt="" loading="lazy" /> : null}
              <div className="yd-promo-content">
                <h3>{nl2br(t.heading)}</h3>{t.text ? <p>{t.text}</p> : null}
                {t.badge ? <span className="ys-btn ys-btn-red ys-btn-sm ys-promo-badge">{t.badge}</span> : t.button_label ? <span className={`ys-btn ys-btn-${t.button_style || 'orange'} ys-btn-sm`}>{t.button_label} <Icon name="arrow" size={16} /></span> : null}
              </div>
            </a>
          );
        })}
      </Slider></div>
    </section>
  );
}

function Products({ s, data }) {
  const va = s.view_all_link || data?.url;
  return (
    <section className={`yd yd-sec yd-products-home ys-prow ys-prow-${s.card_layout}${s.hx_deal ? ' hx-deals' : ''}`} style={pad(s)}>
      <div className="yd-wrap">
        {s.hx_deal ? <div className="yd-sechead hx-deal-head"><h2 className="yd-sechead-title"><Icon name="bolt" size={28} /> {s.heading}</h2><DealTimer />{va ? <a className="yd-viewall" href={va}>View All Deals <Icon name="arrow" size={16} /></a> : null}</div> : <SecHead title={s.heading} align="left" link={va} label={s.view_all_label} titleLink={s.title_link ? va : ''} />}
        <Slider trackClass="yd-products-grid">{(data?.products || []).map((p) => <ProductCard key={p.id} p={p} layout={s.card_layout} atc={s.atc_label} />)}</Slider>
      </div>
    </section>
  );
}

function Collections({ s, blocks, data }) {
  return (
    <section className="yd yd-sec ys-trend" style={pad(s)}>
      <div className="yd-wrap">
        <SecHead title={s.heading} align="left" link={s.view_all_link} label={s.view_all_label} />
        <Slider trackClass="yd-cols-grid" style={{ '--n': Math.min(blocks.length, 4) }}>
          {blocks.map((b, i) => {
            if (data?.items?.[i]?.hidden) return null; // category without products
            const t = b.settings, d = data?.items?.[i] || {};
            const demo = DEMO(t.title || '', 'col') || (i < 4 ? `yd-col-${i + 1}.png` : '');
            const src = pic(t.image) || pic(d.image) || (demo ? asset(demo) : '');
            return (
              <a className={`yd-col ys-trend-tile is-${t.tone || 'dark'}`} href={d.url || '#'} style={{ '--tile-bg': t.bg || '#FFF3EA' }} key={i}>
                <div className="ys-trend-text"><h3>{nl2br(t.title)}</h3>{t.text ? <p>{t.text}</p> : null}
                  {t.badge ? <span className="ys-btn ys-btn-red ys-btn-sm">{t.badge}</span> : t.button_label ? <span className="ys-btn ys-btn-orange ys-btn-sm">{t.button_label} <Icon name="arrow" size={15} /></span> : null}</div>
                <div className="ys-trend-img">{src ? <img src={imgUrl(src, 600)} alt={t.title} loading="lazy" /> : null}</div>
              </a>
            );
          })}
        </Slider>
      </div>
    </section>
  );
}

function Brands({ s, blocks, data }) {
  const [grid, setGrid] = useState(false);
  const [q, setQ] = useState('');
  const link = s.show_grid ? '#all-brands' : s.view_all_link;
  const items = s.source === 'all' ? (data?.logos || []).map((b) => ({ name: b.name, url: `/pages/brand/${b.handle}`, logo: b.logo })) : blocks.map((b, i) => ({ name: b.settings.name, url: data?.items?.[i]?.url || '#', logo: pic(b.settings.logo) || data?.items?.[i]?.logo }));
  return (
    <section className="yd yd-sec ys-brands" style={pad(s)}>
      <div className="yd-wrap">
        <div onClick={(e) => { if (s.show_grid && e.target.closest('.yd-viewall')) { e.preventDefault(); setGrid(!grid); } }}><SecHead title={s.heading} align="left" link={link} label={s.view_all_label} /></div>
        <Slider trackClass="yd-brands-grid">
          {items.map((b, i) => <a className="yd-brand ys-brand" href={b.url} title={b.name} key={i}>{b.logo ? <Img src={b.logo} w={300} alt={b.name} /> : i < 8 ? <img src={asset(`yd-brand-${i + 1}.jpg`)} alt={b.name} loading="lazy" /> : <span>{b.name}</span>}</a>)}
        </Slider>
        {s.show_grid && data?.all ? (
          <div className="ys-allbrands" id="all-brands" hidden={!grid}>
            <div className="ys-allbrands-head"><b>{s.grid_title || 'All Brands A–Z'}</b><label className="yd-fsearch"><Icon name="search" size={16} /><input type="text" placeholder="Search brands..." value={q} onChange={(e) => setQ(e.target.value)} /></label></div>
            <div className="ys-allbrands-grid">{data.all.filter((b) => !q || b.name.toLowerCase().includes(q.toLowerCase())).map((b) => <a className="ys-allbrands-item" href={`/pages/brand/${b.handle}`} key={b.handle}>{b.logo ? <Img src={b.logo} w={200} alt={b.name} /> : <img className="yd-brand-fallback" src={asset('yd-logo.png')} alt="" loading="lazy" />}<span>{b.name}</span></a>)}</div>
          </div>
        ) : null}
      </div>
    </section>
  );
}

function Testimonials({ s, blocks }) {
  return (
    <section className={`yd yd-sec yd-reviews ys-reviews ys-reviews-${s.style}`} style={{ ...pad(s), '--rv-bg': s.bg, ...(s.style === 'light' ? { background: s.light_bg } : {}) }}>
      <div className="yd-reviews-band"><div className="yd-wrap">
        {s.top_stars ? <div className="ys-reviews-topstars" aria-hidden="true">{[1, 2, 3, 4, 5].map((k) => <Icon key={k} name="star" size={16} />)}</div> : null}
        {s.heading ? <SecHead title={s.heading} align="center" /> : null}
        <Slider trackClass="yd-reviews-list ys-reviews-list">
          {blocks.map((b, i) => {
            const r = b.settings, init = String(r.name || '').split(' ').slice(0, 2).map((w) => w[0] || '').join('').toUpperCase();
            return (
              <figure className="ys-review" key={i}>
                <span className="ys-review-av">{pic(r.avatar) ? <img src={wide(r.avatar)} alt={r.name} loading="lazy" /> : init}</span>
                <div className="ys-review-body">
                  <figcaption><b>{r.name}</b>{r.verified !== false ? <span className="ys-review-check" title="Verified buyer"><svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 1.5l2.6 1.9 3.2-.1 1 3 2.6 1.9-1 3.1 1 3.1-2.6 1.9-1 3-3.2-.1L12 22.5l-2.6-1.9-3.2.1-1-3-2.6-1.9 1-3.1-1-3.1 2.6-1.9 1-3 3.2.1z" /><path d="m8 12.3 2.7 2.7L16.3 9.4" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg></span> : null}</figcaption>
                  {r.place ? <span className="ys-review-place">{r.place}</span> : null}
                  <div className="ys-review-stars" aria-label={`${r.stars} out of 5 stars`}>{[1, 2, 3, 4, 5].map((k) => <span key={k} className={k > (r.stars || 5) ? 'is-off' : ''}><Icon name="star" size={16} /></span>)}</div>
                  <blockquote>“{r.text}”</blockquote>
                </div>
              </figure>
            );
          })}
        </Slider>
      </div></div>
    </section>
  );
}

function Story({ s, blocks }) {
  const demo = ['yd-story-1.png', 'yd-story-2.png', 'yd-story-3.png', 'yd-story-4.png', 'yd-story-5.png'];
  const acc = String(s.heading_accent || '');
  const parts = s.heading_italic && acc.includes(s.heading_italic) ? acc.split(s.heading_italic) : null;
  return (
    <section className="yd yd-sec yd-story ys-story" style={{ ...pad(s), background: s.bg }}>
      {s.mandala ? <><span className="ys-story-mandala is-left" aria-hidden="true" /><span className="ys-story-mandala is-right" aria-hidden="true" /></> : null}
      <div className="yd-wrap"><div className="yd-story-box" style={{ '--story-bg': 'transparent' }}>
        <h2 className="yd-story-title"><span>{parts ? <>{parts[0]}<em>{s.heading_italic}</em>{parts.slice(1).join(s.heading_italic)}</> : acc}</span> {s.heading_rest}</h2>
        {blocks.length ? <ul className="yd-story-items">{blocks.map((b, i) => {
          const inner = <><span className="yd-story-img">{pic(b.settings.image) ? <img src={wide(b.settings.image)} alt={b.settings.label} loading="lazy" /> : s.use_demo !== false ? <img src={asset(demo[i % 5])} alt="" loading="lazy" /> : null}</span><b>{b.settings.label}</b></>;
          return <li key={i}>{b.settings.link ? <a href={b.settings.link}>{inner}</a> : inner}</li>;
        })}</ul> : null}
        <Html className="yd-story-text" html={s.text} />
        {s.button_label ? <a className="yd-story-btn" href={s.button_link || '/pages/about-us'}>{s.button_label}</a> : null}
      </div></div>
    </section>
  );
}

function OfferBanner({ s }) {
  return (
    <section className="yd yd-sec" style={pad(s)}><div className="yd-wrap">
      <SecHead title={s.heading} align="left" />
      <a className="yd-offer" href={s.link || '#'}>
        {pic(s.bg_image) ? <img className="yd-offer-bg" src={wide(s.bg_image)} alt="" loading="lazy" /> : <><img className="yd-offer-left" src={wide(s.left_image) || asset('yd-festive-left.jpg')} alt="" loading="lazy" /><img className="yd-offer-right" src={wide(s.right_image) || asset('yd-festive-right.jpg')} alt="" loading="lazy" /></>}
        <div className="yd-offer-content"><h3>{s.title}</h3>{s.text ? <p>{s.text}</p> : null}{s.button_label ? <span className="yd-btn yd-btn-orange">{s.button_label} <Icon name="arrow" size={20} /></span> : null}</div>
      </a>
    </div></section>
  );
}

function TopDeals({ s, blocks, data }) {
  const demoBig = ['yd-cat-6.png', '', 'yd-promo-1.jpg', ''];
  const demoTiles = [['yd-product-5.jpg', 'yd-product-3.jpg'], ['yd-cat-3.png', 'yd-col-3.png'], [], ['yd-product-3.jpg', 'yd-cat-6.png', 'yd-product-5.jpg', 'yd-product-4.jpg']];
  return (
    <section className="yd yd-sec yd-deals" style={pad(s)}><div className="yd-wrap">
      <SecHead title={s.heading} align="left" link={s.link} label={s.link_label} />
      <Slider className="yd-mslider" trackClass="yd-deals-grid">
        {blocks.map((blk, bi) => {
          const b = blk.settings, k = bi % 4;
          const big = pic(b.image) || (s.use_demo !== false && demoBig[k] ? asset(demoBig[k]) : '');
          const tiles = [1, 2, 3, 4].map((n, ti) => {
            const prod = data?.items?.[bi]?.tiles?.[n];
            const label = b[`tile${n}_label`] || prod?.title;
            const img = pic(b[`tile${n}_image`]) || prod?.image || (s.use_demo !== false && label && demoTiles[k][ti] ? asset(demoTiles[k][ti]) : '');
            return label || img ? { label, img, url: b[`tile${n}_link`] || prod?.url || b.link || '#' } : null;
          }).filter(Boolean);
          const layout = big && tiles.length ? 'mix' : big ? 'big' : 'tiles';
          return (
            <article className={`yd-deal is-${layout} tiles-${tiles.length}`} style={{ '--deal-bg': b.bg }} key={bi}>
              <a className="yd-deal-head" href={b.link || '#'}><h3>{b.title}{b.offer ? <> <span className="yd-deal-sep">|</span> <span className="yd-deal-off">{b.offer}</span></> : null}</h3></a>
              <div className="yd-deal-body">
                {big ? <a className="yd-deal-big" href={b.link || '#'}><img src={big} alt={b.title} loading="lazy" />{b.big_label ? <span>{b.big_label}</span> : null}</a> : null}
                {tiles.length ? <div className="yd-deal-tiles">{tiles.map((t, i) => <a className="yd-deal-tile" href={t.url} key={i}><span>{t.label}</span>{t.img ? <img src={t.img} alt="" loading="lazy" /> : null}</a>)}</div> : null}
              </div>
              <a className="yd-deal-shop" href={b.link || '#'}>{b.button_label || 'Shop Now'} <Icon name="arrow" size={16} /></a>
            </article>
          );
        })}
      </Slider>
    </div></section>
  );
}

function IndiaStrip({ s, blocks }) {
  // custom uploaded banner still wins; otherwise the Desistore heritage band (India meets Europe)
  if (s.banner_mode === 'custom' && pic(s.banner)) {
    return <div className="yd ys-strip-pic is-all"><img src={wide(s.banner)} alt={`${s.heading_before || ''} ${s.heading_accent || ''} ${s.heading_after || ''}`} loading="lazy" /></div>;
  }
  return (
    <section className={`yd hx-band${s.layout === 'center' ? ' is-center' : ''}`}>
      <span className="hx-sky" aria-hidden="true" />
      <div className="yd-wrap hx-band-row">
        <div className="hx-band-head">
          <p className="hx-eyebrow"><span>India</span><Icon name="plane" size={16} /><span>Europe</span></p>
          <h2 className="hx-band-title">{s.heading_before} <em>{s.heading_accent}</em> {s.heading_after}</h2>
          <p className="hx-band-sub">{s.subheading || 'Heritage flavours from India, delivered across Europe.'}</p>
        </div>
        {blocks.length && s.layout !== 'center' ? <ul className="hx-band-items">{blocks.map((b, i) => {
          const inner = <><span className="hx-band-ic">{pic(b.settings.image) ? <img src={wide(b.settings.image)} alt="" loading="lazy" /> : <StripIcon name={b.settings.icon} />}</span><span className="hx-band-label">{nl2br(b.settings.label)}</span></>;
          return <li key={i}>{b.settings.link ? <a href={b.settings.link}>{inner}</a> : inner}</li>;
        })}</ul> : null}
      </div>
    </section>
  );
}

function CtaBanner({ s, blocks }) {
  // removed from the storefront design (Dec 2026) – section stays valid in saved templates but renders nothing
  if (!s.force_show) return null;
  return (
    <section className="yd yd-sec" style={pad(s)}><div className="yd-wrap"><div className="yd-cta" style={{ background: s.bg }}>
      <div className="yd-cta-img"><img src={wide(s.image) || asset('yd-promo-1.jpg')} alt="" loading="lazy" /></div>
      <div className="yd-cta-text"><h3>{s.heading}{s.highlight ? <em>{s.highlight}</em> : null}</h3>{s.text ? <p>{s.text}</p> : null}</div>
      <div className="yd-cta-icons">{blocks.map((b, i) => <div key={i}><Icon name={b.settings.icon} size={32} /><span>{nl2br(b.settings.text)}</span></div>)}</div>
    </div></div></section>
  );
}

// ---------- footer ----------
export function WhyEurope({ name }) {
  const { layout } = useApp();
  const brand = name || layout?.store?.name || 'Desi Store';
  const items = [['cart', 'Wide Range', 'Indian & Global Products'], ['award', 'Authentic', '& Trusted Brands'], ['leaf', 'Quality', 'Assured'], ['euro', 'Made for Europe', 'Fast & Reliable Delivery']];
  return (
    <section className="ds-why">
      <img className="ds-why-l" src={asset('ds-why-left.webp')} alt="" loading="lazy" />
      <img className="ds-why-r" src={asset('ds-why-right.webp')} alt="" loading="lazy" />
      <div className="ds-why-in">
        <h2>Why Shop from {brand}?</h2>
        <ul>{items.map(([ic, t, d], i) => <li key={i}><Icon name={ic} size={30} /><b>{t}</b><span>{d}</span></li>)}</ul>
      </div>
    </section>
  );
}

export function DealTimer() {
  const [t, setT] = useState('');
  useEffect(() => {
    const tick = () => { const n = new Date(); const e = new Date(n); e.setHours(24, 0, 0, 0); const d = Math.max(0, Math.floor((e - n) / 1000)); const p = (x) => String(x).padStart(2, '0'); setT(`${p(Math.floor(d / 3600))} : ${p(Math.floor((d % 3600) / 60))} : ${p(d % 60)}`); };
    tick(); const i = setInterval(tick, 1000); return () => clearInterval(i);
  }, []);
  return <span className="hx-timer"><Icon name="clock" size={16} /> Ends in <b>{t || '-- : -- : --'}</b></span>;
}

const SOCIAL = {
  facebook: 'M20 2H4a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h8.6v-7.7H10v-3h2.6V9.1c0-2.6 1.6-4 3.9-4l2.3.1v2.7h-1.6c-1.3 0-1.5.6-1.5 1.5v1.9h3l-.4 3h-2.6V22H20a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2z',
  instagram: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 8.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4zM17.3 5.5a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zM12 2c-2.7 0-3 0-4.1.1C4.3 2.2 2.2 4.3 2.1 7.9 2 9 2 9.3 2 12s0 3 .1 4.1c.1 3.6 2.2 5.7 5.8 5.8 1.1.1 1.4.1 4.1.1s3 0 4.1-.1c3.6-.1 5.7-2.2 5.8-5.8.1-1.1.1-1.4.1-4.1s0-3-.1-4.1c-.1-3.6-2.2-5.7-5.8-5.8C15 2 14.7 2 12 2zm0 1.8c2.7 0 3 0 4 .1 2.6.1 3.9 1.4 4 4 .1 1 .1 1.4.1 4.1s0 3-.1 4c-.1 2.6-1.4 3.9-4 4-1 .1-1.3.1-4 .1s-3 0-4-.1c-2.6-.1-3.9-1.4-4-4-.1-1-.1-1.3-.1-4s0-3 .1-4c.1-2.6 1.4-3.9 4-4 1-.1 1.3-.1 4-.1z',
  youtube: 'M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.7 15.1V8.9l5.8 3.1z',
  x: 'M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.3L5.3 21H2.2l7.2-8.3L1.8 3h6.4l4.4 5.8zm-1.1 16.2h1.7L7.4 4.7H5.6z',
  pinterest: 'M12 2a10 10 0 0 0-3.6 19.3c-.1-.8-.2-2 0-2.9l1.2-5s-.3-.6-.3-1.5c0-1.4.8-2.4 1.8-2.4.9 0 1.3.6 1.3 1.4 0 .9-.5 2.1-.8 3.3-.2 1 .5 1.8 1.5 1.8 1.8 0 3.1-1.9 3.1-4.6 0-2.4-1.7-4.1-4.2-4.1a4.3 4.3 0 0 0-4.5 4.3c0 .9.3 1.8.7 2.3l.1.4-.3 1.1c0 .2-.2.3-.4.2-1.3-.6-2.1-2.5-2.1-4 0-3.2 2.4-6.2 6.8-6.2 3.6 0 6.3 2.5 6.3 5.9 0 3.5-2.2 6.4-5.3 6.4-1 0-2-.5-2.3-1.2l-.6 2.4c-.2.9-.9 2-1.3 2.7A10 10 0 1 0 12 2z',
  whatsapp: 'M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.8 14.2c-.2.7-1.4 1.3-2 1.4-.5.1-1.2.1-1.9-.1-.4-.1-1-.3-1.7-.6-3-1.3-5-4.3-5.1-4.5-.2-.2-1.2-1.6-1.2-3.1s.8-2.2 1-2.5c.3-.3.6-.4.8-.4h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.3.5-.4.5c-.1.1-.3.3-.1.6.2.3.7 1.2 1.6 2 1.1 1 2 1.3 2.3 1.4.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.5.3.1.1.1.7-.1 1.4z',
};
export const TRUST = [['truck', 'Fast & Reliable Delivery', 'Across Europe'], ['checkcircle', '100% Authentic Products', 'Trusted Indian & Global Brands'], ['repeat', 'Easy Returns', '14 Days Hassle-Free'], ['lock', 'Secure Payments', 'Card, PayPal & More']];
export function TrustRow() {
  return <div className="ds-wrap"><ul className="ds-trust">{TRUST.map(([ic, t, d], i) => <li key={i}><Icon name={ic} size={34} /><div><b>{t}</b><span>{d}</span></div></li>)}</ul></div>;
}
function Footer({ s }) {
  const { layout, page } = useApp();
  const [open, setOpen] = useState({});
  const [news, setNews] = useState({ email: '', done: false, err: '' });
  const wa = String(s.whatsapp || layout.store.whatsapp || '').replace(/[^\d]/g, '');
  const yr = new Date().getFullYear();
  const sub = async (e) => { e.preventDefault(); const r = await api('/newsletter', { email: news.email }); setNews(r.error ? { ...news, err: r.error } : { email: '', done: true, err: '' }); };
  const cats = (layout.menu || []).slice(0, 7).map((l) => [l.title, l.url]);
  const cols = [
    ['Quick Links', [['About Us', '/pages/about-us'], ['Contact Us', '/pages/contact'], ['Track Your Order', '/pages/track-order'], ['FAQs', '/pages/faqs'], ['Offers & Deals', '/pages/offers'], ['Our Brands', '/pages/brands']]],
    ['Customer Support', [['My Account', '/account'], ['Orders & Returns', '/account#orders'], ['Shipping Policy', '/pages/shipping-policy'], ['Refund Policy', '/pages/refund-policy'], ['Terms & Conditions', '/pages/terms-of-service'], ['Privacy Policy', '/pages/privacy-policy']]],
    ['Categories', [...cats, ['All Categories', '/collections']]],
  ];
  const socials = [['facebook', s.facebook], ['instagram', s.instagram], ['youtube', s.youtube], ['x', s.twitter || s.x], ['pinterest', s.pinterest], ['whatsapp', wa ? `https://wa.me/${wa}` : '']].filter((x) => x[1]);
  const android = s.app_android || layout.store.appAndroid || '#';
  const ios = s.app_ios || layout.store.appIos || '#';
  return (
    <>
      {page?.type !== 'checkout' ? <TrustRow /> : null}
      {page?.type === 'home' ? <WhyEurope /> : null}
      {s.show_news !== false ? (
        <div className="ds-wrap"><div className="ds-news">
          <div className="ds-news-text"><Icon name="mail" size={44} /><h2>Stay Updated with<br /><span>Exclusive Offers &amp; New Arrivals</span></h2></div>
          <form className="ds-news-form" onSubmit={sub}>
            {news.done ? <p className="ds-news-ok"><Icon name="checkcircle" size={18} /> {s.news_success || 'Thanks for subscribing!'}</p> : <>
              <input type="email" required autoComplete="email" aria-label="Email address" placeholder="Enter your email address" value={news.email} onChange={(e) => setNews({ ...news, email: e.target.value })} />
              <button type="submit">Subscribe</button></>}
            {news.err ? <p className="ds-news-err">{news.err}</p> : null}
          </form>
          <img className="ds-news-eu" src={asset('yd-eu-stars.svg')} alt="" width="74" height="74" />
        </div></div>
      ) : null}
      <footer className="ds-footer">
        <div className="ds-wrap ds-foot-grid">
          <div className="ds-foot-brand">
            <div className="ds-foot-logorow"><a href="/" className="ds-foot-logo"><img src={siteLogoWhite(layout.store)} alt={layout.store.name} width="190" height="55" /></a><span className="ds-foot-tag">Indian Products<br />Across Europe</span></div>
            <p>{layout.store.name || 'Desi Store'} brings you a wide range of authentic Indian groceries, daily essentials, beauty, wellness and more — delivered across Europe.</p>
            <div className="ds-social">{socials.map(([k, u]) => <a key={k} href={u} target="_blank" rel="noopener noreferrer" aria-label={k}><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d={SOCIAL[k]} /></svg></a>)}</div>
          </div>
          {cols.map(([h, links], i) => (
            <div className={`ds-fcol${open[i] ? ' is-open' : ''}`} key={h}>
              <button type="button" className="ds-fcol-head" aria-expanded={!!open[i]} onClick={() => setOpen({ ...open, [i]: !open[i] })}>{h}<Icon name="chevron" size={14} /></button>
              <ul>{links.map(([t, u]) => <li key={t}><a href={u}>{t}</a></li>)}</ul>
            </div>
          ))}
          <div className="ds-fapp">
            <b className="ds-fcol-title">Download Our App</b>
            <p>Shop anytime, anywhere!</p>
            <div className="ds-fapp-row">
              <img className="ds-qr" src="/qr.svg" alt={`QR code to open ${layout.store.name || 'Desi Store'}`} width="96" height="96" loading="lazy" />
              <div className="ds-stores">
                <a className="ds-store" href={android} target={android === '#' ? undefined : '_blank'} rel="noopener noreferrer"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="#34A853" d="M3.6 2.2 13.4 12l-9.8 9.8c-.4-.2-.6-.6-.6-1.1V3.3c0-.5.2-.9.6-1.1z" /><path fill="#FBBC04" d="m16.7 15.3-3.3-3.3 3.3-3.3 3.8 2.2c.9.5.9 1.8 0 2.3z" /><path fill="#EA4335" d="m13.4 12 3.3 3.3-11.6 6.7c-.5.3-1 .2-1.5-.2z" /><path fill="#4285F4" d="M3.6 2.2c.5-.4 1-.5 1.5-.2l11.6 6.7-3.3 3.3z" /></svg><span><small>GET IT ON</small>Google Play</span></a>
                <a className="ds-store" href={ios} target={ios === '#' ? undefined : '_blank'} rel="noopener noreferrer"><svg viewBox="0 0 14 17" width="20" height="22" aria-hidden="true"><path fill="currentColor" d="M11.6 9c0-2 1.7-3 1.8-3-1-1.4-2.5-1.6-3-1.6-1.3-.1-2.5.8-3.2.8-.6 0-1.6-.7-2.7-.7C3.1 4.5 1.8 5.3 1 6.6c-1.5 2.6-.4 6.5 1.1 8.6.7 1 1.5 2.2 2.6 2.1 1-.1 1.4-.7 2.7-.7 1.2 0 1.6.7 2.7.6 1.1 0 1.8-1 2.5-2.1.8-1.2 1.1-2.3 1.1-2.4 0 0-2.1-.8-2.1-3.7zM9.6 3c.6-.7 1-1.7.9-2.7-.9 0-1.9.6-2.5 1.3-.5.6-1 1.6-.9 2.6 1 .1 1.9-.5 2.5-1.2z" /></svg><span><small>Download on the</small>App Store</span></a>
              </div>
            </div>
          </div>
        </div>
        <div className="ds-foot-bar"><div className="ds-wrap ds-foot-bar-row">
          <span>© {yr} {layout.store.name || 'Desi Store'}. All Rights Reserved.</span>
          {layout.fx?.credit ? <a className="ds-fx-credit" href="https://www.exchangerate-api.com" rel="noopener" target="_blank" style={{ fontSize: 11, opacity: 0.7, color: 'inherit' }}>Rates By Exchange Rate API</a> : null}
          {s.show_payment !== false ? <div className="ds-pay"><span>We Accept</span><PayIcons list="visa,master,paypal,apple_pay,google_pay,klarna" /></div> : null}
        </div></div>
      </footer>
    </>
  );
}
export function PayIcons({ list }) {
  const names = String(list || 'visa,master,paypal,apple_pay,google_pay,klarna').split(',').map((x) => x.trim()).filter(Boolean);
  const mark = {
    visa: <b className="pm pm-visa">VISA</b>,
    master: <b className="pm pm-master" aria-label="Mastercard"><i /><i /></b>,
    american_express: <b className="pm pm-amex">AMEX</b>,
    paypal: <b className="pm pm-paypal"><em>Pay</em>Pal</b>,
    apple_pay: <b className="pm pm-apple"><svg viewBox="0 0 14 17" width="12" height="14" aria-hidden="true"><path fill="currentColor" d="M11.6 9c0-2 1.7-3 1.8-3-1-1.4-2.5-1.6-3-1.6-1.3-.1-2.5.8-3.2.8-.6 0-1.6-.7-2.7-.7C3.1 4.5 1.8 5.3 1 6.6c-1.5 2.6-.4 6.5 1.1 8.6.7 1 1.5 2.2 2.6 2.1 1-.1 1.4-.7 2.7-.7 1.2 0 1.6.7 2.7.6 1.1 0 1.8-1 2.5-2.1.8-1.2 1.1-2.3 1.1-2.4 0 0-2.1-.8-2.1-3.7zM9.6 3c.6-.7 1-1.7.9-2.7-.9 0-1.9.6-2.5 1.3-.5.6-1 1.6-.9 2.6 1 .1 1.9-.5 2.5-1.2z" /></svg>Pay</b>,
    google_pay: <b className="pm pm-gpay"><span>G</span>Pay</b>,
    klarna: <b className="pm pm-klarna">Klarna.</b>,
    upi: <b className="pm pm-upi">UPI</b>,
    discover: <b className="pm pm-disc">DISCOVER</b>,
  };
  return <>{names.map((n) => <span key={n} className="yd-paytxt dx-pay">{mark[n] || n}</span>)}</>;
}

function BottomNav({ s, blocks }) {
  const { ui, path, cart } = useApp();
  if (!blocks.length) return null;
  return (
    <nav className="yd yd-bnav" aria-label="Quick navigation" style={{ '--yd-bnav-active': s.active }}>
      {blocks.map((b, i) => {
        const t = b.settings;
        if (t.action === 'menu') return <button type="button" className="yd-bnav-item" key={i} onClick={() => ui.setMobile(true)}><Icon name={t.icon} size={26} /><span>{t.label}</span></button>;
        if (t.action === 'cart') return <a className="yd-bnav-item" href="/cart" key={i} onClick={(e) => { e.preventDefault(); cart.open(); }}><Icon name={t.icon} size={26} /><span>{t.label}</span></a>;
        const href = t.action === 'account' ? '/account' : t.action === 'search' ? '/search' : t.link || '/';
        const active = href === path || (t.action === 'account' && path.startsWith('/account'));
        return <a className={`yd-bnav-item${active ? ' is-active' : ''}`} href={href} key={i}><Icon name={t.icon === 'home' && active ? 'homefill' : t.icon} size={26} /><span>{t.label}</span></a>;
      })}
    </nav>
  );
}

// ---------- content page sections ----------
function BrandsHero({ s, blocks }) {
  const { page } = useApp();
  return (
    <section className="yd ys-bhero-sec"><div className="yd-wrap">
      <nav className="yd-crumbs" aria-label="Breadcrumb"><a href="/"><Icon name="home" size={16} /> Home</a><span>›</span><b>{page?.page?.title || 'Brands'}</b></nav>
      <div className="ys-bhero" style={{ '--bh-bg': s.bg }}>
        <span className="ys-watermark" aria-hidden="true" />
        <img className="ys-bhero-img" src={wide(s.image) || asset('yd-brands-hero.jpg')} alt="" width="1120" height="368" loading="eager" />
        <div className="ys-bhero-text">
          {s.eyebrow ? <p className="ys-eyebrow"><Mark size={18} />{s.eyebrow}</p> : null}
          <h1>{nl2br(s.heading)}</h1>{s.text ? <p className="ys-bhero-desc">{s.text}</p> : null}
          {s.button_label ? <a className="ys-btn ys-btn-orange" href={s.button_link || '#all-brands'}>{s.button_label} <Icon name="arrow" size={18} /></a> : null}
        </div>
      </div>
      {s.story_heading ? (
        <div className="ys-bstory">
          <div className="ys-bstory-img"><img src={wide(s.story_image) || asset('yd-brand-story.jpg')} alt="" width="642" height="284" loading="lazy" /></div>
          <div className="ys-bstory-text"><h2 className="ys-bstory-title"><Mark size={26} />{s.story_heading}</h2><Html className="ys-bstory-rte" html={s.story_text} />
            {blocks.length ? <ul className="ys-bstory-points">{blocks.map((b, i) => <li key={i}><span><Icon name={b.settings.icon} size={26} /></span><b>{nl2br(b.settings.title)}</b></li>)}</ul> : null}</div>
          {s.story_art ? <span className="ys-bstory-art" aria-hidden="true" /> : null}
        </div>
      ) : null}
    </div></section>
  );
}

function About({ s, blocks }) {
  const { page } = useApp();
  return (
    <div className="yd yd-cpage yd-about"><div className="yd-wrap">
      <nav className="yd-crumbs" aria-label="Breadcrumb"><a href="/"><Icon name="home" size={16} /> Home</a><span>›</span><b className="is-current">{page?.page?.title || 'About Us'}</b></nav>
      <div className="yd-ahero">
        <div className="yd-ahero-text"><h1><span>{s.title_1}</span><em>{s.title_2}</em></h1>{s.text ? <p>{s.text}</p> : null}
          <ul className="yd-ahero-badges">{[1, 2, 3].map((k) => (s[`badge${k}_text`] ? <li key={k}><Icon name={s[`badge${k}_icon`]} size={30} /><span>{nl2br(s[`badge${k}_text`])}</span></li> : null))}</ul></div>
        <div className="yd-ahero-img"><img src={wide(s.hero_image) || asset('yd-about-hero.jpg')} alt="" width="542" height="270" /></div>
      </div>
      <div className="yd-astory"><div className="yd-astory-img"><img src={wide(s.story_image) || asset('yd-about-story.jpg')} width="419" height="262" alt="" loading="lazy" /></div>
        <div className="yd-astory-text"><h2 className="yd-uline">{s.story_title}</h2><Html className="yd-rte" html={s.story_text || page?.page?.body} /></div></div>
      <div className="yd-amv">
        <div className="yd-amv-card"><span className="yd-amv-ic"><Icon name="target" size={44} /></span><div><h3>{s.mission_title}</h3><p>{s.mission_text}</p></div></div>
        <div className="yd-amv-card yd-amv-card-blue"><span className="yd-amv-ic"><Icon name="eye" size={44} /></span><div><h3>{s.vision_title}</h3><p>{s.vision_text}</p></div></div>
      </div>
      {blocks.length ? <div className="yd-afeat">{blocks.map((b, i) => <div className="yd-afeat-item" key={i}><Icon name={b.settings.icon} size={46} /><h3>{b.settings.title}</h3><p>{b.settings.text}</p></div>)}</div> : null}
    </div></div>
  );
}

function Track({ s }) {
  const [f, setF] = useState({ number: '', email: '' });
  const [err, setErr] = useState('');
  const { navigate } = useApp();
  const go = async (e) => { e.preventDefault(); setErr(''); const r = await api('/track', f); if (r.error) setErr(r.error); else navigate(r.redirect); };
  return (
    <div className="yd yd-cpage"><div className="yd-wrap">
      <nav className="yd-crumbs" aria-label="Breadcrumb"><a href="/"><Icon name="home" size={16} /> Home</a><span>›</span><b className="is-current">{s.title || 'Track Your Order'}</b></nav>
      <div className="yd-trackpage">
        <div className="yd-ccard yd-track-card">
          <h1>{s.title || 'Track Your Order'}</h1>{s.text ? <p>{s.text}</p> : null}
          <form className="yd-track-form" onSubmit={go}>
            <label>Order number<input required value={f.number} onChange={(e) => setF({ ...f, number: e.target.value })} placeholder="e.g. DS1A2B3C" /></label>
            <label>Email<input type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="you@example.com" /></label>
            {err ? <p className="yd-form-err">{err}</p> : null}
            <button className="yd-btn yd-btn-orange" type="submit"><Icon name="search" size={18} /> Track Order</button>
          </form>
        </div>
        <aside className="yd-trackpage-side">
          <div className="yd-ccard yd-mini"><h3><Icon name="support" size={24} /> {s.help_title || 'Need help?'}</h3><p>{s.help_text}</p><a className="yd-btn yd-btn-orange yd-btn-sm" href={s.help_link || '/pages/contact'}><Icon name="mail" size={18} /> Contact Support</a>{s.phone ? <a className="yd-phelp-line" href={`tel:${s.phone.replace(/ /g, '')}`}><Icon name="phone" size={18} /> {s.phone}</a> : null}</div>
          <div className="yd-ccard yd-mini"><h3><Icon name="info" size={24} /> Good to know</h3><div className="yd-checks yd-rte"><ul><li>Your order number is in the confirmation email.</li><li>Tracking details appear once your order ships.</li><li>International deliveries may take a few extra days at customs.</li></ul></div></div>
        </aside>
      </div>
    </div></div>
  );
}

function Contact({ s, blocks = [] }) {
  const { layout } = useApp();
  const me = layout?.customer;
  const [f, setF] = useState({ name: me?.name || '', email: me?.email || '', phone: '', subject: '', message: '' });
  const [state, setState] = useState('');
  const send = async (e) => { e.preventDefault(); setState('…'); const r = await api('/contact', f); setState(r.error ? r.error : 'ok'); };
  const up = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const wa = String(s.whatsapp || layout?.store?.whatsapp || '').replace(/\D/g, '');
  const subjects = String(s.subjects || 'Order Support, Product Information, Shipping & Delivery, Returns & Refunds, Payment Issue, Feedback, Other').split(',').map((x) => x.trim()).filter(Boolean);
  const why = String(s.why_list || '').split('\n').map((x) => x.trim()).filter(Boolean);
  const title = s.title || 'Contact Us';
  return (
    <div className="yd yd-cpage yd-contact"><div className="yd-wrap">
      <nav className="yd-crumbs" aria-label="Breadcrumb"><a href="/"><Icon name="home" size={16} /> Home</a><span>›</span><b className="is-current">{title}</b></nav>
      <div className="yd-phero yd-phero-bar">
        <div className="yd-phero-text"><h1>{title}</h1>{s.text ? <p>{s.text}</p> : null}</div>
        <img className="yd-phero-img" src={wide(s.hero_image) || asset('yd-contact-hero2.png')} alt="" width="590" height="120" />
      </div>
      <div className="yd-contact-grid">
        <div className="yd-ccard yd-contact-info">
          <h2>{s.info_title || 'Get in Touch'}</h2>
          <ul className="yd-cinfo">
            {s.address ? <li><span className="yd-cinfo-ic"><Icon name="pin" size={24} /></span><div><b>Our Address</b><p>{nl2br(s.address)}</p></div></li> : null}
            {s.email ? <li><span className="yd-cinfo-ic"><Icon name="mail" size={24} /></span><div><b>Email Us</b><p><a href={`mailto:${s.email}`}>{s.email}</a></p></div></li> : null}
            {s.phone || wa ? <li><span className="yd-cinfo-ic"><Icon name="phone" size={24} /></span><div><b>Call / WhatsApp</b><p>{s.phone ? <a href={`tel:${String(s.phone).replace(/\s/g, '')}`}>{s.phone}</a> : `+${wa}`}</p></div>
              {wa ? <a className="yd-cinfo-wa" href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp"><svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="17" fill="#25d366" /><path fill="#fff" d="M17 8.2a8.7 8.7 0 0 0-7.5 13.2L8.3 25.8l4.5-1.2A8.7 8.7 0 1 0 17 8.2Zm0 15.9a7.2 7.2 0 0 1-3.7-1l-.3-.2-2.6.7.7-2.6-.2-.3A7.2 7.2 0 1 1 17 24.1Zm4-5.4c-.2-.1-1.3-.6-1.5-.7-.2-.1-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1a5.9 5.9 0 0 1-2.9-2.6c-.2-.4.2-.4.6-1.2.1-.1 0-.3 0-.4l-.7-1.6c-.2-.4-.4-.4-.5-.4h-.5a.9.9 0 0 0-.6.3 2.6 2.6 0 0 0-.8 1.9 4.5 4.5 0 0 0 1 2.4 10.3 10.3 0 0 0 4 3.5c1.5.6 2 .7 2.8.6a2.3 2.3 0 0 0 1.5-1.1 1.9 1.9 0 0 0 .1-1.1c0-.1-.2-.2-.4-.3Z" /></svg></a> : null}</li> : null}
            {s.hours ? <li><span className="yd-cinfo-ic"><Icon name="clock" size={24} /></span><div><b>Support Hours</b><p>{nl2br(s.hours)}</p></div></li> : null}
          </ul>
        </div>
        <div className="yd-ccard yd-contact-form" id="yd-contact-form">
          <div className="yd-cform-head"><span className="yd-cform-ic"><Icon name="mail" size={30} /></span><div><h2>{s.form_title || 'Send Us a Message'}</h2>{s.form_text ? <p className="yd-muted">{s.form_text}</p> : null}</div></div>
          {state === 'ok' ? <p className="yd-alert yd-alert-ok" role="status"><Icon name="checkcircle" size={20} /> {s.success || "Thanks for contacting us! We'll get back to you as soon as possible."}</p> : (
            <form className="yd-form" onSubmit={send}>
              {state && state !== '…' ? <div className="yd-alert yd-alert-err" role="alert">{state}</div> : null}
              <div className="yd-form-row">
                <label className="yd-field"><span>Your Name <i>*</i></span><span className="yd-inp"><Icon name="user" size={20} /><input type="text" required placeholder="Enter your name" autoComplete="name" value={f.name} onChange={up('name')} /></span></label>
                <label className="yd-field"><span>Email Address <i>*</i></span><span className="yd-inp"><Icon name="mail" size={20} /><input type="email" required placeholder="Enter your email" autoComplete="email" value={f.email} onChange={up('email')} /></span></label>
              </div>
              <div className="yd-form-row">
                <label className="yd-field"><span>Phone Number</span><span className="yd-inp"><Icon name="phone" size={20} /><input type="tel" placeholder="Enter your phone number" autoComplete="tel" value={f.phone} onChange={up('phone')} /></span></label>
                <label className="yd-field"><span>Subject <i>*</i></span><span className="yd-inp yd-inp-sel"><Icon name="tag" size={20} /><select required value={f.subject} onChange={up('subject')}><option value="">Select a subject</option>{subjects.map((x) => <option key={x} value={x}>{x}</option>)}</select></span></label>
              </div>
              <label className="yd-field"><span>Your Message <i>*</i></span><span className="yd-inp yd-inp-ta"><Icon name="edit" size={20} /><textarea rows={4} required placeholder="Write your message here..." value={f.message} onChange={up('message')} /></span></label>
              <button type="submit" className="yd-btn yd-btn-orange yd-btn-square" disabled={state === '…'}><Icon name="send" size={20} /> {state === '…' ? 'Sending…' : s.button || 'Send Message'}</button>
            </form>
          )}
        </div>
        <div className="yd-ccard yd-contact-why">
          <h2><Icon name="support" size={32} /> {s.why_title || 'Why Contact Us?'}</h2>
          {why.length ? <ul>{why.map((w, i) => <li key={i}><i><Icon name="check" size={14} /></i>{w}</li>)}</ul> : null}
          <div className="yd-contact-img"><img src={wide(s.side_image) || asset('yd-contact-why.png')} width="672" height="360" alt="" loading="lazy" /></div>
        </div>
      </div>
      {blocks.length ? <>
        {s.ways_title ? <h2 className="yd-h2">{s.ways_title}</h2> : null}
        <div className="yd-ways yd-ways-one">{blocks.map((b, i) => <a className="yd-way" key={i} href={b.settings.link === '/pages/returns-refunds' ? '/pages/refund-policy' : b.settings.link || '#'}><span className="yd-way-ic"><Icon name={b.settings.icon || 'box'} size={30} /></span><span><b>{b.settings.title}</b><small>{b.settings.text}</small></span><Icon name="chevron" size={20} /></a>)}</div>
      </> : null}
    </div></div>
  );
}

function Faq({ s, blocks }) {
  const { page } = useApp();
  const [open, setOpen] = useState(0);
  const items = blocks.filter((b) => b.settings.question || b.settings.title);
  return (
    <div className="yd yd-cpage yd-faqpage"><div className="yd-wrap">
      <nav className="yd-crumbs" aria-label="Breadcrumb"><a href="/"><Icon name="home" size={16} /> Home</a><span>›</span><b className="is-current">{page?.page?.title || 'FAQs'}</b></nav>
      <SecHead title={s.heading || s.title || page?.page?.title} align="center" />
      {s.text ? <Html className="yd-rte" html={s.text} /> : null}
      <div className="yd-faq-list">{items.map((b, i) => (
        <details className="yd-faq" key={i} open={open === i} onToggle={(e) => e.target.open && setOpen(i)}>
          <summary>{b.settings.question || b.settings.title}<Icon name="chevron" size={18} /></summary>
          <Html className="yd-rte" html={b.settings.answer || b.settings.text || b.settings.content} />
        </details>
      ))}</div>
      {page?.page?.body ? <Html className="yd-rte" html={page.page.body} /> : null}
      {items.length ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map((b) => ({ '@type': 'Question', name: b.settings.question || b.settings.title, acceptedAnswer: { '@type': 'Answer', text: b.settings.answer || b.settings.text || '' } })) }).replace(/</g, '\\u003c') }} /> : null}
    </div></div>
  );
}


/* ---------- shared bits for the Why / Offers pages ---------- */
const SHORT = { US: 'USA', GB: 'UK', AE: 'UAE' };
function useCountryNames() {
  const { layout } = useApp();
  const list = (layout?.countries || []).map((c) => SHORT[c.code] || c.name);
  if (list.length > 4) return `${list.slice(0, 3).join(', ')} & more`;
  return list.length > 1 ? `${list.slice(0, -1).join(', ')} & ${list.at(-1)}` : list[0] || 'your country';
}
const fillC = (t, names) => String(t || '').replace(/\[countries\]/g, names);
const lines = (t) => String(t || '').split('\n').map((x) => x.trim()).filter(Boolean);
const secStyle = (s) => ({ '--pt': `${s.pt ?? 32}px`, '--pb': `${s.pb ?? 32}px` });
function CountryFlags({ size = 44 }) {
  const { layout } = useApp();
  return <>{(layout?.countries || []).slice(0, 4).map((c) => <Flag key={c.code} code={c.code} size={size} />)}</>;
}

function World({ s, blocks }) {
  const logoSrc = siteLogo(useApp().layout.store);
  const names = useCountryNames();
  const full = s.layout === 'full';
  return (
    <section className={`yd ywd${full ? ' ywd-full' : ''}`} style={secStyle(s)}>
      <div className={full ? 'ywd-fullwrap' : 'yd-wrap'}>
        <div className="ywd-box">
          <div className="ywd-top">
            <div className="ywd-bg"><img src={wide(s.image) || asset(s.art === 'offer' ? 'yd-offer-world.jpg' : 'yd-world-bg.jpg')} alt="" width="2172" height="592" /></div>
            <div className="ywd-text">
              {s.show_logo !== false ? <><a className="ywd-logo" href="/"><img src={logoSrc} alt="" width="757" height="254" /></a><i className="ywd-swoosh" aria-hidden="true" /></> : null}
              <h2>{fillC(s.title_1, names)}<span>{fillC(s.title_2, names)}</span>{s.title_3 ? <span className="ywd-h3">{fillC(s.title_3, names)}</span> : null}</h2>
              {s.text ? <Html className="ywd-p" html={fillC(s.text, names)} /> : null}
              {s.button ? <a className="yd-btn yd-btn-orange" href={s.link || '/collections/all'}>{s.button} <Icon name="arrow" size={18} /></a> : null}
              {s.tagline ? <p className="ywd-tagline">{nl2br(s.tagline)}</p> : null}
            </div>
          </div>
          {blocks.length ? <ul className="ywd-bar">{blocks.map((b, i) => <li key={i}><Icon name={b.settings.icon} size={40} /><span>{nl2br(b.settings.title)}</span></li>)}</ul> : null}
          {s.checks || s.ribbon ? <div className="ywd-foot">
            {s.checks ? <ul className="ywd-checks">{lines(s.checks).map((c, i) => <li key={i}><Icon name="checkcircle" size={22} /><span>{fillC(c, names)}</span></li>)}</ul> : null}
            {s.ribbon ? <div className="ywd-ribbon"><span>{nl2br(fillC(s.ribbon, names))}</span><Icon name="heart" size={26} /></div> : null}
          </div> : null}
        </div>
      </div>
    </section>
  );
}

function Why({ s, blocks }) {
  const names = useCountryNames();
  const feats = blocks.filter((b) => b.type === 'feature');
  const highs = blocks.filter((b) => b.type === 'highlight');
  const trust = blocks.filter((b) => b.type === 'trust');
  return (
    <div className="yd yd-cpage yd-why">
      <div className="yd-wrap"><nav className="yd-crumbs" aria-label="Breadcrumb"><a href="/"><Icon name="home" size={16} /> Home</a><span>›</span><b className="is-current">{s.crumb || 'Why Choose Us'}</b></nav></div>
      {s.show_hero ? <section className="ywy-hero"><div className="yd-wrap ywy-hero-in">
        <div className="ywy-hero-text"><h1>{s.title_1}<span>{s.title_2}</span></h1>{s.text ? <p>{fillC(s.text, names)}</p> : null}<i className="ywy-swoosh" aria-hidden="true" /></div>
        <div className="ywy-hero-img"><img src={wide(s.hero_image) || asset('yd-why-hero.png')} alt="" width="1318" height="540" /></div>
      </div></section> : null}
      <div className="yd-wrap">
        {s.head_1 || s.head_2 ? <div className="ywy-head"><h2>{s.head_1} <span>{s.head_2}</span></h2>{s.head_text ? <p>{s.head_text}</p> : null}</div> : null}
        {feats.length ? <div className="ywy-feats">{feats.map((b, i) => { const t = b.settings; const img = pic(t.image) || (t.default_image ? asset(t.default_image) : ''); return (
          <div key={i} className={`ywy-feat${img || t.stars ? ' has-pic' : ''}`}>
            <div className="ywy-feat-top"><span className="ywy-feat-ic"><Icon name={t.icon} size={34} /></span><b>{nl2br(t.title)}</b></div>
            <p>{t.text}</p>
            {img ? <span className="ywy-feat-pic"><img src={img} alt="" loading="lazy" /></span> : null}
            {t.stars ? <span className="ywy-feat-stars" aria-label="5 stars">{[1, 2, 3, 4, 5].map((k) => <Icon key={k} name="star" size={30} />)}</span> : null}
          </div>); })}</div> : null}
        {highs.length ? <div className="ywy-highs">{highs.map((b, i) => { const t = b.settings; const img = pic(t.image) || (t.default_image ? asset(t.default_image) : ''); return (
          <div className="ywy-high" key={i}>
            <div className="ywy-high-img">{img ? <img src={img} alt="" loading="lazy" /> : null}</div>
            <div className="ywy-high-txt"><h3>{t.title}<span>{t.accent}</span></h3><ul>{lines(t.points).map((pt, k) => <li key={k}><Icon name="check" size={18} />{fillC(pt, names)}</li>)}</ul></div>
          </div>); })}</div> : null}
        <div className="ywy-stats">
          <div className="ywy-stat ywy-laurel"><img src={asset('yd-why-laurel-l.png')} alt="" width="186" height="300" loading="lazy" /><p>{s.trust_top}<b>{s.trust_number}</b>{s.trust_bottom}</p><img src={asset('yd-why-laurel-r.png')} alt="" width="168" height="300" loading="lazy" /></div>
          <div className="ywy-stat ywy-rating"><p><b>{s.rating}</b> / 5</p><span>{s.rating_label}</span><i aria-hidden="true">{[1, 2, 3, 4, 5].map((k) => <Icon key={k} name="star" size={22} />)}</i></div>
          <div className="ywy-stat ywy-where"><span className="ywy-where-ic"><Icon name="users" size={34} /></span><p>{fillC(s.where_text, names)}</p><span className="ywy-flags"><CountryFlags size={54} /></span></div>
        </div>
      </div>
      <section className="yd-wrap">
        <div className="ywy-cta">
          <img className="ywy-cta-l" src={asset('yd-why-cta-l.png')} alt="" width="600" height="364" loading="lazy" />
          <h2>{s.cta_title_1}<span>{s.cta_title_2}</span></h2>
          <div className="ywy-cta-r"><p>{fillC(s.cta_text, names)}</p><a className="yd-btn yd-btn-orange" href={s.cta_link || '/collections/all'}>{s.cta_button} <Icon name="arrow" size={20} /></a></div>
          <img className="ywy-cta-img" src={asset('yd-why-cta-r.png')} alt="" width="428" height="376" loading="lazy" />
        </div>
        {trust.length ? <ul className="ywy-trust" style={{ '--n': trust.length }}>{trust.map((b, i) => <li key={i}><Icon name={b.settings.icon} size={36} /><span><b>{b.settings.title}</b>{b.settings.text}</span></li>)}</ul> : null}
      </section>
    </div>
  );
}

function OfferShowcase({ s, blocks }) {
  const logoSrc = siteLogo(useApp().layout.store);
  const names = useCountryNames();
  return (
    <section className="yd yow" style={secStyle(s)}>
      <div className="yow-box">
        <div className="yow-top">
          <picture className="yow-bg">{s.image_mobile ? <source media="(max-width: 767px)" srcSet={pic(s.image_mobile)} /> : null}<img src={wide(s.image) || asset('yd-offer-hero.jpg')} alt="" width="1672" height="736" fetchpriority="high" /></picture>
          <div className="yow-text">
            {s.show_logo !== false ? <><a className="yow-logo" href="/"><img src={logoSrc} alt="" width="757" height="254" /></a><i className="yow-swoosh" aria-hidden="true" /></> : null}
            <h2 className="yow-h"><span className="yow-l1">{fillC(s.line_1, names)}</span><span className="yow-l2">{fillC(s.line_2, names)}</span><span className="yow-l3">{fillC(s.line_3, names)}</span></h2>
            {s.sub ? <p className="yow-sub">{nl2br(s.sub)}</p> : null}
            {s.button ? <a className="yow-btn" href={s.link || '/collections/all'}>{s.button} <Icon name="arrow" size={22} /></a> : null}
            {s.script ? <p className="yow-script">{nl2br(s.script)}</p> : null}
          </div>
        </div>
        {blocks.length ? <div className="yow-bar">
          <svg className="yow-wave" viewBox="0 0 1672 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40 C300 8 700 4 1100 26 C1350 40 1550 30 1672 6 L1672 60 L0 60Z" fill="#FF6B00" /><path d="M0 48 C300 18 700 14 1100 36 C1350 50 1550 40 1672 16 L1672 60 L0 60Z" fill="#062B5C" /></svg>
          <ul style={{ '--n': blocks.length }}>{blocks.map((b, i) => <li key={i}><Icon name={b.settings.icon} size={56} /><span>{nl2br(b.settings.title)}</span></li>)}</ul>
        </div> : null}
        {s.checks || s.ribbon ? <div className="yow-foot">
          <ul className="yow-checks">{lines(s.checks).map((c, i) => <li key={i}><Icon name="checkcircle" size={30} /><span>{fillC(c, names)}</span></li>)}</ul>
          {s.ribbon ? <div className="yow-ribbon"><span>{nl2br(fillC(s.ribbon, names))}</span><Icon name="heart" size={34} /></div> : null}
        </div> : null}
      </div>
    </section>
  );
}

function OfferHero({ s }) {
  return (
    <section className="yd yd-ohero" style={{ '--c1': s.bg_1, '--c2': s.bg_2, '--h': `${s.min_h || 480}px`, '--hm': `${s.min_h_m || 300}px` }}>
      {pic(s.bg_image) ? <picture className="yd-ohero-bg">{s.bg_image_m ? <source media="(max-width:749px)" srcSet={pic(s.bg_image_m)} /> : null}<img src={wide(s.bg_image)} alt="" /></picture> : null}
      <div className="yd-wrap yd-ohero-inner">
        <div className="yd-ohero-content">
          {s.tag ? <span className="yd-ohero-tag">{s.tag}</span> : null}
          <h1 className="yd-ohero-title">{s.title_1} {s.title_2 ? <em>{s.title_2}</em> : null}</h1>
          {s.subtitle ? <p className="yd-ohero-sub">{nl2br(s.subtitle)}</p> : null}
          {s.chip_1 || s.chip_2 || s.chip_3 ? <ul className="yd-ohero-chips">
            {s.chip_1 ? <li><Icon name="tag" size={20} />{s.chip_1}</li> : null}{s.chip_2 ? <li><Icon name="percent" size={20} />{s.chip_2}</li> : null}{s.chip_3 ? <li><Icon name="clock" size={20} />{s.chip_3}</li> : null}
          </ul> : null}
          {s.btn_label ? <a className="yd-btn yd-btn-orange yd-ohero-btn" href={s.btn_link || '#yd-deals'}>{s.btn_label} <Icon name="arrow" size={20} /></a> : null}
        </div>
        <div className="yd-ohero-media">
          {pic(s.product_image) ? <img className="yd-ohero-img" src={wide(s.product_image)} alt="" /> : !pic(s.bg_image) ? <img className="yd-ohero-img" src={asset('yd-off-hero.png')} alt="" /> : null}
          {s.show_badge !== false && s.badge_big ? <div className="yd-ohero-badge"><small>{s.badge_top}</small><b>{s.badge_big}</b><small>{s.badge_bottom}</small></div> : null}
        </div>
      </div>
    </section>
  );
}

function OfferCoupons({ s, blocks }) {
  const [copied, setCopied] = useState('');
  const copy = async (code) => {
    try { await navigator.clipboard.writeText(code); } catch { const t = document.createElement('textarea'); t.value = code; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch {} t.remove(); }
    setCopied(code); setTimeout(() => setCopied(''), 1500);
  };
  return (
    <section className="yd yd-sec yd-coupons-sec" style={secStyle(s)}>
      <div className="yd-wrap"><div className="yd-coupons">
        <div className="yd-coupons-intro"><span className="yd-coupons-ico"><Icon name="percent" size={46} /></span><div><h2>{s.heading}</h2>{s.text ? <p>{nl2br(s.text)}</p> : null}</div></div>
        <div className="yd-coupons-list">{blocks.map((b, i) => { const t = b.settings; return (
          <div className="yd-coupon" key={i}>
            <strong className="yd-coupon-title">{t.title}</strong>{t.subtitle ? <span className="yd-coupon-sub">{t.subtitle}</span> : null}
            {t.code ? <>
              <div className="yd-coupon-code"><span>{s.code_label || 'Code:'}</span><b>{t.code}</b><button type="button" className={`yd-coupon-copy${copied === t.code ? ' is-copied' : ''}`} onClick={() => copy(t.code)} aria-label={`Copy code ${t.code}`}><Icon name={copied === t.code ? 'check' : 'copy'} size={18} /></button></div>
              {s.show_apply !== false ? <a className="yd-coupon-apply" href={`/discount/${encodeURIComponent(t.code)}?redirect=/cart`}>{s.apply_label || 'Apply now'}</a> : null}
            </> : null}
          </div>); })}</div>
      </div></div>
      {copied ? <div className="yd-toast is-on" role="status">{String(s.copied_text || 'Code [code] copied!').replace('[code]', copied)}</div> : null}
    </section>
  );
}

function OfferDeals({ s, data }) {
  const { layout } = useApp();
  const list = data?.products || [];
  const [left, setLeft] = useState(null);
  useEffect(() => {
    if (s.timer_mode === 'off') return undefined;
    const end = () => { if (s.timer_mode === 'date' && s.end_date) return new Date(String(s.end_date).replace(' ', 'T')).getTime(); const d = new Date(); d.setHours(24, 0, 0, 0); return d.getTime(); };
    const tick = () => setLeft(Math.max(0, end() - Date.now()));
    tick(); const t = setInterval(tick, 1000); return () => clearInterval(t);
  }, [s.timer_mode, s.end_date]);
  if (!list.length) return null;
  const pad = (n) => String(Math.floor(n)).padStart(2, '0');
  return (
    <section className="yd yd-sec yd-deals" id={s.anchor || 'yd-deals'} style={{ ...secStyle(s), '--cols': s.cols || 6, '--cols-t': s.cols_t || 3, '--cols-m': s.cols_m || 2 }}>
      <div className="yd-wrap">
        <div className="yd-deals-head">
          <h2 className="yd-deals-title"><Icon name="bolt" size={40} /><span>{s.heading}</span></h2>
          {s.timer_mode !== 'off' && left !== null ? <div className="yd-timer">
            <span className="yd-timer-label"><Icon name="clock" size={24} />{s.timer_label}</span>
            {left > 0 ? <><span className="yd-timer-box"><b>{pad(left / 3600000)}</b><small>{s.lbl_h}</small></span><i>:</i><span className="yd-timer-box"><b>{pad((left / 60000) % 60)}</b><small>{s.lbl_m}</small></span><i>:</i><span className="yd-timer-box"><b>{pad((left / 1000) % 60)}</b><small>{s.lbl_s}</small></span></> : <span className="yd-timer-ended">{s.ended_text}</span>}
          </div> : null}
          {s.view_all_label ? <a className="yd-viewall" href={s.view_all_link || data?.url || '/collections/all'}>{s.view_all_label} <Icon name="arrow" size={20} /></a> : null}
        </div>
        <div className="yd-deals-grid yd-grid">{list.map((p) => <ProductCard key={p.id || p.handle} p={p} layout={layout} />)}</div>
      </div>
    </section>
  );
}

function OfferCats({ s, blocks, data }) {
  return (
    <section className="yd yd-sec yd-ocats" style={secStyle(s)}>
      <div className="yd-wrap">
        <SecHead title={s.heading || 'Shop by Offer Category'} align="left" link={s.link} label={s.link_label} />
        <div className="yd-ocats-grid">{blocks.map((b, i) => { const t = b.settings; const d = data?.items?.[i] || {}; const img = pic(t.image) || pic(d.image) || (t.default_image ? asset(t.default_image) : ''); return (
          <a className="yd-ocat" key={i} href={t.link || d.url || '#'} style={{ '--tile': t.bg }}>
            <span className="yd-ocat-img">{img ? <img src={img} alt={t.title} loading="lazy" /> : null}</span>
            <b>{t.title}</b>{t.offer ? <em>{t.offer}</em> : null}
          </a>); })}</div>
      </div>
    </section>
  );
}

function OfferPromos({ s, blocks }) {
  return (
    <section className="yd yd-sec yd-opromos" style={secStyle(s)}>
      <div className="yd-wrap yd-opromos-grid">{blocks.map((b, i) => { const t = b.settings; const img = pic(t.image) || (t.default_image ? asset(t.default_image) : ''); return (
        <a className={`yd-opromo yd-opromo-${t.tone || 'green'}`} key={i} href={t.link || '#'}>
          <div className="yd-opromo-txt"><h3>{nl2br(t.title)}</h3>{t.text ? <p>{t.text}</p> : null}{t.button ? <span className="yd-btn yd-btn-orange">{t.button} <Icon name="arrow" size={16} /></span> : null}</div>
          {t.badge_big ? <span className="yd-opromo-badge"><small>{t.badge_top}</small><b>{t.badge_big}</b><small>{t.badge_bottom}</small></span> : null}
          <span className="yd-opromo-img">{img ? <img src={img} alt="" loading="lazy" /> : null}</span>
        </a>); })}</div>
    </section>
  );
}

function OfferNews({ s }) {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState(null);
  const send = async (e) => { e.preventDefault(); const r = await api('/newsletter', { email, tags: s.tags }); setMsg(r.error ? { err: r.error } : { ok: true }); };
  return (
    <section className="yd yd-sec" style={secStyle(s)}>
      <div className="yd-wrap"><div className="yd-onews" style={{ '--g1': s.bg_1, '--g2': s.bg_2 }}>
        {pic(s.bg_image) ? <img className="yd-onews-bg" src={wide(s.bg_image)} alt="" loading="lazy" /> : <><img className="yd-onews-left" src={wide(s.left_image) || asset('yd-festive-left.jpg')} alt="" loading="lazy" /><img className="yd-onews-right" src={wide(s.right_image) || '/t/yd-festive-right.jpg'} alt="" loading="lazy" /></>}
        <div className="yd-onews-content">
          <h2>{s.title}</h2>{s.text ? <p>{s.text}</p> : null}{s.ribbon ? <span className="yd-onews-ribbon">{s.ribbon}</span> : null}
          {msg?.ok ? <p className="yd-onews-msg is-ok" role="status"><Icon name="checkcircle" size={20} /> {s.success_text}</p> : <form className="yd-onews-form" onSubmit={send}>
            <div className="yd-onews-field"><input type="email" required autoComplete="email" aria-label="Email" placeholder={s.placeholder} value={email} onChange={(e) => setEmail(e.target.value)} /><button type="submit" className="yd-btn yd-btn-orange">{s.button_label} <Icon name="arrow" size={20} /></button></div>
            {msg?.err ? <p className="yd-onews-msg is-err" role="alert">{msg.err}</p> : null}
            {s.note ? <small className="yd-onews-note">{s.note}</small> : null}
          </form>}
        </div>
      </div></div>
    </section>
  );
}

function SecFaq({ s, blocks }) {
  const [open, setOpen] = useState(0);
  const items = blocks.map((b) => ({ q: b.settings.q || b.settings.question || b.settings.title, a: b.settings.a || b.settings.answer || b.settings.text })).filter((x) => x.q);
  if (!items.length) return null;
  return (
    <section className="yd yd-sec yd-faqpage" style={secStyle(s)}>
      <div className="yd-wrap">
        <SecHead title={s.heading || 'Frequently Asked Questions'} align="center" />
        <div className="yd-faq-list">{items.map((x, i) => (
          <details className="yd-faq" key={i} open={open === i} onToggle={(e) => e.target.open && setOpen(i)}><summary>{x.q}<Icon name="chevron" size={18} /></summary><Html className="yd-rte" html={x.a} /></details>
        ))}</div>
      </div>
    </section>
  );
}

const MAP = {
  'yd-announcement': Announcement, 'yd-header': Header, 'yd-hero-banners': HeroBanners, 'yd-features': Features, 'yd-categories': Categories,
  'yd-promo-banners': Promos, 'yd-products': Products, 'yd-collections': Collections, 'yd-brands': Brands, 'yd-testimonials': Testimonials,
  'yd-story': Story, 'yd-offer-banner': OfferBanner, 'yd-top-deals': TopDeals, 'yd-india-strip': IndiaStrip, 'yd-footer': Footer,
  'yd-bottom-nav': BottomNav, 'yd-cta-banner': CtaBanner, 'yd-brands-hero': BrandsHero, 'yd-about': About, 'yd-track': Track,
  'yd-contact': Contact, 'yd-policy': Faq, 'yd-faq': SecFaq,
  'yd-world': World, 'yd-why': Why, 'yd-offer-showcase': OfferShowcase, 'yd-offer-hero': OfferHero, 'yd-offer-coupons': OfferCoupons,
  'yd-offer-deals': OfferDeals, 'yd-offer-cats': OfferCats, 'yd-offer-promos': OfferPromos, 'yd-offer-newsletter': OfferNews,
};
export const SECTION_TYPES = Object.keys(MAP);

export function Section({ sec }) {
  const C = MAP[sec.type];
  if (!C) return null;
  return <C s={sec.settings || {}} blocks={sec.blocks || []} data={sec.data} id={sec.id} />;
}
export const Sections = ({ list }) => <>{(list || []).map((sec, i) => <Section key={sec.id || i} sec={sec} />)}</>;
