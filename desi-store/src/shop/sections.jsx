// Every section of the Desi Store theme as a React component. Settings + blocks come from Admin → Theme.
import React, { useEffect, useRef, useState } from 'react';
import { Icon, StripIcon, Flag, Mark, Html, nl2br, Img, SecHead, Slider, ProductCard, asset, pic, useApp, useMoney, api } from './ui.jsx';

const pad = (s) => ({ '--pt': `${s.pt ?? 36}px`, '--pb': `${s.pb ?? 36}px` });

// ---------- top bar ----------
function Announcement({ s, blocks }) {
  const { layout } = useApp();
  return (
    <div className="yd yd-ann" style={{ background: s.bg, color: s.color }}>
      <div className="yd-wrap yd-ann-row">
        {blocks.map((b, i) => (
          <div className="yd-ann-item" key={i}>
            {b.settings.icon === 'flag' ? <Flag code={layout.ctx.country} size={18} /> : b.settings.icon !== 'none' ? <Icon name={b.settings.icon} size={18} /> : null}
            {b.settings.link ? <a href={b.settings.link}>{b.settings.text}</a> : <span>{b.settings.text}</span>}
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------- header (logo, deliver-to, search with suggestions, account, cart, mega menu) ----------
function Header({ s }) {
  const { layout, cart, ui, wishlist } = useApp();
  const st = layout.store;
  const [deliver, setDeliver] = useState(false);
  const [allcat, setAllcat] = useState(false);
  const menu = layout.menu || [];
  const logo = pic(s.logo) || pic(st.logo);
  const cn = layout.ctx.country === 'US' && s.deliver_short !== false ? 'USA' : layout.ctx.countryName;
  useEffect(() => {
    const close = (e) => { if (!e.target.closest('[data-yd-deliver]')) setDeliver(false); if (!e.target.closest('.yd-allcat')) setAllcat(false); };
    document.addEventListener('click', close);
    return () => document.removeEventListener('click', close);
  }, []);
  const setCountry = async (code) => { await api('/country', { code }); location.reload(); };
  return (
    <header className="yd yd-header">
      <div className="yd-wrap yd-header-main">
        <button className="yd-burger" type="button" aria-label="Menu" onClick={() => ui.setMobile(true)}><Icon name="menu" size={28} /></button>
        <a href="/" className="yd-logo" aria-label={st.name} style={{ '--yd-logo-w': `${s.logo_width || 230}px` }}>
          {logo ? <img src={logo} alt={st.name} width={s.logo_width || 230} style={{ width: s.logo_width || 230, height: 'auto' }} /> : <img src={asset('yd-logo.png')} alt={st.name} width={s.logo_width || 230} style={{ width: s.logo_width || 230 }} />}
        </a>
        {s.show_deliver !== false && (
          <div className={`yd-deliver${deliver ? ' is-open' : ''}`} data-yd-deliver>
            <button type="button" className="yd-deliver-btn" aria-expanded={deliver} aria-haspopup="true" disabled={layout.countries.length < 2} onClick={() => setDeliver(!deliver)}>
              <span className="yd-deliver-cur"><Flag code={layout.ctx.country} size={26} /></span>
              <span><small>{s.deliver_label || 'Deliver to'}</small><b>{cn}</b></span>
              {layout.countries.length > 1 && <Icon name="chevron" size={14} />}
            </button>
            {layout.countries.length > 1 && (
              <div className="yd-deliver-drop">
                <p>{s.deliver_title || 'Choose your country'}</p>
                {layout.countries.map((c) => (
                  <button type="button" key={c.code} className={c.code === layout.ctx.country ? 'is-on' : ''} onClick={() => setCountry(c.code)}>
                    <span className="yd-deliver-flag"><Flag code={c.code} size={22} /></span>{c.name} <small>({c.currency})</small>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        <SearchBox s={s} />
        <div className="yd-actions">
          <div className="yd-acc">
            <a className="yd-action" href={layout.customer ? '/account' : '/account/login'}>
              <Icon name="user" size={30} />
              <span>{layout.customer ? <><b className="yd-acc-name">{layout.customer.name.slice(0, 14)}</b><br />My Account</> : <>Sign In<br />Account</>}</span>
            </a>
            <div className="yd-acc-drop">
              {layout.customer ? (
                <><p className="yd-acc-hi">Hello, <b>{layout.customer.name}</b></p><a href="/account">My Account</a><a href="/account#orders">My Orders</a><a href="/pages/wishlist">My Wishlist</a><a href="#" className="yd-acc-out" onClick={async (e) => { e.preventDefault(); await api('/account/logout', {}); location.href = '/'; }}>Logout</a></>
              ) : (
                <><p className="yd-acc-hi">Welcome to <b>{st.name}</b></p><a className="yd-btn yd-acc-btn" href="/account/login">Sign In</a><p className="yd-acc-new">New customer? <a href="/account/register">Create account</a></p><hr /><a href="/pages/track-order">Track Your Order</a><a href="/pages/wishlist">My Wishlist</a></>
              )}
            </div>
          </div>
          {s.show_wishlist !== false && <a className="yd-action yd-wishlink" href="/pages/wishlist"><Icon name="heart" size={28} />{wishlist.count > 0 && <i className="yd-wish-count">{wishlist.count}</i>}<span>Wishlist</span></a>}
          <a className="yd-action yd-cart" href="/cart" aria-label="Cart" onClick={(e) => { e.preventDefault(); cart.open(); }}>
            <span className="yd-cart-ic"><Icon name="cart" size={30} /><span className="yd-cart-count">{cart.count}</span></span>
            {s.cart_label ? <span className="yd-cart-label">{s.cart_label.split(' ')[0]}{s.cart_label.includes(' ') && <><br />{s.cart_label.split(' ').slice(1).join(' ')}</>}</span> : null}
          </a>
        </div>
      </div>
      <nav className={`yd-nav yd-nav-${s.nav_style || 'navy'}`}>
        <div className="yd-wrap yd-nav-row">
          <div className={`yd-allcat${allcat ? ' is-open' : ''}`}>
            <button type="button" className="yd-allcat-btn" onClick={() => (window.innerWidth <= 1180 ? ui.setMobile(true) : setAllcat(!allcat))}><Icon name="menu" size={20} /> <span>{s.all_label || 'All Categories'}</span> <Icon name="chevron" size={14} /></button>
            <ul className="yd-drop yd-drop-cats">
              {menu.map((l, i) => (
                <li key={i} className={l.items?.length ? 'has-sub' : ''}><a href={l.url}>{l.title}{l.items?.length ? <Icon name="chevron" size={14} /> : null}</a>
                  {l.items?.length ? (
                    <ul className="yd-sub">
                      {l.items.map((c, j) => (
                        <li key={j} className={c.items?.length ? 'has-sub' : ''}><a href={c.url}>{c.title}{c.items?.length ? <Icon name="chevron" size={14} /> : null}</a>
                          {c.items?.length ? <ul className="yd-sub">{c.items.map((g, k) => <li key={k}><a href={g.url}>{g.title}</a></li>)}</ul> : null}
                        </li>
                      ))}
                      <li className="yd-sub-all"><a href={l.url}>View all {l.title} →</a></li>
                    </ul>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
          <MenuRow menu={menu} />
          {s.offers_label ? <a className="yd-offers" href={s.offers_link || '#'}><Icon name="tag" size={22} /> {s.offers_label}</a> : null}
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
      for (let i = items.length - 1; i > 0; i--) { if (items[i - 1].getBoundingClientRect().right + 90 > edge || items[i].getBoundingClientRect().right > edge) { items[i].classList.add('is-overflow'); n++; } else break; }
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
    <ul className="yd-menu" ref={ref}>
      {menu.map((l, i) => {
        const mega = (l.items || []).some((c) => c.items?.length);
        return (
          <li key={i} className={mega ? 'has-mega' : ''}>
            <a href={l.url}>{l.title}{l.items?.length ? <Icon name="chevron" size={14} /> : null}</a>
            {mega ? (
              <div className="yd-mega">
                <div className="yd-mega-top"><b>{l.title}</b><a href={l.url}>View all →</a></div>
                <div className="yd-mega-cols">{l.items.map((c, j) => <div className="yd-mega-col" key={j}><a className="yd-mega-head" href={c.url}>{c.title}</a>{c.items?.length ? <ul>{c.items.map((g, k) => <li key={k}><a href={g.url}>{g.title}</a></li>)}</ul> : null}</div>)}</div>
              </div>
            ) : l.items?.length ? <ul className="yd-drop">{l.items.map((c, j) => <li key={j}><a href={c.url}>{c.title}</a></li>)}</ul> : null}
          </li>
        );
      })}
      <li className={`yd-menu-more${moreOpen ? ' is-open' : ''}`} data-more="1" hidden={!hide}>
        <a href="#" aria-haspopup="true" onClick={(e) => { e.preventDefault(); setMoreOpen(!moreOpen); }}>More<Icon name="chevron" size={14} /></a>
        <ul className="yd-drop">{over.map((l, i) => <li key={i}><a href={l.url}>{l.title}</a></li>)}</ul>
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
  const submit = (e) => { e.preventDefault(); setOpen(false); if (q.trim()) navigate(`/search?q=${encodeURIComponent(q.trim())}`); };
  const pops = String(s.popular_searches || '').split(',').map((x) => x.trim()).filter(Boolean);
  return (
    <div className="yd-search-wrap" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setTimeout(() => setOpen(false), 150); }}>
      <form action="/search" method="get" role="search" className="yd-search" autoComplete="off" onSubmit={submit}>
        <input type="search" name="q" value={q} onChange={(e) => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} placeholder={s.search_placeholder || 'Search for products, brands and more…'} aria-label="Search" />
        <button type="submit" aria-label="Search"><Icon name="search" size={26} /></button>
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
          <a href="/" className="yd-mobile-logo" aria-label={st.name}><img src={pic(st.logo) || asset('yd-logo.png')} alt={st.name} /></a>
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
                        {s.show_logo ? <><a className="yhb-logo" href="/" tabIndex={-1}><img src={pic(s.logo) || asset('yd-logo.png')} alt="" width="757" height="254" loading="eager" /></a>{s.tagline ? <span className="yhb-tag">{s.tagline}</span> : null}</> : null}
                        <H className="yhb-h">{t.title_1}<span>{t.title_2}</span></H>
                        <Html className="yhb-p" html={t.text} />
                        {t.button_label ? <a className="yhb-btn" href={link} tabIndex={k === i ? 0 : -1}>{t.button_label} <Icon name="arrow" size={18} /></a> : null}
                      </div>
                      <a className="yhb-visual" href={link} tabIndex={-1} aria-hidden="true">
                        <picture>{pic(t.image_mobile) ? <source media="(max-width: 767px)" srcSet={pic(t.image_mobile)} /> : null}
                          <img src={pic(t.image) || asset(`yd-hb${art}-visual.jpg`)} alt="" width="1300" height="592" loading={k === 0 ? 'eager' : 'lazy'} fetchpriority={k === 0 ? 'high' : undefined} /></picture>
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
          {blocks.map((b, i) => <div className="yd-feature" key={i}><span className="yd-feature-icon">{pic(b.settings.image) ? <img src={pic(b.settings.image)} width="48" alt="" /> : <Icon name={b.settings.icon} size={46} />}</span><div><strong>{b.settings.title}</strong><span>{b.settings.text}</span></div></div>)}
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
            const title = b.settings.title || '';
            const d = data?.items?.[i] || {};
            const demo = DEMO(title, 'cat') || (i < 8 ? `yd-cat-${i + 1}.png` : '');
            const src = pic(b.settings.image) || pic(d.image) || (demo ? asset(demo) : '');
            return <a className="yd-cat" href={d.url || '#'} key={i}><div className="yd-cat-img">{src ? <img src={src} alt={title} loading="lazy" /> : null}</div><h3>{nl2br(title)}</h3></a>;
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
              {src ? <img className="yd-promo-img" src={src} alt="" loading="lazy" /> : null}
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
    <section className={`yd yd-sec yd-products-home ys-prow ys-prow-${s.card_layout}`} style={pad(s)}>
      <div className="yd-wrap">
        <SecHead title={s.heading} align="left" link={va} label={s.view_all_label} titleLink={s.title_link ? va : ''} />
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
            const t = b.settings, d = data?.items?.[i] || {};
            const demo = DEMO(t.title || '', 'col') || (i < 4 ? `yd-col-${i + 1}.png` : '');
            const src = pic(t.image) || pic(d.image) || (demo ? asset(demo) : '');
            return (
              <a className={`yd-col ys-trend-tile is-${t.tone || 'dark'}`} href={d.url || '#'} style={{ '--tile-bg': t.bg || '#fdf0e4' }} key={i}>
                <div className="ys-trend-text"><h3>{nl2br(t.title)}</h3>{t.text ? <p>{t.text}</p> : null}
                  {t.badge ? <span className="ys-btn ys-btn-red ys-btn-sm">{t.badge}</span> : t.button_label ? <span className="ys-btn ys-btn-orange ys-btn-sm">{t.button_label} <Icon name="arrow" size={15} /></span> : null}</div>
                <div className="ys-trend-img">{src ? <img src={src} alt={t.title} loading="lazy" /> : null}</div>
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
                <span className="ys-review-av">{pic(r.avatar) ? <img src={pic(r.avatar)} alt={r.name} loading="lazy" /> : init}</span>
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
          const inner = <><span className="yd-story-img">{pic(b.settings.image) ? <img src={pic(b.settings.image)} alt={b.settings.label} loading="lazy" /> : s.use_demo !== false ? <img src={asset(demo[i % 5])} alt="" loading="lazy" /> : null}</span><b>{b.settings.label}</b></>;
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
        {pic(s.bg_image) ? <img className="yd-offer-bg" src={pic(s.bg_image)} alt="" loading="lazy" /> : <><img className="yd-offer-left" src={pic(s.left_image) || asset('yd-festive-left.jpg')} alt="" loading="lazy" /><img className="yd-offer-right" src={pic(s.right_image) || asset('yd-festive-right.jpg')} alt="" loading="lazy" /></>}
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
  const mode = s.banner_mode || 'image1';
  const src = mode === 'image1' ? asset('yd-strip-banner.png') : mode === 'image2' ? asset('yd-strip-banner-2.png') : mode === 'custom' ? pic(s.banner) : '';
  return (
    <>
      {src ? <div className={`yd ys-strip-pic${s.banner_mobile_too ? ' is-all' : ''}`}><img src={src} alt={`${s.heading_before || ''} ${s.heading_accent || ''} ${s.heading_after || ''}`} width="2172" height={mode === 'image2' ? 240 : 220} loading="lazy" /></div> : null}
      <section className={`yd ys-strip${src && !s.banner_mobile_too ? ' has-pic' : src ? ' is-hidden' : ''}${s.layout === 'center' ? ' is-center' : ''}`} style={{ '--strip-bg': s.bg, '--strip-bg-2': s.bg2 }}>
        <svg className="ys-strip-dunes" viewBox="0 0 1440 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 62C180 40 330 70 520 58S900 30 1080 52 1340 72 1440 56V100H0z" fill="#fde3c0" /><path d="M0 80C220 64 420 88 640 78S1020 60 1220 74 1400 86 1440 80V100H0z" fill="#fbd2a0" opacity=".8" /></svg>
        <span className="ys-strip-mon is-left" aria-hidden="true" /><span className="ys-strip-mon is-right" aria-hidden="true" />
        <div className="yd-wrap ys-strip-row">
          <div className="ys-strip-head">
            <h2 className="ys-strip-title">{s.heading_before} <span>{s.heading_accent}</span> {s.heading_after}</h2>
            <svg className="ys-strip-swoosh" viewBox="0 0 300 14" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="ysSw" x1="0" x2="1"><stop offset="0" stopColor="#f4582f" stopOpacity="0" /><stop offset=".45" stopColor="#d9461f" /><stop offset="1" stopColor="#f4582f" stopOpacity="0" /></linearGradient></defs><path d="M2 9C90 3 210 3 298 8C210 6 90 6 2 9z" fill="url(#ysSw)" /></svg>
          </div>
          {blocks.length && s.layout !== 'center' ? <ul className="ys-strip-items">{blocks.map((b, i) => {
            const inner = <><span className="ys-strip-ic">{pic(b.settings.image) ? <img src={pic(b.settings.image)} alt="" loading="lazy" /> : <StripIcon name={b.settings.icon} />}</span><span className="ys-strip-label">{nl2br(b.settings.label)}</span></>;
            return <li key={i}>{b.settings.link ? <a href={b.settings.link}>{inner}</a> : inner}</li>;
          })}</ul> : null}
        </div>
      </section>
    </>
  );
}

function CtaBanner({ s, blocks }) {
  return (
    <section className="yd yd-sec" style={pad(s)}><div className="yd-wrap"><div className="yd-cta" style={{ background: s.bg }}>
      <div className="yd-cta-img"><img src={pic(s.image) || asset('yd-promo-1.jpg')} alt="" loading="lazy" /></div>
      <div className="yd-cta-text"><h3>{s.heading}{s.highlight ? <em>{s.highlight}</em> : null}</h3>{s.text ? <p>{s.text}</p> : null}</div>
      <div className="yd-cta-icons">{blocks.map((b, i) => <div key={i}><Icon name={b.settings.icon} size={32} /><span>{nl2br(b.settings.text)}</span></div>)}</div>
    </div></div></section>
  );
}

// ---------- footer ----------
function Footer({ s, blocks }) {
  const { layout } = useApp();
  const [open, setOpen] = useState({});
  const [news, setNews] = useState({ email: '', done: false, err: '' });
  const wa = String(s.whatsapp || layout.store.whatsapp || '').replace(/[^\d]/g, '');
  const yr = new Date().getFullYear();
  const lines = (txt) => String(txt || '').split('\n').map((l) => l.split('|').map((x) => x.trim())).filter((x) => x[0]);
  const sub = async (e) => { e.preventDefault(); const r = await api('/newsletter', { email: news.email }); setNews(r.error ? { ...news, err: r.error } : { email: '', done: true, err: '' }); };
  return (
    <>
      {s.show_news !== false ? (
        <div className="yd yd-news">
          <span className="yd-news-mandala is-left" aria-hidden="true" /><span className="yd-news-mandala is-right" aria-hidden="true" />
          <div className="yd-wrap yd-news-row">
            <div className="yd-news-text"><span className="yd-news-ic"><Icon name="mail" size={34} /></span><div><h2>{s.news_heading}</h2>{s.news_text ? <p>{s.news_text}</p> : null}</div></div>
            <form className="yd-news-form" onSubmit={sub}>
              {news.done ? <p className="yd-news-ok"><Icon name="checkcircle" size={18} /> {s.news_success || 'Thanks for subscribing!'}</p> : <>
                <label className="visually-hidden" htmlFor="YdNewsEmail">Email</label>
                <input id="YdNewsEmail" type="email" required autoComplete="email" placeholder={s.news_placeholder} value={news.email} onChange={(e) => setNews({ ...news, email: e.target.value })} />
                <button type="submit">{s.news_button} <Icon name="arrow" size={18} /></button>{news.err ? <p className="yd-news-err">{news.err}</p> : null}</>}
            </form>
          </div>
        </div>
      ) : null}
      <footer className={`yd yd-footer${s.dark ? ' is-dark' : ''}`} style={{ '--yd-foot-bg': s.bg, '--yd-foot-text': s.text_color, '--yd-foot-head': s.heading_color, '--yd-bar-bg': s.bar_bg, '--yd-bar-text': s.bar_text }}>
        <div className="yd-wrap yd-footer-grid">
          <div className="yd-footer-brand">
            <a href="/" className="yd-footer-logo"><img src={pic(s.logo) || pic(layout.store.logoWhite) || asset(s.dark ? 'yd-logo-white.png' : 'yd-logo.png')} alt={layout.store.name} width={s.logo_width || 200} style={{ width: s.logo_width || 200, height: 'auto' }} /></a>
            {s.tagline ? <span className="yd-footer-tag">{s.tagline}</span> : null}
            <p className="yd-footer-about">{s.about}</p>
            <div className="yd-social">
              {s.facebook ? <a href={s.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook"><Icon name="facebook" size={34} /></a> : null}
              {s.instagram ? <a href={s.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram"><Icon name="instagram" size={34} /></a> : null}
              {s.youtube ? <a href={s.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube"><Icon name="youtube" size={34} /></a> : null}
              {s.pinterest ? <a href={s.pinterest} target="_blank" rel="noopener noreferrer" aria-label="Pinterest"><Icon name="pinterest" size={34} /></a> : null}
              {wa ? <a className="yd-social-wa" href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"><svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="17" fill="#25d366" /><path fill="#fff" d="M17 8.2a8.7 8.7 0 0 0-7.5 13.2L8.3 25.8l4.5-1.2A8.7 8.7 0 1 0 17 8.2Zm0 15.9a7.2 7.2 0 0 1-3.7-1l-.3-.2-2.6.7.7-2.6-.2-.3A7.2 7.2 0 1 1 17 24.1Zm4-5.4c-.2-.1-1.3-.6-1.5-.7-.2-.1-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1a5.9 5.9 0 0 1-2.9-2.6c-.2-.4.2-.4.6-1.2.1-.1 0-.3 0-.4l-.7-1.6c-.2-.4-.4-.4-.5-.4h-.5a.9.9 0 0 0-.6.3 2.6 2.6 0 0 0-.8 1.9 4.5 4.5 0 0 0 1 2.4 10.3 10.3 0 0 0 4 3.5c1.5.6 2 .7 2.8.6a2.3 2.3 0 0 0 1.5-1.1 1.9 1.9 0 0 0 .1-1.1c0-.1-.2-.2-.4-.3Z" /></svg></a> : null}
            </div>
          </div>
          <div className="yd-footer-cols">
            {blocks.map((b, i) => (
              <div className={`yd-fcol${open[i] ? ' is-open' : ''}`} key={i}>
                <button type="button" className="yd-fcol-head" aria-expanded={!!open[i]} onClick={() => window.innerWidth <= 767 && setOpen({ ...open, [i]: !open[i] })}><span>{b.settings.heading}</span><i aria-hidden="true" /></button>
                <ul className="yd-fcol-list">{(b.settings.links?.length ? b.settings.links.map((x) => [x.title, x.url]) : lines(b.settings.fallback)).map(([t, u], j) => <li key={j}><a href={u || `/search?q=${encodeURIComponent(t)}`}>{t}</a></li>)}</ul>
              </div>
            ))}
          </div>
        </div>
        <div className="yd-bottom"><div className="yd-wrap yd-bottom-row"><span>{String(s.copyright || `© [year] ${layout.store.name}. All rights reserved.`).replace('[year]', yr)}</span>
          {s.show_payment !== false ? <div className="yd-pay yd-pay-desk"><span>{s.accept_label || 'We Accept'}</span><PayIcons list={s.payment_list} /></div> : null}
        </div></div>
      </footer>
    </>
  );
}
function PayIcons({ list }) {
  const names = String(list || 'visa,master,american_express,paypal,apple_pay,google_pay').split(',').map((x) => x.trim()).filter(Boolean);
  const label = { visa: 'VISA', master: 'Mastercard', american_express: 'AMEX', paypal: 'PayPal', apple_pay: ' Pay', google_pay: 'G Pay', klarna: 'Klarna', discover: 'Discover' };
  return <>{names.map((n) => <span key={n} className="yd-paytxt">{label[n] || n}</span>)}</>;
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
        <img className="ys-bhero-img" src={pic(s.image) || asset('yd-brands-hero.jpg')} alt="" width="1120" height="368" loading="eager" />
        <div className="ys-bhero-text">
          {s.eyebrow ? <p className="ys-eyebrow"><Mark size={18} />{s.eyebrow}</p> : null}
          <h1>{nl2br(s.heading)}</h1>{s.text ? <p className="ys-bhero-desc">{s.text}</p> : null}
          {s.button_label ? <a className="ys-btn ys-btn-orange" href={s.button_link || '#all-brands'}>{s.button_label} <Icon name="arrow" size={18} /></a> : null}
        </div>
      </div>
      {s.story_heading ? (
        <div className="ys-bstory">
          <div className="ys-bstory-img"><img src={pic(s.story_image) || asset('yd-brand-story.jpg')} alt="" width="642" height="284" loading="lazy" /></div>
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
        <div className="yd-ahero-img"><img src={pic(s.hero_image) || asset('yd-about-hero.jpg')} alt="" width="542" height="270" /></div>
      </div>
      <div className="yd-astory"><div className="yd-astory-img"><img src={pic(s.story_image) || asset('yd-about-story.jpg')} width="419" height="262" alt="" loading="lazy" /></div>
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

function Contact({ s }) {
  const { layout } = useApp();
  const [f, setF] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [state, setState] = useState('');
  const send = async (e) => { e.preventDefault(); setState('…'); const r = await api('/contact', f); setState(r.error ? r.error : 'ok'); };
  const wa = String(s.whatsapp || layout.store.whatsapp || '').replace(/\D/g, '');
  return (
    <div className="yd yd-cpage yd-contactpage"><div className="yd-wrap">
      <nav className="yd-crumbs" aria-label="Breadcrumb"><a href="/"><Icon name="home" size={16} /> Home</a><span>›</span><b className="is-current">Contact Us</b></nav>
      <div className="yd-contact-grid">
        <div className="yd-ccard">
          <h1>{s.title || 'Contact Us'}</h1>{s.text ? <p>{s.text}</p> : null}
          {state === 'ok' ? <p className="yd-form-ok"><Icon name="checkcircle" size={18} /> Thanks! We will reply soon.</p> : (
            <form className="yd-contact-form" onSubmit={send}>
              <div className="yd-row2"><label>Name<input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label><label>Email *<input type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label></div>
              <div className="yd-row2"><label>Phone<input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></label><label>Subject<input value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} /></label></div>
              <label>Message *<textarea rows="5" required value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} /></label>
              {state && state !== '…' ? <p className="yd-form-err">{state}</p> : null}
              <button className="yd-btn yd-btn-orange" type="submit" disabled={state === '…'}>Send Message <Icon name="arrow" size={18} /></button>
            </form>
          )}
        </div>
        <aside className="yd-contact-side">
          {s.email ? <div className="yd-ccard yd-mini"><h3><Icon name="mail" size={22} /> Email</h3><a href={`mailto:${s.email}`}>{s.email}</a></div> : null}
          {s.phone ? <div className="yd-ccard yd-mini"><h3><Icon name="phone" size={22} /> Phone</h3><a href={`tel:${s.phone}`}>{s.phone}</a></div> : null}
          {wa ? <div className="yd-ccard yd-mini"><h3><Icon name="chat" size={22} /> WhatsApp</h3><a className="yd-btn yd-btn-sm" style={{ background: '#25d366', color: '#fff' }} href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a></div> : null}
          {s.address ? <div className="yd-ccard yd-mini"><h3><Icon name="pin" size={22} /> Address</h3><p>{nl2br(s.address)}</p></div> : null}
        </aside>
      </div>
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

const MAP = {
  'yd-announcement': Announcement, 'yd-header': Header, 'yd-hero-banners': HeroBanners, 'yd-features': Features, 'yd-categories': Categories,
  'yd-promo-banners': Promos, 'yd-products': Products, 'yd-collections': Collections, 'yd-brands': Brands, 'yd-testimonials': Testimonials,
  'yd-story': Story, 'yd-offer-banner': OfferBanner, 'yd-top-deals': TopDeals, 'yd-india-strip': IndiaStrip, 'yd-footer': Footer,
  'yd-bottom-nav': BottomNav, 'yd-cta-banner': CtaBanner, 'yd-brands-hero': BrandsHero, 'yd-about': About, 'yd-track': Track,
  'yd-contact': Contact, 'yd-policy': Faq, 'yd-faq': Faq,
};
export const SECTION_TYPES = Object.keys(MAP);

export function Section({ sec }) {
  const C = MAP[sec.type];
  if (!C) return null;
  return <C s={sec.settings || {}} blocks={sec.blocks || []} data={sec.data} id={sec.id} />;
}
export const Sections = ({ list }) => <>{(list || []).map((sec, i) => <Section key={sec.id || i} sec={sec} />)}</>;
