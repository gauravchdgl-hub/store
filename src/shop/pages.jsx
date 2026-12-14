// Page templates: home, collection, product, brands, search, cart, checkout, account, order, content pages.
import React, { useEffect, useMemo, useState } from 'react';
import { AddressInput } from './places.jsx';
import { Icon, Flag, Mark, Html, nl2br, Img, SecHead, Slider, ProductCard, Crumbs, Stars, asset, pic, useApp, useMoney, api, track, eid, visitId } from './ui.jsx';
import { Sections, Section } from './sections.jsx';
import { SALE, PAYMENT_STATUSES } from '../shared/order-status.js';

// ================= home =================
// home page in the DesiStore Europe layout: hero, promos, categories, today's deals, brands
const HOME_ORDER = ['yd-hero-banners', 'yd-promo-banners', 'yd-categories', 'yd-products', 'yd-brands'];
export const Home = ({ page }) => {
  const all = page.sections || [];
  const list = [];
  HOME_ORDER.forEach((t) => { const sec = all.find((x) => x.type === t); if (sec) list.push(t === 'yd-products' ? { ...sec, settings: { ...sec.settings, heading: "Today's Top Deals", hx_deal: true } } : sec); });
  return <Sections list={list} />;
};

// ================= collection / brand / search listing =================
function Listing({ list, base, title, s, extraCats, hideBrands }) {
  const { navigate, query } = useApp();
  const money = useMoney();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState('grid');
  const [bq, setBq] = useState('');
  const [more, setMore] = useState({});
  const f = list.filters;
  useEffect(() => { try { if (localStorage.getItem('yd_plp_view') === 'list') setView('list'); } catch { /* */ } }, []);
  const go = (patch) => {
    const q = { ...query, ...patch };
    delete q.page; if (patch.page) q.page = patch.page;
    for (const k of Object.keys(q)) if (q[k] === '' || q[k] == null || q[k] === false) delete q[k];
    const qs = new URLSearchParams(q).toString();
    navigate(base + (qs ? `?${qs}` : ''), { keepScroll: !patch.page });
  };
  const toggleBrand = (h) => { const set = new Set(f.brand); set.has(h) ? set.delete(h) : set.add(h); go({ brand: [...set].join(',') }); };
  const max = Math.max(1, Math.min(list.maxPrice || 1, Number(s.price_cap) > 0 ? Number(s.price_cap) * 4 : 1e9));
  const [range, setRange] = useState([f.min ?? 0, f.max ?? max]);
  useEffect(() => setRange([f.min ?? 0, f.max ?? max]), [f.min, f.max, max]);
  const any = f.brand.length || f.min != null || f.max != null || f.stock || f.tag;
  const n = Number(s.more_count) || 5;
  const brands = list.facets.brands.filter((b) => !bq || b.name.toLowerCase().includes(bq.toLowerCase()));
  const pages = [];
  for (let i = 1; i <= list.pages; i++) if (i === 1 || i === list.pages || Math.abs(i - list.page) <= 2) pages.push(i); else if (pages[pages.length - 1] !== '…') pages.push('…');
  const setV = (v) => { setView(v); try { localStorage.setItem('yd_plp_view', v); } catch { /* */ } };
  return (
    <div className={`yd-plp-layout`} id="yd-plp-grid">
      <aside className="yd-filters">
        <div className="yd-filters-head"><b>{s.filters_title || 'Filters'}</b>{any ? <a className="ys-clearall" href={base} onClick={(e) => { e.preventDefault(); go({ brand: '', min: '', max: '', stock: '', tag: '' }); }}>Clear All</a> : <span className="ys-clearall is-off">Clear All</span>}<button type="button" onClick={() => setOpen(false)} aria-label="Close"><Icon name="close" size={24} /></button></div>
        <div className="yd-filters-form">
          <details className="yd-fgroup" open><summary>{s.avail_title || 'Availability'} <Icon name="chevron" size={18} /></summary>
            <ul className="yd-fl"><li><label className={`yd-check${f.stock ? ' is-on' : ''}`}><input type="checkbox" checked={!!f.stock} onChange={() => go({ stock: f.stock ? '' : '1' })} /><i /><span className="yd-check-t">In stock</span><em>({list.facets.inStock})</em></label></li></ul>
          </details>
          {extraCats}
          {!hideBrands && list.facets.brands.length ? (
            <details className="yd-fgroup" open><summary>{s.brand_title || 'Brand'} <Icon name="chevron" size={18} /></summary>
              <label className="yd-fsearch"><Icon name="search" size={16} /><input type="text" placeholder={`Search ${(s.brand_title || 'brand').toLowerCase()}...`} value={bq} onChange={(e) => setBq(e.target.value)} /></label>
              <ul className="yd-fl">{brands.map((b, i) => (i < n || more.b || bq || f.brand.includes(b.handle)) && <li key={b.handle}><label className={`yd-check${f.brand.includes(b.handle) ? ' is-on' : ''}`}><input type="checkbox" checked={f.brand.includes(b.handle)} onChange={() => toggleBrand(b.handle)} /><i /><span className="yd-check-t">{b.name}</span><em>({b.n})</em></label></li>)}</ul>
              {brands.length > n && !bq ? <button type="button" className={`yd-more${more.b ? ' is-open' : ''}`} onClick={() => setMore({ ...more, b: !more.b })}><span>{more.b ? 'View Less' : 'View More'}</span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg></button> : null}
            </details>
          ) : null}
          <details className="yd-fgroup" open><summary>{s.price_title || 'Price Range'} <Icon name="chevron" size={18} /></summary>
            <div className="yd-range">
              <div className="yd-range-track"><span style={{ left: `${(range[0] / max) * 100}%`, right: `${100 - (range[1] / max) * 100}%` }} />
                <input type="range" min="0" max={max} step="1" value={range[0]} aria-label="Min price" onChange={(e) => setRange([Math.min(+e.target.value, range[1]), range[1]])} onMouseUp={() => go({ min: range[0] > 0 ? range[0] : '' })} onTouchEnd={() => go({ min: range[0] > 0 ? range[0] : '' })} onKeyUp={() => go({ min: range[0] > 0 ? range[0] : '' })} />
                <input type="range" min="0" max={max} step="1" value={range[1]} aria-label="Max price" onChange={(e) => setRange([range[0], Math.max(+e.target.value, range[0])])} onMouseUp={() => go({ max: range[1] < max ? range[1] : '' })} onTouchEnd={() => go({ max: range[1] < max ? range[1] : '' })} onKeyUp={() => go({ max: range[1] < max ? range[1] : '' })} />
              </div>
              <div className="yd-range-vals"><span>{money(range[0]).replace(/[.,]00$/, '')}</span><span>{money(range[1]).replace(/[.,]00$/, '')}<i>{range[1] >= max ? '+' : ''}</i></span></div>
            </div>
          </details>
          {list.facets.tags.length ? (
            <details className="yd-fgroup" open><summary>{s.offer_title || 'Discount'} <Icon name="chevron" size={18} /></summary>
              <ul className="yd-fl">{list.facets.tags.map((t) => <li key={t.t}><label className={`yd-check${f.tag === t.t ? ' is-on' : ''}`}><input type="checkbox" checked={f.tag === t.t} onChange={() => go({ tag: f.tag === t.t ? '' : t.t })} /><i /><span className="yd-check-t">{t.t}</span><em>({t.n})</em></label></li>)}</ul>
            </details>
          ) : null}
        </div>
      </aside>
      <div className="yd-plp-main">
        <div className="yd-toolbar ys-toolbar">
          <button type="button" className="yd-filterbtn" onClick={() => setOpen(true)}><Icon name="menu" size={20} /> Filters</button>
          <h2 className="ys-toolbar-title">{title} <small>({list.total.toLocaleString('en-US')} Products)</small></h2>
          <label className="yd-sort"><span>Sort by:</span><select value={f.sort} onChange={(e) => go({ sort: e.target.value })}>{list.sortOptions.map(([v, l]) => <option key={v} value={v === 'best-selling' && !f.sort ? '' : v}>{l}</option>)}</select></label>
          <div className="yd-viewtoggle" role="group" aria-label="View"><button type="button" className={view === 'grid' ? 'is-on' : ''} aria-pressed={view === 'grid'} aria-label="Grid view" onClick={() => setV('grid')}><Icon name="grid" size={18} /></button><button type="button" className={view === 'list' ? 'is-on' : ''} aria-pressed={view === 'list'} aria-label="List view" onClick={() => setV('list')}><Icon name="menu" size={18} /></button></div>
        </div>
        {list.items.length ? <div className={`yd-plp-grid${view === 'list' ? ' is-list' : ''}`}>{list.items.map((p) => <ProductCard key={p.id} p={p} btn={s.card_btn} wish={s.show_wishlist !== false} />)}</div>
          : <div className="yd-empty ys-empty"><Mark size={56} /><p>No products found.</p><a className="yd-btn" href={base}>Clear filters</a></div>}
        {list.pages > 1 ? (
          <nav className="yd-pager" aria-label="Pagination">
            {list.page > 1 ? <a href={`${base}?${new URLSearchParams({ ...query, page: list.page - 1 })}`} aria-label="Previous" onClick={(e) => { e.preventDefault(); go({ page: list.page - 1 }); }}>‹</a> : <span className="is-off">‹</span>}
            {pages.map((p, i) => (p === '…' ? <span key={`d${i}`}>…</span> : p === list.page ? <span key={p} className="is-current">{p}</span> : <a key={p} href={`${base}?${new URLSearchParams({ ...query, page: p })}`} onClick={(e) => { e.preventDefault(); go({ page: p }); }}>{p}</a>))}
            {list.page < list.pages ? <a href={`${base}?${new URLSearchParams({ ...query, page: list.page + 1 })}`} aria-label="Next" onClick={(e) => { e.preventDefault(); go({ page: list.page + 1 }); }}>›</a> : <span className="is-off">›</span>}
          </nav>
        ) : null}
      </div>
      <div className="yd-filters-overlay" onClick={() => setOpen(false)} />
      {open ? <style>{'.yd-plp{}'}</style> : null}
      <FiltersOpen open={open} />
    </div>
  );
}
// the theme opens the mobile filter drawer with a class on .yd-plp
function FiltersOpen({ open }) {
  useEffect(() => { const el = document.querySelector('.yd-plp'); if (el) el.classList.toggle('filters-open', open); }, [open]);
  return null;
}

function CatFilter({ page, s }) {
  const { collection: c, trail, branch, topLevel } = page;
  const top = trail[0];
  const list = top && s.only_branch !== false && branch?.length ? branch : topLevel;
  const cur = trail[1];
  return (
    <>
      <details className="yd-fgroup yd-fgroup-cats" open><summary>{s.category_title || 'Category'} <Icon name="chevron" size={18} /></summary>
        <ul className="yd-fl yd-ctree">{(list || []).map((x) => {
          const on = x.id === c.id || x.id === cur?.id;
          return <li key={x.id} className={on ? 'is-current' : ''}><a className={`yd-check${on ? ' is-on' : ''}`} href={on && x.id === c.id && top ? `/collections/${top.handle}` : `/collections/${x.handle}`}><i /><span className="yd-check-t">{x.title}</span>{x.product_count ? <em>({x.product_count})</em> : null}</a></li>;
        })}</ul>
      </details>
      {cur && branch?.find((b) => b.id === cur.id)?.children?.length ? (
        <details className="yd-fgroup" open><summary>{s.sub_title || 'Sub-categories'} <Icon name="chevron" size={18} /></summary>
          <ul className="yd-fl">{branch.find((b) => b.id === cur.id).children.map((x) => <li key={x.id} className={x.id === c.id ? 'is-current' : ''}><a className={`yd-check${x.id === c.id ? ' is-on' : ''}`} href={x.id === c.id ? `/collections/${cur.handle}` : `/collections/${x.handle}`}><i /><span className="yd-check-t">{x.title}</span>{x.product_count ? <em>({x.product_count})</em> : null}</a></li>)}</ul>
        </details>
      ) : null}
    </>
  );
}

function CollectionBanner({ s, title, text, banner }) {
  const img = pic(banner);
  return (
    <section className={`yd ys-cbanner hx-cbanner${img ? ' has-img' : ''}`}>
      {img ? <picture><Img className="ys-cbanner-img" src={img} w={2400} sizes="100vw" alt={title} loading="eager" fetchpriority="high" /></picture> : <span className="hx-sky" aria-hidden="true" />}
      <div className="yd-wrap ys-cbanner-inner"><div className="ys-cbanner-text">
        <p className="hx-eyebrow"><span>India</span><Icon name="plane" size={14} /><span>Europe</span></p>
        <h1>{title}</h1>{text ? <div className="ys-cbanner-desc">{nl2br(text)}</div> : null}
        {s.show_badges && s.badges ? <ul className="ys-cbanner-badges">{s.badges.split('\n').filter(Boolean).slice(0, 4).map((b, i) => <li key={i}><Icon name={['award', 'leaf', 'plane', 'shield'][i]} size={16} /><span>{b}</span></li>)}</ul> : null}
        {s.banner_button ? <a className="ys-btn ys-btn-orange" href="#yd-plp-grid">{s.banner_button} <Icon name="arrow" size={18} /></a> : null}
      </div></div>
    </section>
  );
}

export function Collection({ page }) {
  const s = page.main.settings;
  const c = page.collection;
  const desc = c.description ? c.description.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().split(' ').slice(0, 30).join(' ') : s.default_subtitle;
  return (
    <div className="yd yd-plp ys-plp">
      <div className="yd-wrap"><Crumbs items={c.handle === 'all' ? [{ title: 'All Products' }] : page.trail.map((t) => ({ title: t.title, url: `/collections/${t.handle}` }))} /></div>
      {s.show_banner !== false ? <CollectionBanner s={s} title={c.title} text={desc} banner={c.banner} /> : null}
      <div className="yd-wrap">
        <Listing list={page.list} base={`/collections/${c.handle}`} title={c.title} s={s} extraCats={c.handle !== 'all' ? <CatFilter page={page} s={s} /> : null} />
      </div>
    </div>
  );
}

export function Brand({ page }) {
  const b = page.brand, d = b.data || {}, s = page.main.settings;
  const points = [1, 2, 3].map((i) => d[`point${i}_title`] ? { t: d[`point${i}_title`], x: d[`point${i}_text`] } : null).filter(Boolean);
  const about = d.about_text || b.description;
  return (
    <div className="yd yd-plp ys-plp ys-bpage">
      <div className="yd-wrap">
        <Crumbs items={[{ title: 'Brands', url: '/pages/brands' }, { title: b.name }]} />
        <section className={`yd-bhero hx-bhero ys-bhero-brand${d.background ? ' has-bg' : ''}`} style={d.background ? { '--bhero-bg': `url('${d.background}')` } : undefined}>
          <div className="yd-bhero-logo">{b.logo ? <Img src={b.logo} w={400} alt={b.name} loading="eager" /> : <img className="yd-brand-fallback" src={asset('yd-logo.png')} alt={b.name} />}</div>
          <span className="hx-sky" aria-hidden="true" />
          <div className="yd-bhero-text"><h1>{b.name}</h1>{b.tagline ? <p className="yd-bhero-tag">{b.tagline}</p> : null}{d.hero_text || b.description ? <p className="yd-bhero-desc">{d.hero_text || b.description.split(' ').slice(0, 40).join(' ')}</p> : null}
            <a className="yd-btn yd-btn-orange yd-btn-square yd-btn-sm" href="#yd-plp-grid">{d.button_label || `Shop ${b.name}`} <Icon name="chevron" size={16} /></a></div>
          {b.banner ? <div className="yd-bhero-img"><Img src={b.banner} w={1400} alt="" loading="eager" /></div> : null}
        </section>
        {about || points.length ? (
          <section className="yd-babout">
            {d.about_image ? <div className="yd-babout-img"><Img src={d.about_image} w={700} alt="" /></div> : null}
            <div className="yd-babout-text"><h2>{d.about_title || `About ${b.name}`}</h2>{about ? <div className="yd-rte">{nl2br(about)}</div> : null}</div>
            {points.length ? <ul className="yd-babout-points">{points.map((p, i) => <li key={i}><span><Icon name={['leaf', 'shield', 'users'][i]} size={26} /></span><div><b>{p.t}</b><small>{p.x}</small></div></li>)}</ul> : null}
          </section>
        ) : null}
        <Listing list={page.list} base={`/pages/brand/${b.handle}`} title={`${b.name} Products`} s={s} hideBrands />
        {page.cats?.length ? <section className="yd-bcats"><h2>Popular {b.name} Categories</h2><div className="yd-bcats-grid">{page.cats.map((c) => <a className="yd-bcat" key={c.handle} href={`/collections/${c.handle}?brand=${b.handle}`}>{c.image ? <Img src={c.image} w={200} alt="" /> : null}<b>{c.title}</b><span className="yd-bcat-go"><Icon name="chevron" size={14} /></span></a>)}</div></section> : null}
      </div>
    </div>
  );
}

export function Search({ page }) {
  const { navigate } = useApp();
  const [q, setQ] = useState(page.q);
  const s = page.main.settings;
  return (
    <div className="yd yd-plp ys-plp yd-searchpage">
      <div className="yd-wrap">
        <Crumbs items={[{ title: 'Search' }]} />
        <form className="yd-srch-form" onSubmit={(e) => { e.preventDefault(); navigate(`/search?q=${encodeURIComponent(q)}`); }}>
          <h1 className="yd-srch-title">{page.q ? <>Results for “{page.q}”</> : 'Search our store'}</h1>
          <div className="yd-search yd-srch-box"><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search for products, brands and more…" aria-label="Search" /><button type="submit" aria-label="Search"><Icon name="search" size={24} /></button></div>
        </form>
        {page.list ? <Listing list={page.list} base="/search" title={`“${page.q}”`} s={s} /> : null}
      </div>
    </div>
  );
}

export function CollectionsList({ page }) {
  return (
    <div className="yd yd-cpage"><div className="yd-wrap">
      <Crumbs items={[{ title: 'All Categories' }]} />
      <SecHead title="Shop by Category" align="center" />
      <div className="yd-allcats">{page.tree.map((c) => (
        <div className="yd-ccard yd-allcats-col" key={c.id}>
          <a className="yd-allcats-main" href={`/collections/${c.handle}`}>{c.image ? <Img src={c.image} w={120} alt="" /> : null}<b>{c.title}</b><small>{c.product_count} products</small></a>
          <ul>{c.children.map((x) => <li key={x.id}><a href={`/collections/${x.handle}`}>{x.title}</a></li>)}</ul>
        </div>
      ))}</div>
    </div></div>
  );
}

export function Brands({ page }) {
  const [q, setQ] = useState('');
  return (
    <>
      <Sections list={page.sections.filter((x) => x.type !== 'yd-brands' || !x.settings.show_grid)} />
      <section className="yd yd-sec yd-cpage yd-allbrands" id="all-brands" style={{ '--pt': '20px', '--pb': '50px' }}><div className="yd-wrap">
        <SecHead title="All Brands" align="center" />
        <label className="yd-fsearch yd-allbrands-search"><Icon name="search" size={18} /><input type="text" placeholder="Search brands..." value={q} onChange={(e) => setQ(e.target.value)} /></label>
        <div className="yd-allbrands-grid">{page.brands.filter((b) => !q || b.name.toLowerCase().includes(q.toLowerCase())).map((b) => (
          <a className="yd-brand yd-allbrands-item" href={`/pages/brand/${b.handle}`} key={b.handle}>{b.logo ? <><Img src={b.logo} w={300} alt={b.name} /><small>{b.name}</small></> : <><img className="yd-brand-fallback" src={asset('yd-logo.png')} alt="" loading="lazy" /><span>{b.name}</span></>}</a>
        ))}</div>
      </div></section>
    </>
  );
}

// ================= product =================
function DeliveryBox({ ctx, money }) {
  const n = String(ctx.deliveryDays || '').match(/(\d+)\D+(\d+)?/);
  let when = ctx.deliveryDays || 'International shipping';
  if (n) {
    const add = (d) => { const t = new Date(); let k = 0; while (k < d) { t.setDate(t.getDate() + 1); if (t.getDay() % 6) k += 1; } return t.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); };
    const a = Number(n[1]), b = Number(n[2] || n[1]);
    when = a === b ? `Get it by ${add(a)}` : `Get it by ${add(a)} – ${add(b)}`;
  }
  return (
    <div className="hx-dbox">
      <span className="hx-dbox-ic"><Icon name="truck" size={30} /></span>
      <div><b>Delivery to {ctx.countryName}</b><span>{when}</span></div>
      {ctx.freeOver > 0 ? <div className="hx-dbox-free"><em>FREE</em><small>on orders over {money(ctx.freeOver * ctx.fx)}</small></div> : null}
    </div>
  );
}

export function Product({ page }) {
  const { cart, layout, wishlist } = useApp();
  const money = useMoney();
  const p = page.product;
  const main = page.sections.find((x) => x.type === 'yd-main-product') || { settings: {}, blocks: [] };
  const s = main.settings, blocks = main.blocks;
  const [vid, setVid] = useState(page.selected);
  const [qty, setQty] = useState(1);
  const [img, setImg] = useState(0);
  const [tab, setTab] = useState('desc');
  const [busy, setBusy] = useState(false);
  const v = page.variants.find((x) => x.id === vid) || page.variants[0];
  const images = p.images.length ? p.images : [{ url: '', alt: p.title }];
  const off = v.compare && v.compare > v.price ? Math.round(((v.compare - v.price) * 100) / v.compare) : 0;
  const info = p.info || {};
  const single = (p.optionNames || []).length <= 1;
  useEffect(() => { track('ViewContent', { content_ids: [String(p.id)], content_type: 'product', content_name: p.title, value: v.price, currency: layout.ctx.currency }); }, [p.id]);
  useEffect(() => { if (v.image) { const i = images.findIndex((x) => x.url === v.image); if (i > -1) setImg(i); } }, [vid]);
  const selectOpt = (oi, value) => {
    const want = [...(v.options || [])]; want[oi] = value;
    const m = page.variants.find((x) => x.options.every((o, k) => o === want[k])) || page.variants.find((x) => x.options[oi] === value);
    if (m) { setVid(m.id); try { history.replaceState(history.state, '', `?variant=${m.id}`); } catch { /* */ } }
  };
  const add = async (now) => { setBusy(true); await cart.add(v.id, qty, { id: p.id, title: p.title, price: v.price }, !now); setBusy(false); if (now) location.href = '/checkout'; };
  const wa = String(s.wa_number || layout.store.whatsapp || '').replace(/\D/g, '');
  const waMsg = String(blocks.find((b) => b.type === 'whatsapp')?.settings.wa_message || "Hi, I'm interested in [product]. Can you please provide more details?").replace(/\[product\]|\[Product Name\]/g, p.title);
  const hl = info.highlights ? info.highlights.split('\n').map((l) => l.split('|').map((x) => x.trim())).filter((x) => x[0]) : blocks.filter((b) => b.type === 'highlight').map((b) => [b.settings.title, b.settings.text, b.settings.icon]);
  const reviews = info.reviews ? info.reviews.split('\n').map((l) => l.split('|').map((x) => x.trim())).filter((x) => x[0]) : [];
  const kp = info.key_points ? info.key_points.split('\n').map((x) => x.trim()).filter(Boolean) : [];
  const tabs = [['desc', 'Description'], info.ingredients && ['ing', 'Ingredients'], info.nutrition_facts && ['nut', 'Nutrition Facts'], info.how_to_use && ['use', 'How to Use'], info.specifications && ['spec', 'Specifications'], ['rev', `Reviews${p.ratingCount ? ` (${p.ratingCount})` : ''}`]].filter(Boolean);
  const trust = blocks.filter((b) => b.type === 'trust');
  return (
    <div className="yd yd-pdp ys-pdp">
      <div className="yd-wrap">
        <Crumbs items={[...page.trail.slice(0, 2).map((t) => ({ title: t.title, url: `/collections/${t.handle}` })), { title: p.title }]} />
        <div className="yd-pdp-top ys-pdp-top">
          <div className="ys-pdp-left">
            <div className={`yd-gallery${images.length > 1 ? '' : ' is-single'}`}>
              <div className="yd-gallery-thumbs">{images.length > 1 && images.map((im, i) => <button type="button" key={i} className={`yd-thumb${i === img ? ' is-active' : ''}`} aria-label={`Media ${i + 1}`} onClick={() => setImg(i)}><Img src={im.url} w={160} alt="" /></button>)}</div>
              <div className="yd-gallery-main">
                {images.map((im, i) => <div className={`yd-gallery-slide${i === img ? ' is-active' : ''}`} key={i}>{im.url ? <Img src={im.url} w={1200} widths={[600, 900, 1200, 1600]} sizes="(min-width:990px) 50vw, 100vw" alt={(im.alt || p.title).split('#')[0]} loading={i === 0 ? 'eager' : 'lazy'} fetchpriority={i === 0 ? 'high' : undefined} /> : <img src={asset('yd-product-1.jpg')} alt="" />}</div>)}
                {images.length > 1 ? <><button type="button" className="yd-gallery-nav prev" aria-label="Previous" onClick={() => setImg((img - 1 + images.length) % images.length)}>‹</button><button type="button" className="yd-gallery-nav next" aria-label="Next" onClick={() => setImg((img + 1) % images.length)}>›</button></> : null}
              </div>
              {images.length > 1 ? <div className="yd-gallery-dots">{images.map((_, i) => <button type="button" key={i} className={i === img ? 'is-active' : ''} aria-label={`Image ${i + 1}`} onClick={() => setImg(i)} />)}</div> : null}
            </div>
            {hl.length ? <div className={`yd-hl ys-hl${info.highlights ? ' has-product-hl' : ''}`}>{hl.map((h, i) => <div className="yd-hl-item" key={i}><Icon name={h[2] || ['shield', 'leaf', 'wheat', 'heart'][(i % 2) + (info.highlights ? 2 : 0)]} size={30} /><div><strong>{h[0]}</strong><span>{h[1]}</span></div></div>)}</div> : null}
          </div>
          <div className="yd-info">
            {s.show_vendor !== false && p.brand ? <a className="yd-vendor" href={`/pages/brand/${p.brand.handle}`}>{p.brand.name}</a> : null}
            <h1 className="yd-info-title">{p.title}</h1>
            {info.subtitle ? <p className="yd-info-sub">{info.subtitle}</p> : null}
            {p.rating ? <a href="#yd-reviews" className="yd-stars ys-info-rating"><Stars value={p.rating} size={18} cls="" /><b>{Number(p.rating).toFixed(1)}</b>{p.ratingCount ? <small>({p.ratingCount} Reviews)</small> : null}</a> : null}
            {p.sold > 0 || p.rating ? <div className="hx-pdp-meta">{p.sold > 0 ? <span>{p.sold >= 1000 ? `${Math.floor(p.sold / 1000)},000+` : p.sold >= 100 ? `${Math.floor(p.sold / 100) * 100}+` : p.sold} sold</span> : null}{p.sold >= 50 ? <b className="hx-best">Bestseller</b> : null}</div> : null}
            <div className="yd-info-price"><b>{money(v.price)}</b>{off > 0 ? <s>{money(v.compare)}</s> : null}{off > 0 ? <span className="yd-offpill">Save {off}%</span> : null}</div>
            <p className="yd-info-tax">{layout.ctx.taxIncluded ? `Inclusive of ${layout.ctx.taxLabel}` : `${layout.ctx.taxLabel} calculated at checkout`} · {layout.ctx.countryName}</p>
            <form className="yd-form" onSubmit={(e) => { e.preventDefault(); add(false); }}>
              {page.variants.length > 1 ? (p.optionNames.length ? p.optionNames : ['Size']).map((name, oi) => {
                const values = [...new Set(page.variants.map((x) => x.options[oi]).filter(Boolean))].filter((x) => !/offer/i.test(x));
                return (
                  <div className="yd-opt" key={oi}><div className="yd-opt-label">{name}</div>
                    <div className="yd-opt-pills" role="radiogroup" aria-label={name}>{values.map((val) => {
                      // the variant this pill leads to, keeping the other choices (e.g. 1 kg + Pack of 2)
                      const want = [...(v.options || [])]; want[oi] = val;
                      const pv = page.variants.find((x) => x.options.every((o, k) => o === want[k]));
                      const na = !pv; // this combination does not exist
                      return <button type="button" role="radio" aria-checked={v.options[oi] === val} key={val} className={`yd-pill${v.options[oi] === val ? ' is-active' : ''}${pv && !pv.available ? ' is-soldout' : ''}${na ? ' is-na' : ''}`} onClick={() => selectOpt(oi, val)}><strong>{val}</strong>{pv && (single || pv.price !== v.price) ? <small>{money(pv.price)}</small> : null}{single && pv ? <em className="hx-pill-price">{money(pv.price)}</em> : null}</button>;
                    })}</div>
                  </div>
                );
              }) : null}
              <div className="yd-qtyrow">
                <div><div className="yd-opt-label">Quantity</div><div className="yd-qty"><button type="button" aria-label="Decrease" onClick={() => setQty(Math.max(1, qty - 1))}>−</button><input type="number" value={qty} min="1" aria-label="Quantity" onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))} /><button type="button" aria-label="Increase" onClick={() => setQty(qty + 1)}>+</button></div></div>
                <div className="yd-stock">{v.available ? <><span className="ok"><Icon name="check" size={16} /> In Stock</span> <span>{v.stock != null && v.stock < 10 ? `Only ${v.stock} left` : s.ready_text || 'Ready to Ship'}</span></> : <span className="no">Out of Stock</span>}</div>
              </div>
              <div className="yd-buy">
                <button type="submit" className="yd-btn yd-buy-cart" disabled={!v.available || busy}><Icon name="cart" size={20} /> <span>{v.available ? (busy ? 'Adding…' : 'Add to Cart') : 'Sold Out'}</span></button>
                {s.show_buy_now !== false ? <button type="button" className="yd-btn yd-buy-now" disabled={!v.available || busy} onClick={() => add(true)}><Icon name="bolt" size={18} /> Buy Now</button> : null}
                <button type="button" className={`yd-buy-wish${wishlist.has(p.handle) ? ' is-on' : ''}`} aria-label="Add to wishlist" onClick={() => wishlist.toggle(p.handle)}><Icon name="heart" size={24} /></button>
              </div>
            </form>
            <div className="hx-pdp-acts">
              <button type="button" className={wishlist.has(p.handle) ? 'is-on' : ''} onClick={() => wishlist.toggle(p.handle)}><Icon name="heart" size={18} /> {wishlist.has(p.handle) ? 'In Wishlist' : 'Add to Wishlist'}</button>
              <button type="button" onClick={async () => { const url = location.href.split('?')[0]; try { if (navigator.share) await navigator.share({ title: p.title, url }); else { await navigator.clipboard.writeText(url); alert('Link copied'); } } catch { /* cancelled */ } }}><Icon name="share" size={18} /> Share</button>
            </div>
            {s.show_trust && trust.length ? <div className="yd-trust ys-trust">{trust.map((b, i) => <div className="yd-trust-item" key={i}><Icon name={b.settings.icon} size={30} /><div><strong>{b.settings.title}</strong><span>{b.settings.text}</span></div></div>)}</div> : null}
            <div className="ys-pdp-ship">
              <DeliveryBox ctx={layout.ctx} money={money} />
              <div className="yd-trust ys-trust">
                <div className="yd-trust-item"><Icon name="plane" size={30} /><div><strong>Ships to {layout.ctx.countryName}</strong><span>{layout.ctx.deliveryDays ? `Estimated ${layout.ctx.deliveryDays}` : 'International shipping'}</span></div></div>
                {layout.ctx.freeOver > 0 ? <div className="yd-trust-item"><Icon name="truck" size={30} /><div><strong>Free shipping</strong><span>on orders over {money(layout.ctx.freeOver * layout.ctx.fx)}</span></div></div> : null}
                <div className="yd-trust-item"><Icon name="returns" size={30} /><div><strong>Easy Returns</strong><span>Subject to policy</span></div></div>
              </div>
            </div>
          </div>
        </div>
        <div className="yd-pdp-body">
          <div className="yd-tabs">
            <div className="yd-tabs-nav" role="tablist">{tabs.map(([k, l]) => <button type="button" key={k} className={tab === k ? 'is-active' : ''} onClick={() => setTab(k)}>{l}</button>)}</div>
            <div className={`yd-tabs-panel${tab === 'desc' ? ' is-active' : ''}`}>
              <h3 className="ys-desc-h"><Mark size={24} />{s.desc_title || 'Product Description'}</h3>
              <Html className="rte yd-desc-text" html={p.body} />
              {kp.length ? <div className="yd-desc-row"><ul className="yd-checks">{kp.map((k, i) => <li key={i}>{k}</li>)}</ul></div> : null}
            </div>
            {info.ingredients ? <div className={`yd-tabs-panel${tab === 'ing' ? ' is-active' : ''}`}><h3>{s.ing_title || 'Ingredients'}</h3><div className="rte yd-desc-text">{nl2br(info.ingredients)}</div></div> : null}
            {info.nutrition_facts ? <div className={`yd-tabs-panel${tab === 'nut' ? ' is-active' : ''}`}><h3>Nutrition Facts</h3><div className="rte yd-desc-text">{nl2br(info.nutrition_facts)}</div></div> : null}
            {info.how_to_use ? <div className={`yd-tabs-panel${tab === 'use' ? ' is-active' : ''}`}><h3>How to Use</h3><div className="rte yd-desc-text">{nl2br(info.how_to_use)}</div></div> : null}
            {info.specifications ? <div className={`yd-tabs-panel${tab === 'spec' ? ' is-active' : ''}`}><h3>{s.spec_title || 'Specifications'}</h3><table className="yd-spec"><tbody>{info.specifications.split('\n').filter((l) => l.includes(':')).map((l, i) => <tr key={i}><th>{l.split(':')[0].trim()}</th><td>{l.split(':').slice(1).join(':').trim()}</td></tr>)}</tbody></table></div> : null}
            <div className={`yd-tabs-panel${tab === 'rev' ? ' is-active' : ''}`} id="yd-reviews"><h3>{s.rev_title || 'Customer Reviews'}</h3>
              {reviews.length ? <div className="yd-revlist">{reviews.map((r, i) => <div className="yd-rev" key={i}><div className="yd-rev-head"><span className="yd-rev-av">{r[0].split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase()}</span><div><b>{r[0]}</b><div className="yd-rev-meta"><span className="yd-stars">{[1, 2, 3, 4, 5].map((k) => <span key={k} className={k > (Number(r[1]) || 5) ? 'off' : ''}><Icon name="star" size={15} /></span>)}</span>{String(r[4] || '').toLowerCase() !== 'no' ? <em>✔ Verified Purchase</em> : null}</div></div><time>{r[2]}</time></div><p>{r[3]}</p></div>)}</div> : <p className="yd-desc-text">{s.no_reviews || 'No reviews yet.'}</p>}
            </div>
          </div>
          <aside className="yd-side ys-side">
            {wa ? (
              <div className="ys-wa-card">
                <span className="ys-wa-ic" aria-hidden="true"><svg width="40" height="40" viewBox="0 0 34 34"><circle cx="17" cy="17" r="17" fill="#25d366" /><path fill="#fff" d="M17 8.2a8.7 8.7 0 0 0-7.5 13.2L8.3 25.8l4.5-1.2A8.7 8.7 0 1 0 17 8.2Zm0 15.9a7.2 7.2 0 0 1-3.7-1l-.3-.2-2.6.7.7-2.6-.2-.3A7.2 7.2 0 1 1 17 24.1Zm4-5.4c-.2-.1-1.3-.6-1.5-.7-.2-.1-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1a5.9 5.9 0 0 1-2.9-2.6c-.2-.4.2-.4.6-1.2.1-.1 0-.3 0-.4l-.7-1.6c-.2-.4-.4-.4-.5-.4h-.5a.9.9 0 0 0-.6.3 2.6 2.6 0 0 0-.8 1.9 4.5 4.5 0 0 0 1 2.4 10.3 10.3 0 0 0 4 3.5c1.5.6 2 .7 2.8.6a2.3 2.3 0 0 0 1.5-1.1 1.9 1.9 0 0 0 .1-1.1c0-.1-.2-.2-.4-.3Z" /></svg></span>
                <div className="ys-wa-text"><b>Have a question about this product?</b><span>Get instant help from our team on WhatsApp.</span></div>
                <a className="ys-wa-btn" href={`https://wa.me/${wa}?text=${encodeURIComponent(waMsg)}`} target="_blank" rel="noopener noreferrer">Chat on WhatsApp <Icon name="arrow" size={18} /></a>
              </div>
            ) : null}
            {p.brand ? (
              <div className="yd-side-brand ys-brandcard">
                <div className="ys-side-title"><Mark size={20} />Brand</div>
                <div className="ys-brandcard-row">
                  {p.brand.about || p.brand.banner ? <div className="ys-brandcard-img" style={{ backgroundImage: `url('${p.brand.about || p.brand.banner}')` }} role="img" aria-label={p.brand.name} /> : null}
                  <div className="ys-brandcard-info">
                    <div className={`ys-brandcard-logo${p.brand.logo ? '' : ' is-fallback'}`}>{p.brand.logo ? <Img src={p.brand.logo} w={600} alt={p.brand.name} /> : <img className="yd-brand-fallback" src={asset('yd-logo.png')} alt="" />}</div>
                    <div className="yd-side-brandname">{p.brand.name}</div>
                    {p.brand.description ? <p className="yd-side-branddesc">{p.brand.description.replace(/<[^>]+>/g, '').split(' ').slice(0, 26).join(' ')}</p> : null}
                    <a className="ys-brandcard-link" href={`/pages/brand/${p.brand.handle}`}>View All {p.brand.name} Products <Icon name="arrow" size={16} /></a>
                  </div>
                </div>
              </div>
            ) : null}
            {s.why_title ? <div className="yd-side-why"><h4>{s.why_title}</h4><ul className="yd-checks yd-checks-plain">{String(s.why_list || '').split('\n').filter(Boolean).map((w, i) => <li key={i}>{w}</li>)}</ul></div> : null}
          </aside>
        </div>
        {s.show_related !== false && page.related.length ? (
          <div className="yd-related yd-products-home"><SecHead title={s.related_title || 'You May Also Like'} align="left" /><Slider trackClass="yd-products-grid">{page.related.map((r) => <ProductCard key={r.id} p={r} />)}</Slider></div>
        ) : null}
      </div>
      <Sections list={page.sections.filter((x) => x.type !== 'yd-main-product')} />
    </div>
  );
}

// ================= cart =================
export function Cart() {
  const { cart, layout } = useApp();
  const money = useMoney();
  const t = cart.data;
  const [code, setCode] = useState('');
  useEffect(() => { cart.refresh(); }, []);
  if (!t) return <div className="yd yd-cpage"><div className="yd-wrap" style={{ padding: 60 }}>Loading…</div></div>;
  const pct = t.freeOver ? Math.min(100, Math.round((t.subtotal / t.freeOver) * 100)) : 0;
  return (
    <div className="yd yd-cpage yd-cartpage"><div className="yd-wrap">
      <Crumbs items={[{ title: 'Your Cart' }]} />
      <div className="yd-cart-hero" style={{ '--yd-cart-hero': `url('${asset('yd-cart-banner.png')}')` }}><span className="yd-cart-hero-ic"><Icon name="cart" size={56} /></span><div><h1 className="yd-cart-title">Your Cart</h1><p>Review your items and proceed to checkout.</p></div></div>
      {t.errors.map((e, i) => <p className="yd-minmsg" key={i}>{e}</p>)}
      {!t.lines.length ? (
        <div className="yd-ccard yd-cart-empty"><span className="yd-srch-icon"><Icon name="cart" size={40} /></span><h2>Your cart is empty</h2><p>Looks like you haven't added anything yet. Explore our authentic Indian groceries and brands.</p><a className="yd-btn yd-btn-orange" href="/collections/all">Start Shopping <Icon name="arrow" size={20} /></a></div>
      ) : (
        <div className="yd-cart-layout">
          <div className="yd-cart-left">
            <div className="yd-ccard yd-ctable">
              <div className="yd-ctable-head"><span>Product</span><span>Price</span><span>Quantity</span><span>Total</span><span /></div>
              {t.lines.map((l) => {
                const off = l.compare && l.compare > l.unit ? Math.floor(((l.compare - l.unit) * 100) / l.compare) : 0;
                return (
                  <div className="yd-crow" key={l.variantId}>
                    <a className="yd-crow-img" href={`/products/${l.handle}`}><Img src={l.image} w={220} alt={l.title} /></a>
                    <div className="yd-crow-info"><a href={`/products/${l.handle}`} className="yd-crow-title">{l.title}</a>{l.variant ? <p className="yd-crow-meta">{l.variant}</p> : null}{l.available ? <span className="yd-instock"><Icon name="check" size={14} /> In Stock</span> : <span className="yd-outstock">Out of stock</span>}</div>
                    <div className="yd-crow-price"><b>{money(l.unit)}</b>{off ? <><s>{money(l.compare)}</s><em className="yd-offtag">{off}% OFF</em></> : null}</div>
                    <div className="yd-crow-qty"><div className="yd-qty yd-qty-cart"><button type="button" aria-label="Decrease quantity" onClick={() => cart.update(l.variantId, l.qty - 1)}><Icon name="minus" size={18} /></button><input type="number" min="0" value={l.qty} aria-label={`Quantity for ${l.title}`} onChange={(e) => cart.update(l.variantId, Number(e.target.value))} /><button type="button" aria-label="Increase quantity" onClick={() => cart.update(l.variantId, l.qty + 1)}><Icon name="plus" size={18} /></button></div></div>
                    <div className="yd-crow-total"><b>{money(l.total)}</b>{off ? <s>{money(l.compare * l.qty)}</s> : null}</div>
                    <button type="button" className="yd-crow-del" aria-label={`Remove ${l.title}`} onClick={() => cart.update(l.variantId, 0)}><Icon name="trash" size={22} /></button>
                  </div>
                );
              })}
            </div>
            <div className="yd-cart-links"><a href="/collections/all"><Icon name="arrowleft" size={18} /> Continue Shopping</a><button type="button" onClick={async () => { for (const l of t.lines) await cart.update(l.variantId, 0); }}><Icon name="trash" size={18} /> Clear Cart</button></div>
          </div>
          <aside className="yd-ccard yd-csum">
            <h2 className="yd-csum-title">Order Summary</h2>
            <dl className="yd-csum-rows">
              <div><dt>Subtotal ({t.count} {t.count === 1 ? 'item' : 'items'})</dt><dd>{money(t.subtotal)}</dd></div>
              {t.discount > 0 ? <div className="is-disc"><dt>Discount ({t.code})</dt><dd>− {money(t.discount)}</dd></div> : null}
              <div><dt>Shipping to {layout.ctx.countryName}</dt><dd>{t.shipping === 0 ? <span className="yd-free">FREE</span> : money(t.shipping)}</dd></div>
              {t.taxIncluded ? <div><dt>Incl. {t.taxLabel}</dt><dd>{money(t.tax)}</dd></div> : t.tax ? <div><dt>{t.taxLabel}</dt><dd>{money(t.tax)}</dd></div> : null}
            </dl>
            {t.freeOver > 0 ? <div className="yd-cship"><p><Icon name="truck" size={28} />{t.freeLeft > 0 ? <span><b>Free Shipping on orders above {money(t.freeOver)}</b> <small>Add {money(t.freeLeft)} more</small></span> : <span><b>🎉 You have unlocked FREE Shipping!</b></span>}</p><div className="yd-cship-bar"><i style={{ width: `${pct}%` }} /></div></div> : null}
            <div className="yd-cto"><label>Shipping to:</label><span className="yd-cto-sel"><Flag code={layout.ctx.country} size={24} /><select value={layout.ctx.country} onChange={async (e) => { await api('/country', { code: e.target.value }); location.reload(); }}>{layout.countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}</select><Icon name="chevron" size={16} /></span>
              {layout.regions?.length ? <span className="yd-cto-sel"><select aria-label="State" value={layout.ctx.region || ''} onChange={async (e) => { await api('/country', { code: layout.ctx.country, region: e.target.value }); location.reload(); }}><option value="">{layout.ctx.country === 'CA' ? 'Province…' : 'State…'}</option>{layout.regions.map((r) => <option key={r.code} value={r.code}>{r.name}</option>)}</select><Icon name="chevron" size={16} /></span> : null}</div>
            <div className="yd-cdisc"><label htmlFor="yd-cdisc">Have a Coupon Code?</label>
              <div className="yd-cdisc-row"><input id="yd-cdisc" type="text" placeholder="Enter coupon code" autoComplete="off" value={code} onChange={(e) => setCode(e.target.value)} /><button type="button" className="yd-btn yd-btn-orange yd-btn-square" onClick={() => cart.code(code)}>Apply</button></div>
              {t.codeMsg ? <p className="yd-cdisc-msg">{t.codeMsg}</p> : null}
              {t.code ? <div className="yd-cdisc-codes"><span><Icon name="tag" size={14} /> {t.code}<button type="button" aria-label="Remove code" onClick={() => cart.code('')}>×</button></span></div> : null}
            </div>
            <div className="yd-csum-total"><span>Total</span><b>{money(t.total)} {t.currency}</b></div>
            <a href={t.minLeft > 0 ? undefined : '/checkout'} aria-disabled={t.minLeft > 0} className={`yd-btn yd-btn-orange yd-btn-block yd-btn-square${t.minLeft > 0 ? ' is-disabled' : ''}`}><Icon name="lock" size={20} /> Proceed to Checkout <Icon name="arrow" size={20} /></a>
            <div className="yd-csum-trust"><span><Icon name="shield" size={28} /><b>Secure Checkout</b><small>SSL Encrypted</small></span><span><Icon name="returns" size={28} /><b>Easy Returns</b><small>Hassle-Free</small></span><span><Icon name="support" size={28} /><b>Dedicated Support</b><small>Quick Assistance</small></span></div>
          </aside>
        </div>
      )}
    </div></div>
  );
}

// ================= checkout =================
export function Checkout({ page }) {
  const { cart, layout } = useApp();
  const money = useMoney();
  const t = cart.data;
  const saved = page.addresses || [];
  const here = saved.filter((a) => a.country === layout.ctx.country);
  const first = here.find((a) => a.default) || here[0] || null;
  const fromAddr = (a) => ({ first_name: a.first_name || '', last_name: a.last_name || '', company: a.company || '', address1: a.address1 || '', address2: a.address2 || '', city: a.city || '', province: a.province || '', zip: a.zip || '', phone: a.phone || layout.customer?.phone || '' });
  const [f, setF] = useState({ email: layout.customer?.email || '', first_name: layout.customer?.first_name || '', last_name: layout.customer?.last_name || '', company: '', address1: '', address2: '', city: '', province: layout.ctx.region || '', zip: '', phone: layout.customer?.phone || '', ...(first ? fromAddr(first) : {}), country: layout.ctx.country, note: '', marketing: true });
  const [addrId, setAddrId] = useState(first ? first.id : '');
  useEffect(() => {
    // an address from another country was picked → the page reloaded in that country; fill it in now
    let id = ''; try { id = sessionStorage.getItem('yd-co-addr') || ''; sessionStorage.removeItem('yd-co-addr'); } catch {}
    const a = id && saved.find((x) => x.id === id && x.country === layout.ctx.country);
    if (a) { setF((v) => ({ ...v, ...fromAddr(a) })); setAddrId(a.id); }
  }, []);
  const pickAddr = async (e) => {
    const id = e.target.value; setAddrId(id);
    const a = saved.find((x) => x.id === id);
    if (!a) { setF({ ...f, first_name: '', last_name: '', company: '', address1: '', address2: '', city: '', province: '', zip: '' }); return; }
    if (a.country && a.country !== f.country && layout.countries.some((c) => c.code === a.country)) { try { sessionStorage.setItem('yd-co-addr', id); } catch {} await api('/country', { code: a.country }); location.reload(); return; }
    setF({ ...f, ...fromAddr(a) });
  };
  const pms = page.payMethods || [];
  const [pay, setPay] = useState(pms[0]?.id || '');
  const online = pms.length ? pay !== 'manual' : !!page.stripe;
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState('');
  useEffect(() => { cart.refresh(); }, []);
  useEffect(() => { if (t?.lines.length) track('InitiateCheckout', { value: t.total, currency: t.currency, num_items: t.count }); }, [!!t]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const changeCountry = async (e) => { const c = e.target.value; setF({ ...f, country: c }); await api('/country', { code: c }); location.reload(); };
  const regs = layout.regions || [];
  const regCode = (txt) => { const t = String(txt || '').trim().toLowerCase(); const r = regs.find((x) => x.code.toLowerCase() === t || x.name.toLowerCase() === t); return r ? r.code : ''; };
  const setRegion = async (code) => { await api('/country', { code: f.country, region: code }); cart.refresh(); };
  useEffect(() => { if (regs.length) { const c = regCode(f.province); if (c && c !== f.province) setF((v) => ({ ...v, province: c })); if (c && c !== layout.ctx.region) setRegion(c); } }, [f.province]);
  const onPlace = async (a) => {
    if (a.country && a.country !== f.country) {
      if (!layout.countries.some((c) => c.code === a.country)) { setErr('We do not ship to this country yet.'); return; }
      try { sessionStorage.setItem('yd-co-place', JSON.stringify(a)); } catch {}
      await api('/country', { code: a.country }); location.reload(); return;
    }
    setF((v) => ({ ...v, address1: a.address1 || v.address1, address2: a.address2 || v.address2, city: a.city || v.city, zip: a.zip || v.zip, province: regs.length ? (regCode(a.province) || regCode(a.provinceName) || v.province) : (a.provinceName || a.province || v.province) }));
  };
  useEffect(() => { try { const x = sessionStorage.getItem('yd-co-place'); if (x) { sessionStorage.removeItem('yd-co-place'); onPlace(JSON.parse(x)); } } catch {} }, []);
  const submit = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    const { email, note, marketing, ...address } = f;
    const r = await api('/checkout', { email, note, marketing, address, pay, eventId: eid(), vs: visitId().id });
    if (r.login) { location.href = r.login; return; }
    if (r.error) { setErr(r.error); setBusy(false); if (r.cart) cart.refresh(); return; }
    location.href = r.redirect;
  };
  if (page.needLogin && !layout.customer) return (
    <div className="yd yd-cpage"><div className="yd-wrap">
      <Crumbs items={[{ title: 'Cart', url: '/cart' }, { title: 'Checkout' }]} />
      <div className="yd-ccard yd-co-gate">
        <span className="yd-co-gate-ic"><Icon name="user" size={30} /></span>
        <h1>Sign in to check out</h1>
        <p>{(() => { const au = layout.auth || {}; const ways = [au.google ? 'Google' : '', au.phone ? 'your mobile number' : '', au.email ? 'your email' : ''].filter(Boolean); return `Sign in with ${ways.length ? ways.join(' or ') : 'your account'} – no password needed.`; })()} Your orders, tracking and saved addresses stay in your account.</p>
        <a className="yd-btn yd-btn-orange yd-btn-square" href="/account/login?return=/checkout"><Icon name="lock" size={18} /> Sign in &amp; continue</a>
        <a className="yd-co-gate-back" href="/cart">Back to cart</a>
      </div>
    </div></div>
  );
  if (!t) return <div className="yd yd-cpage"><div className="yd-wrap" style={{ padding: 60 }}>Loading…</div></div>;
  if (!t.lines.length) return <div className="yd yd-cpage"><div className="yd-wrap"><div className="yd-ccard yd-cart-empty" style={{ margin: '40px auto' }}><h2>Your cart is empty</h2><a className="yd-btn yd-btn-orange" href="/collections/all">Start Shopping</a></div></div></div>;
  return (
    <div className="yd yd-cpage yd-checkout"><div className="yd-wrap">
      <Crumbs items={[{ title: 'Cart', url: '/cart' }, { title: 'Checkout' }]} />
      <div className="hx-co-head">
        <span className="hx-sky" aria-hidden="true" />
        <div className="hx-co-title"><Icon name="cart" size={40} /><div><h1>Checkout</h1><p>Complete your order securely</p></div></div>
        <ol className="hx-steps">{['Cart', 'Information', 'Delivery', 'Payment', 'Confirmation'].map((x, i) => <li key={x} className={i === 0 ? 'is-done' : i === 1 ? 'is-on' : ''}><span>{i === 0 ? <Icon name="check" size={16} /> : i + 1}</span>{x}</li>)}</ol>
      </div>
      <form className="yd-cart-layout" onSubmit={submit}>
        <div className="yd-cart-left">
          <div className="yd-ccard yd-co-card">
            <h2 className="yd-csum-title"><Icon name="user" size={22} /> Contact</h2>
            {!layout.customer ? <p className="yd-co-login">Have an account? <a href="/account/login?return=/checkout">Sign in</a></p> : null}
            <label className="yd-co-f">Email *<input type="email" required autoComplete="email" value={f.email} onChange={set('email')} /></label>
            <label className="yd-co-chk"><input type="checkbox" checked={f.marketing} onChange={set('marketing')} /> Email me offers and news</label>
          </div>
          <div className="yd-ccard yd-co-card">
            <h2 className="yd-csum-title"><Icon name="truck" size={22} /> Delivery address</h2>
            {saved.length ? <label className="yd-co-f">Saved addresses<select value={addrId} onChange={pickAddr}>{saved.map((a) => <option key={a.id} value={a.id}>{[`${a.first_name} ${a.last_name}`.trim(), a.address1, a.city, a.zip, a.country].filter(Boolean).join(', ')}{a.default ? ' (default)' : ''}</option>)}<option value="">+ Use a new address</option></select></label> : null}
            <label className="yd-co-f">Country *<select value={f.country} onChange={changeCountry} autoComplete="country">{layout.countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}</select></label>
            <div className="yd-co-row"><label className="yd-co-f">First name *<input required autoComplete="given-name" value={f.first_name} onChange={set('first_name')} /></label><label className="yd-co-f">Last name *<input required autoComplete="family-name" value={f.last_name} onChange={set('last_name')} /></label></div>
            <label className="yd-co-f">Address *<AddressInput apiKey={layout.places?.key} country={f.country} onPick={onPlace} required autoComplete="address-line1" placeholder={layout.places ? 'Start typing your address…' : 'Street and house number'} value={f.address1} onChange={set('address1')} /></label>
            <label className="yd-co-f">Apartment, suite, etc. (optional)<input autoComplete="address-line2" value={f.address2} onChange={set('address2')} /></label>
            <div className="yd-co-row yd-co-row3"><label className="yd-co-f">Postal / ZIP code *<input required autoComplete="postal-code" value={f.zip} onChange={set('zip')} /></label><label className="yd-co-f">City *<input required autoComplete="address-level2" value={f.city} onChange={set('city')} /></label>{regs.length ? <label className="yd-co-f">{f.country === 'CA' ? 'Province' : 'State'} *<select required autoComplete="address-level1" value={regCode(f.province)} onChange={(e) => setF({ ...f, province: e.target.value })}><option value="">Choose…</option>{regs.map((r) => <option key={r.code} value={r.code}>{r.name}</option>)}</select></label> : <label className="yd-co-f">State / Province<input autoComplete="address-level1" value={f.province} onChange={set('province')} /></label>}</div>
            <label className="yd-co-f">Phone (for delivery updates)<input type="tel" autoComplete="tel" value={f.phone} onChange={set('phone')} /></label>
            <label className="yd-co-f">Order note (optional)<textarea rows="2" value={f.note} onChange={set('note')} /></label>
          </div>
          {t.methods?.length ? (
            <div className="yd-ccard yd-co-card">
              <h2 className="yd-csum-title"><Icon name="plane" size={22} /> Shipping method</h2>
              <div className="yd-ship-opts">{t.methods.map((m) => (
                <label key={m.id} className={`yd-ship-opt${t.method === m.id ? ' is-on' : ''}`}>
                  <input type="radio" name="ship" checked={t.method === m.id} onChange={async () => { await api('/cart/ship', { id: m.id }); cart.refresh(); }} />
                  <span><b>{m.name}</b><small>{[m.days, m.description].filter(Boolean).join(' · ')}</small></span>
                  <em>{m.price === 0 ? 'FREE' : money(m.price)}</em>
                </label>))}</div>
            </div>
          ) : null}
          <div className="yd-ccard yd-co-card">
            <h2 className="yd-csum-title"><Icon name="lock" size={22} /> Payment</h2>
            {pms.length > 1 ? <div className="yd-ship-opts yd-pay-opts">{pms.map((m) => (
              <label key={m.id} className={`yd-ship-opt${pay === m.id ? ' is-on' : ''}`}>
                <input type="radio" name="pay" checked={pay === m.id} onChange={() => setPay(m.id)} />
                <span><b>{m.label}</b>{m.note ? <small>{m.note}</small> : null}</span>
              </label>))}</div> : null}
            {pay === 'paypal' ? <p>After you click <b>Pay now</b> you go to PayPal to pay securely, then come back here.</p>
              : pay === 'klarna' ? <p>After you click <b>Pay now</b> you choose your Klarna plan on our secure payment page.</p>
              : online ? <p>After you click <b>Pay now</b> you go to our secure payment page (Stripe) – card, Apple Pay, Google Pay and local payment methods.</p>
              : <p>{page.manualText}</p>}
          </div>
        </div>
        <aside className="yd-ccard yd-csum">
          <h2 className="yd-csum-title">Order Summary</h2>
          <div className="yd-co-items">{t.lines.map((l) => <div className="yd-co-item" key={l.variantId}><span className="yd-co-img"><Img src={l.image} w={120} alt="" /><i>{l.qty}</i></span><span className="yd-co-name">{l.title}{l.variant ? <small>{l.variant}</small> : null}</span><b>{money(l.total)}</b></div>)}</div>
          <div className="yd-cdisc"><div className="yd-cdisc-row"><input type="text" placeholder="Discount code" value={code} onChange={(e) => setCode(e.target.value)} /><button type="button" className="yd-btn yd-btn-orange yd-btn-square" onClick={() => cart.code(code, f.email)}>Apply</button></div>{t.codeMsg ? <p className="yd-cdisc-msg">{t.codeMsg}</p> : null}{t.code ? <div className="yd-cdisc-codes"><span><Icon name="tag" size={14} /> {t.code}<button type="button" aria-label="Remove code" onClick={() => cart.code('')}>×</button></span></div> : null}</div>
          <dl className="yd-csum-rows">
            <div><dt>Subtotal</dt><dd>{money(t.subtotal)}</dd></div>
            {t.discount > 0 ? <div className="is-disc"><dt>Discount ({t.code})</dt><dd>− {money(t.discount)}</dd></div> : null}
            <div><dt>Shipping</dt><dd>{t.shipping === 0 ? <span className="yd-free">FREE</span> : money(t.shipping)}</dd></div>
            {!t.taxIncluded && t.tax ? <div><dt>{t.taxLabel}</dt><dd>{money(t.tax)}</dd></div> : null}
          </dl>
          <div className="yd-csum-total"><span>Total</span><b>{money(t.total)} {t.currency}</b></div>
          {t.taxIncluded && t.tax ? <p className="yd-co-tax">Including {money(t.tax)} {t.taxLabel}</p> : null}
          {err ? <p className="yd-minmsg">{err}</p> : null}
          <button type="submit" className="yd-btn yd-btn-orange yd-btn-block yd-btn-square" disabled={busy || t.minLeft > 0}><Icon name="lock" size={20} /> {busy ? 'Please wait…' : online ? `Pay now ${money(t.total)}` : 'Place order'}</button>
          <p className="yd-co-terms">By placing your order you agree to our <a href="/pages/terms-of-service">Terms</a> and <a href="/pages/privacy-policy">Privacy Policy</a>.</p>
        </aside>
      </form>
    </div></div>
  );
}

// ================= order (thank-you page + invoice) =================
// ---------- live tracking (our own page – courier names are removed on the server) ----------
const TRK_STEPS = ['Order placed', 'Shipped', 'In transit', 'Out for delivery', 'Delivered'];
const fmtWhen = (t) => {
  if (!t) return '';
  const d = new Date(/Z|[+-]\d\d:?\d\d$/.test(t) ? t : String(t).replace(' ', 'T') + 'Z');
  return Number.isNaN(d.getTime()) ? String(t) : d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
};
export function OrderTracking({ page }) {
  const o = page.order;
  const [list, setList] = useState(page.shipments || []);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState({});
  const [copied, setCopied] = useState('');
  const [ready, setReady] = useState(false); // dates in the visitor's own time zone, after hydration
  useEffect(() => { setReady(true); }, []);
  const when = (t) => (ready ? fmtWhen(t) : '');
  const refresh = async () => {
    setBusy(true);
    const r = await api('/track/refresh', { token: page.token });
    if (r.shipments) setList(r.shipments);
    setBusy(false);
  };
  if (!list.length) {
    // paid / processing, nothing shipped yet
    const pre = o.status === 'packed' ? 2 : o.status === 'processing' ? 1 : 0;
    const steps = ['Order confirmed', 'Processing', 'Packed', 'Shipped', 'Delivered'];
    return (
      <section className="yd-ccard yd-trk">
        <div className="yd-trk-head"><span className="yd-trk-ic"><Icon name="box" size={22} /></span><div><h2>{pre === 2 ? 'Your order is packed' : pre ? 'We are preparing your order' : 'Order confirmed'}</h2><p>You will get an e-mail with your tracking link as soon as your parcel ships.</p></div></div>
        <ol className="yd-trk-steps" style={{ '--n': steps.length }}>{steps.map((s, i) => <li key={s} className={i <= pre ? 'is-done' : ''}><i />{s}</li>)}</ol>
      </section>
    );
  }
  return (
    <>
      {list.map((sh, k) => {
        const evs = sh.events || [];
        const show = open[sh.id] ? evs : evs.slice(0, 4);
        const bad = ['delivery_failed', 'exception'].includes(sh.status);
        return (
          <section className={`yd-ccard yd-trk is-${sh.status}`} key={sh.id || k}>
            <div className="yd-trk-head">
              <span className="yd-trk-ic"><Icon name={sh.status === 'delivered' ? 'checkcircle' : bad ? 'info' : 'truck'} size={22} /></span>
              <div>
                <p className="yd-trk-kicker">{list.length > 1 ? `Parcel ${k + 1} of ${list.length}` : 'Your parcel'}</p>
                <h2>{sh.label}</h2>
                {sh.eta ? <p>Expected delivery: <b>{sh.eta}</b></p> : sh.status === 'delivered' && sh.delivered ? <p>Delivered on <b>{when(sh.delivered)}</b></p> : null}
              </div>
              {sh.number ? <button type="button" className="yd-trk-no" onClick={() => { navigator.clipboard?.writeText(sh.number); setCopied(sh.number); setTimeout(() => setCopied(''), 1500); }} title="Copy tracking number"><small>Tracking no.</small><b>{sh.number}</b><span>{copied === sh.number ? 'Copied' : <Icon name="copy" size={14} />}</span></button> : null}
            </div>
            <ol className="yd-trk-steps" style={{ '--n': TRK_STEPS.length }}>{TRK_STEPS.map((s, i) => <li key={s} className={i <= sh.stage ? 'is-done' : ''}><i />{s}</li>)}</ol>
            {evs.length ? (
              <ul className="yd-trk-events">
                {show.map((e, i) => <li key={i} className={i === 0 ? 'is-last' : ''}><span className="yd-trk-dot" /><div><b>{e.d}</b><small>{when(e.t)}{e.l ? `${ready ? ' · ' : ''}${e.l}` : ''}</small></div></li>)}
              </ul>
            ) : <p className="yd-trk-empty">Tracking updates will appear here within a few hours of dispatch.</p>}
            <div className="yd-trk-foot">
              {evs.length > 4 ? <button type="button" className="yd-trk-link" onClick={() => setOpen({ ...open, [sh.id]: !open[sh.id] })}>{open[sh.id] ? 'Show less' : `Show all ${evs.length} updates`}</button> : <span />}
              <span className="yd-trk-upd">{sh.updated && ready ? `Updated ${when(sh.updated)}` : ''}{sh.status !== 'delivered' ? <button type="button" className="yd-trk-link" disabled={busy} onClick={refresh}>{busy ? 'Refreshing…' : 'Refresh'}</button> : null}</span>
            </div>
          </section>
        );
      })}
    </>
  );
}

export function Order({ page }) {
  const o = page.order;
  const ctx = { symbol: o.symbol, decimals: o.decimals };
  const m = (v) => `${ctx.symbol}${Number(v).toFixed(ctx.decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
  const a = o.address || {};
  const unpaid = o.paymentStatus !== 'paid' && o.paymentStatus !== 'partially_refunded' && o.paymentStatus !== 'refunded' && o.paymentStatus !== 'cod';
  useEffect(() => { if (page.paidParam && o.paymentStatus === 'paid') track('Purchase', { value: o.total, currency: o.currency }, `Purchase-${o.number}`); }, []);
  const at = SALE.indexOf(o.status);
  const closed = ['cancelled', 'refunded', 'failed'].includes(o.status);
  return (
    <div className="yd yd-cpage yd-orderpage"><div className="yd-wrap">
      <Crumbs items={[{ title: `Order ${o.number}` }]} />
      <div className="yd-ccard yd-thanks">
        <span className="yd-thanks-ic"><Icon name={closed || unpaid ? 'info' : 'checkcircle'} size={46} /></span>
        <div><h1>{o.status === 'failed' ? 'The payment did not go through' : o.status === 'cancelled' ? 'This order was cancelled' : o.status === 'refunded' ? 'This order was refunded' : o.status === 'pending' ? (page.paidParam ? 'Thank you! We are confirming your payment…' : 'Your order is waiting for payment') : o.status === 'new' ? 'Thank you! Your order is saved' : 'Thank you for your order!'}</h1>
          <p>Order <b>{o.number}</b> · {o.createdAt?.slice(0, 10)} · <span className={`yd-ostatus is-${o.status}`}>{o.statusLabel}</span>{o.paymentStatus && (PAYMENT_STATUSES[o.paymentStatus] || '') !== o.statusLabel ? <> · <span className={`yd-ostatus is-pay-${o.paymentStatus}`}>{PAYMENT_STATUSES[o.paymentStatus] || o.paymentStatus}</span></> : null}</p>
          {unpaid && o.method === 'manual' && !closed ? <p className="yd-co-tax">{page.manualText}</p> : null}
          {o.status === 'failed' ? <p className="yd-co-tax">Nothing was charged. You can place the order again any time.</p> : null}
          {o.status === 'pending' && page.paidParam ? <p className="yd-co-tax">This page updates in a few seconds. <a href="" onClick={(e) => { e.preventDefault(); location.reload(); }}>Refresh</a></p> : null}
        </div>
      </div>
      {at > -1 || page.shipments?.length ? <OrderTracking page={page} /> : null}
      <div className="yd-cart-layout">
        <div className="yd-ccard yd-ctable">
          {page.items.map((i, k) => <div className="yd-crow" key={k}><span className="yd-crow-img"><Img src={i.image} w={160} alt="" /></span><div className="yd-crow-info"><b className="yd-crow-title">{i.title}</b>{i.variant_title ? <p className="yd-crow-meta">{i.variant_title}</p> : null}</div><div className="yd-crow-price">{i.qty} × {m(i.price)}</div><div className="yd-crow-total"><b>{m(i.total)}</b></div></div>)}
        </div>
        <aside className="yd-ccard yd-csum">
          <h2 className="yd-csum-title">Summary</h2>
          <dl className="yd-csum-rows"><div><dt>Subtotal</dt><dd>{m(o.subtotal)}</dd></div>{o.discount ? <div className="is-disc"><dt>Discount {o.code}</dt><dd>− {m(o.discount)}</dd></div> : null}<div><dt>Shipping</dt><dd>{m(o.shipping)}</dd></div>{!o.taxIncluded && o.tax ? <div><dt>Tax</dt><dd>{m(o.tax)}</dd></div> : null}</dl>
          <div className="yd-csum-total"><span>Total</span><b>{m(o.total)} {o.currency}</b></div>{o.taxIncluded && o.tax ? <p className="yd-co-tax">Including {m(o.tax)} tax</p> : null}
          <h3>Delivery address</h3><p>{a.first_name} {a.last_name}<br />{a.address1}{a.address2 ? <>, {a.address2}</> : null}<br />{a.zip} {a.city} {a.province}<br />{a.country_name || o.country}</p>
          <div className="yd-inv-btns">
            <a className="yd-btn yd-btn-block" href={`/invoice/${page.token}`} target="_blank" rel="noopener">{o.invoice ? 'View invoice' : 'View order summary'}</a>
            <a className="yd-btn yd-btn-block yd-btn-ghost" href={`/invoice/${page.token}.pdf?dl=1`}>Download PDF</a>
          </div>
        </aside>
      </div>
    </div></div>
  );
}

// ================= account =================
export function Account({ page }) {
  const { layout, navigate, query } = useApp();
  const [mode, setMode] = useState(page.mode === 'register' ? 'register' : page.mode === 'home' ? 'home' : 'login');
  const [f, setF] = useState({ email: '', password: '', first_name: '', last_name: '', marketing: true });
  const [msg, setMsg] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setMsg('');
    if (mode === 'forgot') { const r = await api('/account/forgot', { email: f.email }); setMsg(r.error || r.message); return; }
    const r = await api(`/account/${mode}`, f);
    if (r.error) return setMsg(r.error);
    location.href = query.return && query.return.startsWith('/') && !query.return.startsWith('//') ? query.return : '/account';
  };
  if (layout.customer && mode === 'home') {
    return (
      <div className="yd yd-cpage yd-accountpage"><div className="yd-wrap">
        <Crumbs items={[{ title: 'My Account' }]} />
        <div className="yd-ccard yd-acc-head"><h1>Hello, {layout.customer.name}</h1><p>{layout.customer.email}</p><button className="yd-btn" type="button" onClick={async () => { await api('/account/logout', {}); location.href = '/'; }}>Logout</button></div>
        <div className="yd-ccard" id="orders"><h2 className="yd-csum-title">My Orders</h2>
          {!page.orders.length ? <p>No orders yet. <a href="/collections/all">Start shopping</a></p> : (
            <table className="yd-otable"><thead><tr><th>Order</th><th>Date</th><th>Status</th><th>Total</th></tr></thead><tbody>{page.orders.map((o) => <tr key={o.number}><td><a href={`/orders/${o.token}`}>{o.number}</a></td><td>{o.created_at.slice(0, 10)}</td><td><span className={`yd-ostatus is-${o.status}`}>{o.statusLabel}</span></td><td>{o.currency} {Number(o.total).toFixed(2)}</td></tr>)}</tbody></table>
          )}
        </div>
      </div></div>
    );
  }
  return (
    <div className="yd yd-cpage yd-accountpage"><div className="yd-wrap">
      <Crumbs items={[{ title: 'Account' }]} />
      <div className="yd-ccard yd-auth">
        <div className="yd-auth-tabs"><button type="button" className={mode === 'login' ? 'is-on' : ''} onClick={() => setMode('login')}>Sign In</button><button type="button" className={mode === 'register' ? 'is-on' : ''} onClick={() => setMode('register')}>Create Account</button></div>
        <form onSubmit={submit} className="yd-auth-form">
          {mode === 'register' ? <div className="yd-co-row"><label className="yd-co-f">First name<input value={f.first_name} onChange={set('first_name')} autoComplete="given-name" /></label><label className="yd-co-f">Last name<input value={f.last_name} onChange={set('last_name')} autoComplete="family-name" /></label></div> : null}
          <label className="yd-co-f">Email<input type="email" required value={f.email} onChange={set('email')} autoComplete="email" /></label>
          {mode !== 'forgot' ? <label className="yd-co-f">Password{mode === 'register' ? ' (8+ characters)' : ''}<input type="password" required minLength={mode === 'register' ? 8 : undefined} value={f.password} onChange={set('password')} autoComplete={mode === 'register' ? 'new-password' : 'current-password'} /></label> : null}
          {mode === 'register' ? <label className="yd-co-chk"><input type="checkbox" checked={f.marketing} onChange={set('marketing')} /> Send me offers (10% off your first order with WELCOME10)</label> : null}
          {msg ? <p className="yd-minmsg">{msg}</p> : null}
          <button className="yd-btn yd-btn-orange yd-btn-block yd-btn-square" type="submit">{mode === 'login' ? 'Sign In' : mode === 'register' ? 'Create Account' : 'Send new password'}</button>
          {mode === 'login' ? <p className="yd-co-login"><a href="#" onClick={(e) => { e.preventDefault(); setMode('forgot'); }}>Forgot password?</a></p> : null}
        </form>
      </div>
    </div></div>
  );
}

// ================= content pages =================
export function Page({ page }) {
  if (page.page.template === 'sections' && page.sections.length) return <Sections list={page.sections} />;
  return (
    <div className="yd yd-cpage yd-policy"><div className="yd-wrap">
      <Crumbs items={[{ title: page.page.title }]} />
      {(() => { const t = page.page.title || ''; const fk = t.length > 32 ? '.5' : t.length > 24 ? '.64' : t.length > 18 ? '.8' : '1'; return (
        <section className="yd ypb2 ypb2-tile ypb2-k-policies" style={{ '--fk': fk }} aria-label={t}>
          <div className="ypb2-box">
            <picture className="ypb2-bg"><img src={asset('yd-pbg-policies.jpg')} alt="" width="1670" height="286" fetchpriority="high" /></picture>
            <a className="ypb2-logo" href="/" aria-label="Home" />
            <div className="ypb2-text"><h1 className="ypb2-h">{t}</h1></div>
          </div>
        </section>); })()}
      <div className="yd-ccard yd-rte yd-page-body"><Html html={page.page.body} /></div>
    </div></div>
  );
}

export function Wishlist() {
  const { wishlist } = useApp();
  const [items, setItems] = useState(null);
  useEffect(() => {
    (async () => {
      const out = [];
      for (const h of wishlist.list) { const r = await api(`/page?path=/products/${encodeURIComponent(h)}`); if (r.product) { const v = r.variants.find((x) => x.id === r.selected) || r.variants[0]; out.push({ id: r.product.id, handle: h, title: r.product.title, image: r.product.images[0]?.url, price: v.price, compare: v.compare, variantId: v.id, available: v.available }); } }
      setItems(out);
    })();
  }, [wishlist.list.join(',')]);
  return (
    <div className="yd yd-cpage"><div className="yd-wrap">
      <Crumbs items={[{ title: 'My Wishlist' }]} />
      <SecHead title="My Wishlist" align="center" />
      {!items ? <p>Loading…</p> : !items.length ? <div className="yd-ccard yd-cart-empty"><h2>Your wishlist is empty</h2><a className="yd-btn yd-btn-orange" href="/collections/all">Start Shopping</a></div> : <div className="yd-plp-grid">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div>}
    </div></div>
  );
}

export const NotFound = () => (
  <div className="yd yd-cpage"><div className="yd-wrap" style={{ textAlign: 'center', padding: '60px 0' }}>
    <h1 className="yd-sechead-title">Page not found</h1><p>The page you are looking for doesn't exist or has moved.</p>
    <p><a className="yd-btn yd-btn-orange" href="/">Back to home</a> <a className="yd-btn" href="/collections/all">Shop all products</a></p>
  </div></div>
);
