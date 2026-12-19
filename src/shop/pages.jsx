// Page templates: home, collection, product, brands, search, cart, checkout, account, order, content pages.
import React, { useEffect, useMemo, useState } from 'react';
import { AddressInput } from './places.jsx';
import { Icon, Flag, Mark, Html, nl2br, Img, SecHead, Slider, ProductCard, Crumbs, Stars, asset, pic, imgUrl, useApp, useMoney, api, track, eid, visitId } from './ui.jsx';
import { Sections, Section, PayIcons, DsHero, DsPromos } from './sections.jsx';
import { convert } from '../shared/price.js';
import { SALE, PAYMENT_STATUSES } from '../shared/order-status.js';

const HL_ICON = [[/wheat|grain|atta|flour|rice/i, 'wheat'], [/preserv|chemical|additive|artificial|paraben/i, 'flask'], [/fib|natural|herbal|organic|ayur|veg|plant/i, 'leaf'], [/trust|brand|genuine|authentic|quality/i, 'checkcircle']];
const hlIcon = (t, ic, i) => (HL_ICON.find(([r]) => r.test(t || '')) || [0, ''])[1] || ic || ['shield', 'leaf', 'wheat', 'checkcircle'][i % 4];

// ================= home =================
// home page in the DesiStore Europe layout: hero, promos, categories, today's deals, brands
const HOME_ORDER = ['yd-categories', 'yd-products', 'yd-brands'];
export const Home = ({ page }) => {
  const all = page.sections || [];
  const list = [];
  HOME_ORDER.forEach((t) => { const sec = all.find((x) => x.type === t); if (sec) list.push(t === 'yd-products' ? { ...sec, settings: { ...sec.settings, heading: "Today's Top Deals", hx_deal: true } } : sec); });
  const promos = all.find((x) => x.type === 'yd-promo-banners');
  const hero = all.find((x) => x.type === 'yd-hero-banners');
  return <><DsHero link={hero?.blocks?.[0]?.settings?.link} /><DsPromos blocks={promos?.blocks || []} /><Sections list={list} /></>;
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
        <div className="yd-filters-head"><b>{!s.filters_title || /^filters?$/i.test(s.filters_title) ? 'Filter Products' : s.filters_title}</b>{any ? <a className="ys-clearall" href={base} onClick={(e) => { e.preventDefault(); go({ brand: '', min: '', max: '', stock: '', tag: '' }); }}>Clear All</a> : <span className="ys-clearall is-off">Clear All</span>}<button type="button" onClick={() => setOpen(false)} aria-label="Close"><Icon name="close" size={24} /></button></div>
        <div className="yd-filters-form">
          {extraCats}
          {!hideBrands && list.facets.brands.length ? (
            <details className="yd-fgroup" open><summary>{s.brand_title || 'Brand'} <Icon name="chevron" size={18} /></summary>
              <label className="yd-fsearch"><Icon name="search" size={16} /><input type="text" placeholder={`Search ${(s.brand_title || 'brand').toLowerCase()}...`} value={bq} onChange={(e) => setBq(e.target.value)} /></label>
              <ul className="yd-fl">{brands.map((b, i) => (i < n || more.b || bq || f.brand.includes(b.handle)) && <li key={b.handle}><label className={`yd-check${f.brand.includes(b.handle) ? ' is-on' : ''}`}><input type="checkbox" checked={f.brand.includes(b.handle)} onChange={() => toggleBrand(b.handle)} /><i /><span className="yd-check-t">{b.name}</span><em>({b.n})</em></label></li>)}</ul>
              {brands.length > n && !bq ? <button type="button" className={`yd-more${more.b ? ' is-open' : ''}`} onClick={() => setMore({ ...more, b: !more.b })}><span>{more.b ? 'View Less' : 'View More'}</span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg></button> : null}
            </details>
          ) : null}
          <details className="yd-fgroup" open><summary>{!s.price_title || /price range/i.test(s.price_title) ? 'Price' : s.price_title} <Icon name="chevron" size={18} /></summary>
            <div className="yd-range">
              <div className="yd-range-track"><span style={{ left: `${(range[0] / max) * 100}%`, right: `${100 - (range[1] / max) * 100}%` }} />
                <input type="range" min="0" max={max} step="1" value={range[0]} aria-label="Min price" onChange={(e) => setRange([Math.min(+e.target.value, range[1]), range[1]])} onMouseUp={() => go({ min: range[0] > 0 ? range[0] : '' })} onTouchEnd={() => go({ min: range[0] > 0 ? range[0] : '' })} onKeyUp={() => go({ min: range[0] > 0 ? range[0] : '' })} />
                <input type="range" min="0" max={max} step="1" value={range[1]} aria-label="Max price" onChange={(e) => setRange([range[0], Math.max(+e.target.value, range[0])])} onMouseUp={() => go({ max: range[1] < max ? range[1] : '' })} onTouchEnd={() => go({ max: range[1] < max ? range[1] : '' })} onKeyUp={() => go({ max: range[1] < max ? range[1] : '' })} />
              </div>
              <div className="yd-range-vals"><span>{money(range[0]).replace(/[.,]00$/, '')}</span><span>{money(range[1]).replace(/[.,]00$/, '')}<i>{range[1] >= max ? '+' : ''}</i></span></div>
            </div>
          </details>
          <details className="yd-fgroup" open><summary>{s.avail_title || 'Availability'} <Icon name="chevron" size={18} /></summary>
            <ul className="yd-fl"><li><label className={`yd-check${f.stock ? ' is-on' : ''}`}><input type="checkbox" checked={!!f.stock} onChange={() => go({ stock: f.stock ? '' : '1' })} /><i /><span className="yd-check-t">In stock</span><em>({list.facets.inStock})</em></label></li></ul>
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
          <h2 className="ys-toolbar-title">{title} <small>({list.total.toLocaleString('en-US')})</small></h2>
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
        <section className="dx-bhero">
          <div className="dx-bhero-logo">{b.logo ? <Img src={b.logo} w={400} alt={b.name} loading="eager" /> : <b className="ds-bname">{b.name}</b>}</div>
          <div className="dx-bhero-text">
            <h1>{b.name}</h1>
            {d.hero_text || b.description || b.tagline ? <p>{d.hero_text || (b.description ? b.description.split(' ').slice(0, 42).join(' ') : b.tagline)}</p> : null}
            <ul className="dx-bhero-feats">{(points.length >= 2 ? points.map((x, i) => [['leaf', 'plant', 'checkcircle', 'award'][i], x.t]) : [['leaf', 'Authentic Products'], ['shield', 'Quality Assured'], ['checkcircle', 'Trusted Indian Brand'], ['truck', 'Fast Delivery']]).slice(0, 4).map(([ic, t], i) => <li key={i}><Icon name={ic} size={34} /><span>{t}</span></li>)}</ul>
          </div>
          {b.banner ? <div className="dx-bhero-img"><Img src={b.banner} w={900} alt="" loading="eager" /></div> : null}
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

const LETTERS = ['All', '#', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
export function Brands({ page }) {
  const { layout } = useApp();
  const all = [...(page.brands || [])].sort((a, b) => (b.logo ? 1 : 0) - (a.logo ? 1 : 0) || a.name.localeCompare(b.name));
  const [q, setQ] = useState('');
  const [letter, setLetter] = useState('All');
  const [cats, setCats] = useState([]);
  const [sel, setSel] = useState(() => ([...all].sort((a, b) => (b.product_count || 0) - (a.product_count || 0) || (b.logo ? 1 : 0) - (a.logo ? 1 : 0))[0] || {}).handle || '');
  const [sort, setSort] = useState('best-selling');
  const [data, setData] = useState(null);
  const [view, setView] = useState('grid');
  const railRef = React.useRef(null);
  const list = all.filter((b) => (!q || b.name.toLowerCase().includes(q.toLowerCase()))
    && (letter === 'All' || (letter === '#' ? !/^[a-z]/i.test(b.name) : b.name.toUpperCase().startsWith(letter)))
    && (!cats.length || b.cats?.some((c) => cats.includes(c))));
  useEffect(() => {
    if (!sel) return;
    let live = true; setData(null);
    api(`/page?path=${encodeURIComponent(`/pages/brand/${sel}`)}&sort=${sort}`).then((r) => { if (live) setData(r); });
    return () => { live = false; };
  }, [sel, sort]);
  const b = data?.brand;
  const prods = data?.list?.items || [];
  const total = data?.list?.total ?? prods.length;
  const scroll = (d) => railRef.current && railRef.current.scrollBy({ left: d * 600, behavior: 'smooth' });
  const toggleCat = (id) => setCats(cats.includes(id) ? cats.filter((x) => x !== id) : [...cats, id]);
  return (
    <div className="ds-brands">
      <div className="ds-wrap">
        <div className="ds-bhero"><img src={asset('ds-brands-hero.webp')} alt="Shop by Brand – your favourite Indian & global brands in Europe" width="1503" height="199" /></div>
        <nav className="ds-crumbs" aria-label="Breadcrumb"><a href="/">Home</a><Icon name="chevron" size={12} /><span>Brands</span></nav>
        <div className="ds-bgrid">
          <aside className="ds-bside">
            <div className="ds-card">
              <h2 className="ds-side-title">Find Your Brand</h2>
              <label className="ds-input-ic"><Icon name="search" size={18} /><input type="text" placeholder="Search brands..." value={q} onChange={(e) => setQ(e.target.value)} /></label>
              <button type="button" className={`ds-bside-all${!cats.length && letter === 'All' && !q ? ' is-on' : ''}`} onClick={() => { setCats([]); setLetter('All'); setQ(''); }}><Icon name="grid" size={20} /> All Brands ({all.length})</button>
            </div>
            {page.btops?.length ? (
              <div className="ds-card">
                <div className="ds-side-head"><h2 className="ds-side-title">Filter Brands</h2>{cats.length ? <button type="button" onClick={() => setCats([])}>Clear All</button> : null}</div>
                <p className="ds-side-sub">Category</p>
                {page.btops.map((t) => <label className="ds-check" key={t.id}><input type="checkbox" checked={cats.includes(t.id)} onChange={() => toggleCat(t.id)} /><span>{t.title} ({t.n})</span></label>)}
              </div>
            ) : null}
          </aside>
          <section className="ds-bmain">
            <div className="ds-bmain-head"><h2>Browse Brands</h2><span>{list.length} Brands Available</span></div>
            <div className="ds-letters">{LETTERS.map((l) => <button type="button" key={l} className={letter === l ? 'is-on' : ''} onClick={() => setLetter(l)}>{l}</button>)}</div>
            <div className="ds-brail-wrap">
              <button type="button" className="ds-rail-btn prev" aria-label="Previous brands" onClick={() => scroll(-1)}><Icon name="chevron" size={18} /></button>
              <div className="ds-brail" ref={railRef}>
                {list.length ? list.map((x) => <button type="button" key={x.handle} className={`ds-blogo${x.handle === sel ? ' is-on' : ''}`} title={x.name} onClick={() => setSel(x.handle)}>{x.logo ? <Img src={x.logo} w={240} alt={x.name} /> : <span>{x.name}</span>}</button>) : <p className="ds-empty">No brands match your search.</p>}
              </div>
              <button type="button" className="ds-rail-btn next" aria-label="More brands" onClick={() => scroll(1)}><Icon name="chevron" size={18} /></button>
            </div>
            {sel ? (
              <>
                <div className="ds-bstrip">
                  <a className="ds-bstrip-logo" href={`/pages/brand/${sel}`}>{b?.logo ? <Img src={b.logo} w={300} alt={b.name} /> : <b>{b?.name || ''}</b>}</a>
                  <div className="ds-bstrip-text"><h3>{b?.name || '…'}</h3><p>{b?.tagline || (b?.description ? (() => { const d = String(b.description).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); return d.length > 120 ? `${d.slice(0, 117).replace(/\s\S*$/, '')}…` : d; })() : `Genuine ${b?.name || ''} products, delivered across Europe`)}</p></div>
                  <ul className="ds-bstrip-feats"><li><Icon name="checkcircle" size={26} />100%<br />Authentic</li><li><Icon name="award" size={26} />Quality<br />Assured</li><li><Icon name="truck" size={26} />Fast Europe<br />Delivery</li></ul>
                </div>
                <div className="ds-plist-head">
                  <h2>{b?.name || ''} Products <small>({total})</small></h2>
                  <div className="ds-plist-tools">
                    <label className="ds-sort"><span>Sort By:</span><select value={sort} onChange={(e) => setSort(e.target.value)}><option value="best-selling">Popularity</option><option value="created-descending">Newest</option><option value="price-ascending">Price: Low to High</option><option value="price-descending">Price: High to Low</option><option value="title-ascending">Name: A–Z</option></select></label>
                    <div className="ds-views"><button type="button" className={view === 'grid' ? 'is-on' : ''} aria-label="Grid view" onClick={() => setView('grid')}><Icon name="grid" size={18} /></button><button type="button" className={view === 'list' ? 'is-on' : ''} aria-label="List view" onClick={() => setView('list')}><Icon name="menu" size={18} /></button></div>
                  </div>
                </div>
                <div className={`ds-pgrid${view === 'list' ? ' is-list' : ''}`}>
                  {!data ? <p className="ds-empty">Loading…</p> : prods.length ? prods.slice(0, 12).map((p) => <ProductCard key={p.id} p={p} stock layout={view === 'list' ? 'row' : undefined} />) : <p className="ds-empty">No products from this brand yet.</p>}
                </div>
                {total > 12 ? <div className="ds-more"><a href={`/pages/brand/${sel}`}>View all {total} {b?.name} products <Icon name="arrow" size={16} /></a></div> : null}
              </>
            ) : null}
          </section>
        </div>
      </div>
    </div>
  );
}

// ================= product =================

function deliveryWhen(ctx) {
  const n = String(ctx.deliveryDays || '').match(/(\d+)\D+(\d+)?/);
  if (!n) return ctx.deliveryDays || 'Fast delivery across Europe';
  const add = (d) => { const t = new Date(); let k = 0; while (k < d) { t.setDate(t.getDate() + 1); if (t.getDay() % 6) k += 1; } return t.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); };
  const a = Number(n[1]), b = Number(n[2] || n[1]);
  return a === b ? <>Get it by <b>{add(a)}</b></> : <>Get it by <b>{add(a)} – {add(b)}</b></>;
}
const lines = (t) => String(t || '').split('\n').map((x) => x.trim()).filter(Boolean);

function WriteReview({ p, startOpen }) {
  const { layout } = useApp();
  const [open, setOpen] = useState(!!startOpen);
  const [f, setF] = useState({ rating: 0, hover: 0, title: '', body: '' });
  const [st, setSt] = useState({ busy: false, err: '', done: false });
  const back = `/products/${p.handle}?review=1#ds-tabs`;
  if (!layout.customer) {
    return <div className="ds-wrev-cta"><div><b>Share your experience</b><span>Sign in to write a review for this product.</span></div><a className="ds-wrev-btn" href={`/account/login?return=${encodeURIComponent(back)}`}><Icon name="edit" size={18} /> Write a Review</a></div>;
  }
  if (st.done) return <div className="ds-wrev-ok"><Icon name="checkcircle" size={22} /><div><b>Thank you for your review!</b><span>It will appear here after our team checks it.</span></div></div>;
  if (!open) return <div className="ds-wrev-cta"><div><b>Share your experience</b><span>Help other customers by reviewing this product.</span></div><button type="button" className="ds-wrev-btn" onClick={() => setOpen(true)}><Icon name="edit" size={18} /> Write a Review</button></div>;
  const submit = async (e) => {
    e.preventDefault();
    if (!f.rating) return setSt({ ...st, err: 'Please choose a star rating.' });
    if (f.body.trim().length < 5) return setSt({ ...st, err: 'Please write a few words about the product.' });
    setSt({ busy: true, err: '', done: false });
    const r = await api('/account/review', { product_id: p.id, rating: f.rating, title: f.title, body: f.body });
    setSt(r.error ? { busy: false, err: r.error, done: false } : { busy: false, err: '', done: true });
  };
  const show = f.hover || f.rating;
  return (
    <form className="ds-wrev" onSubmit={submit}>
      <div className="ds-wrev-head"><h3>Write a Review</h3><button type="button" aria-label="Close" onClick={() => setOpen(false)}><Icon name="close" size={20} /></button></div>
      <p className="ds-wrev-as">Reviewing as <b>{layout.customer.name || layout.customer.email}</b></p>
      <label className="ds-lbl">Your Rating *</label>
      <div className="ds-wrev-stars" onMouseLeave={() => setF({ ...f, hover: 0 })} role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((n) => <button type="button" key={n} role="radio" aria-checked={f.rating === n} aria-label={`${n} star${n > 1 ? 's' : ''}`} className={n <= show ? 'is-on' : ''} onMouseEnter={() => setF({ ...f, hover: n })} onClick={() => setF({ ...f, rating: n })}><Icon name="star" size={30} /></button>)}
        <span>{['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'][show]}</span>
      </div>
      <label className="ds-lbl" htmlFor="ds-wrev-title">Review Title</label>
      <input id="ds-wrev-title" className="ds-input" maxLength={150} placeholder="e.g. Tastes just like home" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
      <label className="ds-lbl" htmlFor="ds-wrev-body">Your Review *</label>
      <textarea id="ds-wrev-body" className="ds-input" rows={4} maxLength={3000} placeholder="What did you like or dislike? How did you use it?" value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} />
      {st.err ? <p className="ds-err">{st.err}</p> : null}
      <div className="ds-wrev-foot"><button type="submit" className="ds-btn-orange" disabled={st.busy}>{st.busy ? 'Sending…' : 'Submit Review'}</button><button type="button" className="ds-wrev-cancel" onClick={() => setOpen(false)}>Cancel</button></div>
    </form>
  );
}

export function Product({ page }) {
  const { cart, layout, wishlist, query } = useApp();
  const money = useMoney();
  const p = page.product;
  const wantReview = query?.review === '1';
  const main = page.sections.find((x) => x.type === 'yd-main-product') || { settings: {}, blocks: [] };
  const s = main.settings, blocks = main.blocks;
  const [vid, setVid] = useState(page.selected);
  const [qty, setQty] = useState(1);
  const [img, setImg] = useState(0);
  const [tab, setTab] = useState(wantReview ? 'rev' : 'desc');
  const [busy, setBusy] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [alertBox, setAlertBox] = useState({ open: false, email: layout.customer?.email || '', done: false, err: '' });
  const [shared, setShared] = useState(false);
  const v = page.variants.find((x) => x.id === vid) || page.variants[0];
  const images = p.images.length ? p.images : [{ url: '', alt: p.title }];
  const off = v.compare && v.compare > v.price ? Math.round(((v.compare - v.price) * 100) / v.compare) : 0;
  const info = p.info || {};
  const single = (p.optionNames || []).length <= 1;
  const ctx = layout.ctx;
  useEffect(() => { track('ViewContent', { content_ids: [String(p.id)], content_type: 'product', content_name: p.title, value: v.price, currency: ctx.currency }); }, [p.id]);
  useEffect(() => { if (v.image) { const i = images.findIndex((x) => x.url === v.image); if (i > -1) setImg(i); } }, [vid]);
  useEffect(() => { if (!zoom) return; const k = (e) => e.key === 'Escape' && setZoom(false); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [zoom]);
  const selectOpt = (oi, value) => {
    const want = [...(v.options || [])]; want[oi] = value;
    const m = page.variants.find((x) => x.options.every((o, k) => o === want[k])) || page.variants.find((x) => x.options[oi] === value);
    if (m) { setVid(m.id); try { history.replaceState(history.state, '', `?variant=${m.id}`); } catch { /* */ } }
  };
  const add = async (now) => { setBusy(true); await cart.add(v.id, qty, { id: p.id, title: p.title, price: v.price }, !now); setBusy(false); if (now) location.href = '/checkout'; };
  const share = async () => { const url = location.href.split('?')[0]; try { if (navigator.share) await navigator.share({ title: p.title, url }); else { await navigator.clipboard.writeText(url); setShared(true); setTimeout(() => setShared(false), 2000); } } catch { /* cancelled */ } };
  const priceAlert = async (e) => { e.preventDefault(); const r = await api('/newsletter', { email: alertBox.email, source: `price-alert:${p.handle}`.slice(0, 40) }); setAlertBox(r.error ? { ...alertBox, err: r.error } : { ...alertBox, done: true, err: '' }); };
  const hl = info.highlights ? info.highlights.split('\n').map((l) => l.split('|').map((x) => x.trim())).filter((x) => x[0]) : blocks.filter((b) => b.type === 'highlight').map((b) => [b.settings.title, b.settings.text, b.settings.icon]);
  const reviews = info.reviews ? info.reviews.split('\n').map((l) => l.split('|').map((x) => x.trim())).filter((x) => x[0]) : [];
  const qa = info.qa ? info.qa.split('\n').map((l) => l.split('|').map((x) => x.trim())).filter((x) => x[0] && x[1]) : [];
  const kp = lines(info.key_points);
  const tabs = [['desc', 'Description'], (info.ingredients || info.allergens) && ['ing', 'Ingredients'], info.nutrition_facts && ['nut', 'Nutritional Information'], info.how_to_use && ['use', 'How to Use'], info.specifications && ['spec', 'Specifications'], ['rev', `Reviews${p.ratingCount ? ` (${Number(p.ratingCount).toLocaleString('en')})` : ''}`], qa.length && ['qa', 'Q&A']].filter(Boolean);
  const descImg = pic(s.desc_image) || '';
  const logo = !descImg && pic(layout.store.logo) ? pic(layout.store.logo) : '';
  const sold = p.sold >= 1000 ? `${(Math.floor(p.sold / 1000) * 1000).toLocaleString('en')}+` : p.sold >= 100 ? `${Math.floor(p.sold / 100) * 100}+` : p.sold;
  const stockLeft = v.available && v.stock != null && v.stock > 0 && v.stock < 15;
  const kv = (t) => lines(t).filter((l) => l.includes(':')).map((l) => [l.split(':')[0].trim(), l.split(':').slice(1).join(':').trim()]);
  return (
    <div className="ds-pdp">
      <div className="ds-wrap">
        <nav className="ds-crumbs" aria-label="Breadcrumb"><a href="/"><Icon name="home" size={15} /> Home</a>{page.trail.map((t) => <React.Fragment key={t.handle}><Icon name="chevron" size={12} /><a href={`/collections/${t.handle}`}>{t.title}</a></React.Fragment>)}<Icon name="chevron" size={12} /><span>{p.title}{v.options?.[0] && !/default/i.test(v.options[0]) && single ? ` – ${v.options[0]}` : ''}</span></nav>
        <div className="ds-pdp-top">
          <div className="ds-pdp-left">
            <div className={`ds-gal${images.length > 1 ? '' : ' is-single'}`}>
              {images.length > 1 ? <div className="ds-thumbs">{images.map((im, i) => <button type="button" key={i} className={i === img ? 'is-on' : ''} aria-label={`Image ${i + 1}`} onClick={() => setImg(i)}><Img src={im.url} w={160} alt="" /></button>)}</div> : null}
              <div className="ds-gmain">
                <button type="button" className={`ds-gwish${wishlist.has(p.handle) ? ' is-on' : ''}`} aria-label="Add to wishlist" onClick={() => wishlist.toggle(p.handle)}><Icon name="heart" size={22} /></button>
                {images.map((im, i) => <div className={`ds-gslide${i === img ? ' is-on' : ''}`} key={i}>{im.url ? <Img src={im.url} w={1000} widths={[500, 800, 1000, 1400]} sizes="(min-width:990px) 40vw, 100vw" alt={(im.alt || p.title).split('#')[0]} loading={i === 0 ? 'eager' : 'lazy'} fetchpriority={i === 0 ? 'high' : undefined} /> : <img src={asset('yd-product-1.jpg')} alt="" />}</div>)}
                {images[img]?.url ? <button type="button" className="ds-gzoom" aria-label="View full image" onClick={() => setZoom(true)}><Icon name="search" size={18} /></button> : null}
                {images.length > 1 ? <div className="ds-gdots">{images.map((_, i) => <button type="button" key={i} className={i === img ? 'is-on' : ''} aria-label={`Image ${i + 1}`} onClick={() => setImg(i)} />)}</div> : null}
              </div>
            </div>
            {hl.length ? <ul className="ds-hl">{hl.slice(0, 4).map((h, i) => <li key={i}><Icon name={hlIcon(h[0], h[2], i)} size={30} /><span>{h[0]}</span></li>)}</ul> : null}
          </div>
          <div className="ds-pdp-info">
            {s.show_vendor !== false && p.brand ? <a className="ds-brandpill" href={`/pages/brand/${p.brand.handle}`}>{p.brand.name}</a> : null}
            <h1>{p.title}{v.options?.[0] && !/default/i.test(v.options[0]) && single && !p.title.toLowerCase().includes(String(v.options[0]).toLowerCase()) ? ` – ${v.options[0]}` : ''}</h1>
            {info.subtitle ? <p className="ds-pdp-sub">{info.subtitle}</p> : null}
            {p.rating || p.sold > 0 ? (
              <div className="ds-raterow">
                {p.rating ? <a href="#ds-tabs" onClick={() => setTab('rev')} className="ds-rate"><Stars value={p.rating} size={17} cls="ds-stars" /><b>{Number(p.rating).toFixed(1)}</b>{p.ratingCount ? <span>({Number(p.ratingCount).toLocaleString('en')} Reviews)</span> : null}</a> : null}
                {p.sold > 0 ? <span className="ds-sold">{sold} Sold</span> : null}
                {p.sold >= 50 ? <em className="ds-best">Bestseller</em> : null}
              </div>
            ) : null}
            <div className="ds-price"><b>{money(v.price)}</b>{off > 0 ? <s>{money(v.compare)}</s> : null}{off > 0 ? <em>Save {off}%</em> : null}</div>
            <p className="ds-taxline">{ctx.taxIncluded ? 'Incl. of all taxes' : `${ctx.taxLabel || 'Tax'} calculated at checkout`}</p>
            <form className="ds-buyform" onSubmit={(e) => { e.preventDefault(); add(false); }}>
              {page.variants.length > 1 ? (p.optionNames.length ? p.optionNames : ['Size']).map((name, oi) => {
                const values = [...new Set(page.variants.map((x) => x.options[oi]).filter(Boolean))].filter((x) => !/offer/i.test(x));
                return (
                  <div className="ds-opt" key={oi}><p className="ds-lbl2">{name}: <span>{v.options[oi]}</span></p>
                    <div className="ds-pills" role="radiogroup" aria-label={name}>{values.map((val) => {
                      const want = [...(v.options || [])]; want[oi] = val;
                      const pv = page.variants.find((x) => x.options.every((o, k) => o === want[k]));
                      return <button type="button" role="radio" aria-checked={v.options[oi] === val} key={val} className={`${v.options[oi] === val ? 'is-on' : ''}${pv && !pv.available ? ' is-out' : ''}${!pv ? ' is-na' : ''}`} onClick={() => selectOpt(oi, val)}><span>{val}</span>{pv && (single || pv.price !== v.price) ? <small>{money(pv.price)}</small> : null}</button>;
                    })}</div>
                  </div>
                );
              }) : null}
              <div className="ds-qtyrow">
                <p className="ds-lbl2">Quantity:</p>
                <div className="ds-qtyline">
                  <div className="ds-qty"><button type="button" aria-label="Decrease" onClick={() => setQty(Math.max(1, qty - 1))}><Icon name="minus" size={18} /></button><input type="number" value={qty} min="1" aria-label="Quantity" onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))} /><button type="button" aria-label="Increase" onClick={() => setQty(qty + 1)}><Icon name="plus" size={18} /></button></div>
                  {v.available ? <span className="ds-instock"><Icon name="checkcircle" size={18} /> In Stock</span> : <span className="ds-outstock">Out of Stock</span>}
                  {stockLeft ? <span className="ds-left"><Icon name="flame" size={17} /> Only {v.stock} left!</span> : null}
                </div>
              </div>
              <div className="ds-buybtns">
                <button type="submit" className="ds-addcart" disabled={!v.available || busy}><Icon name="cart" size={22} /> {v.available ? (busy ? 'Adding…' : 'Add to Cart') : 'Sold Out'}</button>
                {s.show_buy_now !== false ? <button type="button" className="ds-buynow" disabled={!v.available || busy} onClick={() => add(true)}><Icon name="bolt" size={20} /> Buy Now</button> : null}
              </div>
            </form>
            <div className="ds-pacts">
              <button type="button" className={wishlist.has(p.handle) ? 'is-on' : ''} onClick={() => wishlist.toggle(p.handle)}><Icon name="heart" size={19} /> {wishlist.has(p.handle) ? 'In Wishlist' : 'Add to Wishlist'}</button>
              <button type="button" onClick={share}><Icon name="share" size={19} /> {shared ? 'Link copied' : 'Share'}</button>
              <button type="button" onClick={() => setAlertBox({ ...alertBox, open: !alertBox.open })} aria-expanded={alertBox.open}><Icon name="bell" size={19} /> Price Alert</button>
            </div>
            {alertBox.open ? (
              <form className="ds-palert" onSubmit={priceAlert}>
                {alertBox.done ? <p className="ds-palert-ok"><Icon name="checkcircle" size={18} /> Done! We'll email you when the price of this product drops.</p> : <>
                  <p>Get an email when the price drops.</p>
                  <div><input type="email" required placeholder="Your email address" value={alertBox.email} onChange={(e) => setAlertBox({ ...alertBox, email: e.target.value })} aria-label="Email for price alert" /><button type="submit">Notify Me</button></div>
                  {alertBox.err ? <small className="ds-err">{alertBox.err}</small> : null}</>}
              </form>
            ) : null}
            <div className="ds-dbox">
              <Icon name="truck" size={34} />
              <div><b>Delivery to {ctx.countryName}</b><span>{deliveryWhen(ctx)}</span></div>
              {ctx.freeOver > 0 ? <div className="ds-dbox-free"><em>FREE</em><small>on orders over {money(convert(ctx.freeOver, ctx))}</small></div> : null}
            </div>
          </div>
        </div>
        <div className="ds-ptabs" id="ds-tabs">
          <div className="ds-ptabs-nav" role="tablist">{tabs.map(([k, l]) => <button type="button" role="tab" aria-selected={tab === k} key={k} className={tab === k ? 'is-on' : ''} onClick={() => setTab(k)}>{l}</button>)}</div>
          {tab === 'desc' ? (
            <div className="ds-pdesc">
              <div className="ds-pdesc-text">
                <h2>About this Product</h2>
                <Html className="ds-rte" html={p.body} />
                {kp.length ? <ul className="ds-checks">{kp.map((k, i) => <li key={i}><Icon name="checkcircle" size={20} />{k}</li>)}</ul> : null}
              </div>
              <div className={`ds-pdesc-img${logo ? ' is-logo' : ''}`}>{descImg ? <img src={descImg} alt="" loading="lazy" /> : logo ? <img src={logo} alt={layout.store.name} loading="lazy" /> : <img src={asset('ds-pdp-banner.webp')} alt="Authentic Indian essentials delivered across Europe" loading="lazy" />}</div>
            </div>
          ) : null}
          {tab === 'ing' ? <div className="ds-ppanel"><h2>Ingredients</h2>{info.ingredients ? <div className="ds-rte">{nl2br(info.ingredients)}</div> : null}{info.allergens ? <p className="ds-allergens"><b>Allergens:</b> {info.allergens}</p> : null}</div> : null}
          {tab === 'nut' ? <div className="ds-ppanel"><h2>Nutritional Information</h2>{kv(info.nutrition_facts).length ? <table className="ds-spec"><tbody>{kv(info.nutrition_facts).map(([a, b], i) => <tr key={i}><th>{a}</th><td>{b}</td></tr>)}</tbody></table> : <div className="ds-rte">{nl2br(info.nutrition_facts)}</div>}</div> : null}
          {tab === 'use' ? <div className="ds-ppanel"><h2>How to Use</h2><div className="ds-rte">{nl2br(info.how_to_use)}</div></div> : null}
          {tab === 'spec' ? <div className="ds-ppanel"><h2>Specifications</h2><table className="ds-spec"><tbody>{kv(info.specifications).map(([a, b], i) => <tr key={i}><th>{a}</th><td>{b}</td></tr>)}</tbody></table></div> : null}
          {tab === 'rev' ? (
            <div className="ds-ppanel"><h2>Customer Reviews</h2>
              <div className="ds-revtop">{p.rating ? <div className="ds-revsum"><b>{Number(p.rating).toFixed(1)}</b><div><Stars value={p.rating} size={20} cls="ds-stars" /><small>Based on {Number(p.ratingCount || reviews.length).toLocaleString('en')} reviews</small></div></div> : <p className="ds-muted">No reviews yet – be the first!</p>}<WriteReview p={p} startOpen={wantReview} /></div>
              {reviews.length ? <ul className="ds-revs">{reviews.map((r, i) => <li key={i}><div className="ds-rev-head"><span className="ds-rev-av">{r[0].split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase()}</span><div><b>{r[0]}</b><Stars value={Number(r[1]) || 5} size={14} cls="ds-stars" /></div><time>{r[2]}</time></div><p>{r[3]}</p>{String(r[4] || '').toLowerCase() !== 'no' ? <small><Icon name="checkcircle" size={14} /> Verified Purchase</small> : null}</li>)}</ul> : null}
            </div>
          ) : null}
          {tab === 'qa' ? <div className="ds-ppanel"><h2>Questions &amp; Answers</h2><ul className="ds-qa">{qa.map(([q, a], i) => <li key={i}><b><em>Q</em>{q}</b><p><em>A</em>{a}</p></li>)}</ul></div> : null}
        </div>
        {s.show_related !== false && page.related.length ? (
          <section className="ds-related">
            <div className="ds-related-head"><h2>{s.related_title || 'You May Also Like'}</h2><a href={page.trail.length ? `/collections/${page.trail[page.trail.length - 1].handle}` : '/collections/all'}>View All <Icon name="chevron" size={14} /></a></div>
            <Slider trackClass="yd-products-grid">{page.related.map((r) => <ProductCard key={r.id} p={r} btn="green" />)}</Slider>
          </section>
        ) : null}
      </div>
      {zoom ? <div className="ds-zoom" role="dialog" aria-modal="true" onClick={() => setZoom(false)}><button type="button" aria-label="Close"><Icon name="close" size={26} /></button><img src={imgUrl(images[img].url, 2000)} alt={p.title} /></div> : null}
      <Sections list={page.sections.filter((x) => x.type !== 'yd-main-product')} />
    </div>
  );
}

// ================= cart =================
function CartRecs() {
  const [list, setList] = useState(null);
  useEffect(() => { api('/recommend').then((r) => setList(r.products || [])).catch(() => setList([])); }, []);
  if (!list?.length) return null;
  return (
    <section className="dx-recs"><h2><i aria-hidden="true" />You May Also Like</h2>
      <Slider trackClass="yd-products-grid">{list.slice(0, 10).map((p) => <ProductCard key={p.id} p={p} />)}</Slider>
    </section>
  );
}

export function Cart() {
  const { cart, layout, wishlist } = useApp();
  const money = useMoney();
  const t = cart.data;
  const [code, setCode] = useState('');
  const [picked, setPicked] = useState(null);
  useEffect(() => { cart.refresh(); }, []);
  if (!t) return <div className="yd yd-cpage"><div className="yd-wrap" style={{ padding: 60 }}>Loading…</div></div>;
  const ids = t.lines.map((l) => l.variantId);
  const on = picked || new Set(ids);
  const flip = (id) => { const n = new Set(on); n.has(id) ? n.delete(id) : n.add(id); setPicked(n); };
  const allOn = ids.length > 0 && ids.every((id) => on.has(id));
  const later = async (l) => { if (!wishlist.has(l.handle)) wishlist.toggle(l.handle); await cart.update(l.variantId, 0); };
  return (
    <div className="yd yd-cpage yd-cartpage dx-cart"><div className="yd-wrap">
      <Crumbs items={[{ title: 'Your Cart' }]} />
      <h1 className="dx-cart-title"><Icon name="cart" size={40} /> Your Shopping Cart <small>({t.count} {t.count === 1 ? 'Item' : 'Items'})</small></h1>
      {t.errors.map((e, i) => <p className="yd-minmsg" key={i}>{e}</p>)}
      {!t.lines.length ? (
        <div className="yd-ccard yd-cart-empty"><span className="yd-srch-icon"><Icon name="cart" size={40} /></span><h2>Your cart is empty</h2><p>Looks like you haven't added anything yet. Explore our authentic Indian groceries and brands.</p><a className="yd-btn yd-btn-orange" href="/collections/all">Start Shopping <Icon name="arrow" size={18} /></a></div>
      ) : (
        <div className="dx-cart-grid">
          <div className="dx-cart-left">
            <div className="dx-ctable">
              <div className="dx-ctable-head"><span>Product</span><span /><span>Price</span><span>Quantity</span><span>Total</span></div>
              {t.lines.map((l) => {
                const off = l.compare && l.compare > l.unit ? Math.round(((l.compare - l.unit) * 100) / l.compare) : 0;
                return (
                  <div className="dx-crow" key={l.variantId}>
                    <div className="dx-crow-prod">
                      <input type="checkbox" className="ds-cbox" checked={on.has(l.variantId)} onChange={() => flip(l.variantId)} aria-label={`Select ${l.title}`} />
                      <a className="dx-crow-img" href={`/products/${l.handle}`}><Img src={l.image} w={220} alt={l.title} /></a>
                      <div className="dx-crow-info">
                        <a href={`/products/${l.handle}`} className="dx-crow-title">{l.title}{l.variant ? ` – ${l.variant}` : ''}</a>
                        {l.brand ? <p className="dx-crow-brand">Brand: <a href={`/pages/brand/${l.brandHandle}`}>{l.brand}</a></p> : null}
                        {l.available ? <span className="dx-instock"><Icon name="checkcircle" size={16} /> In Stock</span> : <span className="dx-outstock">Out of stock</span>}
                      </div>
                    </div>
                    <div className="dx-crow-off">{off ? <em>-{off}%</em> : null}</div>
                    <div className="dx-crow-price"><b>{money(l.unit)}</b>{off ? <s>{money(l.compare)}</s> : null}</div>
                    <div className="dx-crow-qty">
                      <div className="dx-qty"><button type="button" aria-label="Decrease quantity" onClick={() => cart.update(l.variantId, l.qty - 1)}><Icon name="minus" size={18} /></button><input type="number" min="0" value={l.qty} aria-label={`Quantity for ${l.title}`} onChange={(e) => cart.update(l.variantId, Math.max(0, parseInt(e.target.value, 10) || 0))} /><button type="button" aria-label="Increase quantity" onClick={() => cart.update(l.variantId, l.qty + 1)}><Icon name="plus" size={18} /></button></div>
                      <div className="dx-crow-acts"><button type="button" className="is-del" onClick={() => cart.update(l.variantId, 0)}><Icon name="trash" size={16} /> Remove</button><i /><button type="button" onClick={() => later(l)}><Icon name="heart" size={16} /> Save for Later</button></div>
                    </div>
                    <div className="dx-crow-total"><b>{money(l.total)}</b></div>
                  </div>
                );
              })}
              <div className="dx-ctable-foot"><label className="ds-selall"><input type="checkbox" className="ds-cbox" checked={allOn} onChange={() => setPicked(allOn ? new Set() : new Set(ids))} /> Select All ({t.lines.length} {t.lines.length === 1 ? 'Item' : 'Items'})</label><button type="button" className="is-del" disabled={!on.size} onClick={async () => { for (const id of ids) if (on.has(id)) await cart.update(id, 0); setPicked(null); }}><Icon name="trash" size={16} /> Remove Selected</button></div>
            </div>
            <CartRecs />
          </div>
          <aside className="dx-csum">
            <h2>Order Summary</h2>
            <dl className="dx-csum-rows">
              <div><dt>Subtotal ({t.count} {t.count === 1 ? 'Item' : 'Items'})</dt><dd>{money(t.subtotal)}</dd></div>
              {t.discount > 0 ? <><div className="is-disc"><dt>Discount{t.code ? ` (${t.code})` : ''}</dt><dd>−{money(t.discount)}</dd></div><div className="is-strong"><dt>Subtotal after Discount</dt><dd>{money(t.subtotal - t.discount)}</dd></div></> : null}
              <div className="is-strong"><dt>Delivery <Icon name="info" size={16} /></dt><dd>{t.shipping === 0 ? <span className="dx-free">FREE</span> : money(t.shipping)}</dd></div>
              {t.freeOver > 0 && t.freeLeft > 0 ? <p className="dx-freeleft"><Icon name="truck" size={18} /> Add {money(t.freeLeft)} more for FREE Delivery</p> : null}
              {t.tax ? <div><dt>{t.taxIncluded ? `Incl. ${t.taxLabel}` : t.taxLabel} <Icon name="info" size={16} /></dt><dd>{money(t.tax)}</dd></div> : null}
            </dl>
            <div className="dx-cto" hidden><span>Delivering to</span><span className="dx-cto-sel"><Flag code={layout.ctx.country} size={20} /><select value={layout.ctx.country} aria-label="Country" onChange={async (e) => { await api('/country', { code: e.target.value }); location.reload(); }}>{layout.countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}</select></span></div>
            <div className="dx-total"><span>Total <small>{t.taxIncluded ? `(Incl. ${t.taxLabel})` : ''}</small></span><b>{money(t.total)}</b></div>
            <div className="dx-coupon"><label htmlFor="dx-code"><Icon name="tag" size={20} /> Have a Coupon Code?</label>
              <div className="dx-coupon-row"><input id="dx-code" type="text" placeholder="Enter coupon code" autoComplete="off" value={code} onChange={(e) => setCode(e.target.value)} /><button type="button" onClick={() => cart.code(code)}>Apply</button></div>
              {t.codeMsg ? <p className="yd-cdisc-msg">{t.codeMsg}</p> : null}
              {t.code ? <div className="yd-cdisc-codes"><span><Icon name="tag" size={14} /> {t.code}<button type="button" aria-label="Remove code" onClick={() => cart.code('')}>×</button></span></div> : null}
            </div>
            {t.minLeft > 0 ? <p className="yd-minmsg">Add {money(t.minLeft)} more to place an order.</p> : null}
            <a href={t.minLeft > 0 ? undefined : '/checkout'} aria-disabled={t.minLeft > 0} className={`dx-proceed${t.minLeft > 0 ? ' is-disabled' : ''}`}><Icon name="lock" size={22} /> Proceed to Checkout <Icon name="arrow" size={22} /></a>
            <p className="dx-secure"><Icon name="shield" size={22} /> Secure Checkout</p>
            <div className="dx-paylogos"><PayIcons /></div>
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
  const [bill, setBill] = useState({ same: true, name: '', company: '', vat: '', address1: '', address2: '', city: '', zip: '', country: layout.ctx.country });
  const setB = (k) => (e) => setBill({ ...bill, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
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
    const billing = bill.same ? null : (() => { const n = bill.name.trim(); const i = n.indexOf(' '); return { first_name: i < 0 ? n : n.slice(0, i), last_name: i < 0 ? '' : n.slice(i + 1), company: bill.company, vat_number: bill.vat, address1: bill.address1, address2: bill.address2, city: bill.city, zip: bill.zip, country: bill.country }; })();
    const r = await api('/checkout', { email, note, marketing, address, billing, pay, eventId: eid(), vs: visitId().id });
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
      <form className="dx-co" onSubmit={submit}>
        <div className="dx-co-left">
          <section className="dx-co-card">
            <div className="dx-co-h"><h2><Icon name="user" size={28} /> Contact Information</h2>{!layout.customer ? <p>Already have an account? <a href="/account/login?return=/checkout">Log in</a></p> : null}</div>
            <div className="dx-row2">
              <label className="dx-f"><Icon name="mail" size={20} /><span><small>Email Address *</small><input type="email" required autoComplete="email" value={f.email} onChange={set('email')} /></span></label>
              <label className="dx-f"><Icon name="phone" size={20} /><span><small>Phone Number</small><input type="tel" autoComplete="tel" value={f.phone} onChange={set('phone')} /></span></label>
            </div>
            <label className="dx-chk"><input type="checkbox" checked={f.marketing} onChange={set('marketing')} /> Send me order updates, offers and promotions from {layout.store.name}</label>
          </section>
          <section className="dx-co-card">
            <div className="dx-co-h"><h2><Icon name="pin" size={28} /> Shipping Address</h2></div>
            {saved.length ? <label className="dx-f dx-f-full"><Icon name="home" size={20} /><span><small>Saved addresses</small><select value={addrId} onChange={pickAddr}>{saved.map((a) => <option key={a.id} value={a.id}>{[`${a.first_name} ${a.last_name}`.trim(), a.address1, a.city, a.zip, a.country].filter(Boolean).join(', ')}{a.default ? ' (default)' : ''}</option>)}<option value="">+ Use a new address</option></select></span></label> : null}
            <div className="dx-row2">
              <label className="dx-f"><Icon name="user" size={20} /><span><small>Full Name *</small><input required autoComplete="name" value={`${f.first_name}${f.last_name ? ` ${f.last_name}` : ''}`} onChange={(e) => { const v = e.target.value; const i = v.indexOf(' '); setF({ ...f, first_name: i < 0 ? v : v.slice(0, i), last_name: i < 0 ? '' : v.slice(i + 1) }); }} /></span></label>
              <label className="dx-f"><Icon name="home" size={20} /><span><small>Address Line 1 *</small><AddressInput apiKey={layout.places?.key} country={f.country} onPick={onPlace} required autoComplete="address-line1" placeholder={layout.places ? 'Start typing your address…' : 'Street and house number'} value={f.address1} onChange={set('address1')} /></span></label>
            </div>
            <div className="dx-row3">
              <label className="dx-f"><Icon name="grid" size={20} /><span><small>Address Line 2 (Optional)</small><input autoComplete="address-line2" value={f.address2} onChange={set('address2')} /></span></label>
              <label className="dx-f"><Icon name="grid" size={20} /><span><small>City *</small><input required autoComplete="address-level2" value={f.city} onChange={set('city')} /></span></label>
              <label className="dx-f"><Icon name="pin" size={20} /><span><small>Postal Code *</small><input required autoComplete="postal-code" value={f.zip} onChange={set('zip')} /></span></label>
            </div>
            <div className="dx-row2">
              <label className="dx-f dx-f-sel"><Flag code={f.country} size={22} /><span><small>Country / Region *</small><select value={f.country} onChange={changeCountry} autoComplete="country">{layout.countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}</select></span><Icon name="chevron" size={16} /></label>
              {regs.length ? <label className="dx-f dx-f-sel"><Icon name="globe" size={20} /><span><small>{f.country === 'CA' ? 'Province' : 'State / Province'} *</small><select required value={f.province} onChange={(e) => setF({ ...f, province: e.target.value })}><option value="">Choose…</option>{regs.map((r) => <option key={r.code} value={r.code}>{r.name}</option>)}</select></span><Icon name="chevron" size={16} /></label>
                : <label className="dx-f"><Icon name="globe" size={20} /><span><small>State / Province</small><input autoComplete="address-level1" value={f.province} onChange={set('province')} /></span></label>}
            </div>
            <label className="dx-chk dx-bill-same"><input type="checkbox" checked={bill.same} onChange={setB('same')} /> Billing address is the same as the shipping address</label>
            {!bill.same ? <div className="dx-bill">
              <h3 className="dx-bill-h">Billing address (for the invoice)</h3>
              <div className="dx-row2">
                <label className="dx-f"><Icon name="user" size={20} /><span><small>Full Name *</small><input required autoComplete="billing name" value={bill.name} onChange={setB('name')} /></span></label>
                <label className="dx-f"><Icon name="home" size={20} /><span><small>Address Line 1 *</small><input required autoComplete="billing address-line1" value={bill.address1} onChange={setB('address1')} /></span></label>
              </div>
              <div className="dx-row3">
                <label className="dx-f"><Icon name="grid" size={20} /><span><small>Address Line 2 (Optional)</small><input autoComplete="billing address-line2" value={bill.address2} onChange={setB('address2')} /></span></label>
                <label className="dx-f"><Icon name="grid" size={20} /><span><small>City *</small><input required autoComplete="billing address-level2" value={bill.city} onChange={setB('city')} /></span></label>
                <label className="dx-f"><Icon name="pin" size={20} /><span><small>Postal Code *</small><input required autoComplete="billing postal-code" value={bill.zip} onChange={setB('zip')} /></span></label>
              </div>
              <div className="dx-row3">
                <label className="dx-f dx-f-sel"><Flag code={bill.country} size={22} /><span><small>Country *</small><select value={bill.country} onChange={setB('country')} autoComplete="billing country">{layout.countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}</select></span><Icon name="chevron" size={16} /></label>
                <label className="dx-f"><Icon name="grid" size={20} /><span><small>Company (optional)</small><input autoComplete="billing organization" value={bill.company} onChange={setB('company')} /></span></label>
                <label className="dx-f"><Icon name="grid" size={20} /><span><small>VAT number (optional)</small><input value={bill.vat} onChange={setB('vat')} placeholder="e.g. DE123456789" /></span></label>
              </div>
            </div> : null}
            <details className="dx-note"><summary>Add an order note (optional)</summary><textarea rows="2" value={f.note} onChange={set('note')} /></details>
          </section>
          {t.methods?.length ? (
            <section className="dx-co-card">
              <div className="dx-co-h"><h2><Icon name="truck" size={28} /> Delivery Method</h2></div>
              <div className="dx-opts">{t.methods.map((m, i) => (
                <label key={m.id} className={`dx-opt${t.method === m.id ? ' is-on' : ''}`}>
                  <input type="radio" name="ship" checked={t.method === m.id} onChange={async () => { await api('/cart/ship', { id: m.id }); cart.refresh(); }} />
                  <Icon name={i === 0 ? 'truck' : 'bolt'} size={26} />
                  <span><b>{m.name}</b><small>{[m.days ? `Get it in ${m.days}` : '', m.description].filter(Boolean).join(' · ')}</small></span>
                  <em>{m.price === 0 ? 'FREE' : money(m.price)}</em>
                </label>))}</div>
            </section>
          ) : null}
          <section className="dx-co-card">
            <div className="dx-co-h"><h2><Icon name="card" size={28} /> Payment Method</h2><p className="dx-co-sec"><Icon name="lock" size={16} /> All payments are secure and encrypted</p></div>
            <div className="dx-opts">{(pms.length ? pms : [{ id: online ? 'stripe' : 'manual', label: online ? 'Credit / Debit Card' : 'Bank transfer' }]).map((m) => (
              <label key={m.id} className={`dx-opt dx-pay-opt${pay === m.id || pms.length <= 1 ? ' is-on' : ''}`}>
                <input type="radio" name="pay" checked={pay === m.id || pms.length <= 1} onChange={() => setPay(m.id)} />
                <span><b>{m.label}</b>{m.note ? <small>{m.note}</small> : null}</span>
                {m.id === 'manual' ? null : <span className="dx-opt-logos"><PayIcons list={m.id === 'paypal' ? 'paypal' : m.id === 'klarna' ? 'klarna' : m.id === 'cashfree' ? 'upi,visa,master' : 'visa,master,american_express,discover'} /></span>}
              </label>))}</div>
            <p className="dx-pay-note">{pay === 'cashfree' ? 'After you click Proceed to Payment you go to Cashfree\'s secure page to pay by UPI, card, net banking or wallet, then come back here.' : pay === 'paypal' ? 'After you click Proceed to Payment you go to PayPal to pay securely, then come back here.'
              : pay === 'klarna' ? 'After you click Proceed to Payment you choose your Klarna plan on our secure payment page.'
              : online ? 'After you click Proceed to Payment you go to our secure payment page (Stripe) – card, Apple Pay, Google Pay and local payment methods.'
              : page.manualText}</p>
          </section>
        </div>
        <aside className="dx-cosum">
          <h2><Icon name="basket" size={26} /> Order Summary <small>({t.count} {t.count === 1 ? 'Item' : 'Items'})</small></h2>
          <div className="dx-cosum-body">
            <div className="dx-co-items">{t.lines.map((l) => {
              const off = l.compare && l.compare > l.unit ? Math.round(((l.compare - l.unit) * 100) / l.compare) : 0;
              return <div className="dx-co-item" key={l.variantId}><span className="dx-co-img"><Img src={l.image} w={140} alt="" /><i>{l.qty}</i></span><span className="dx-co-name">{l.title}{l.variant ? ` – ${l.variant}` : ''}</span><span className="dx-co-price"><b>{money(l.total)}</b>{off ? <><s>{money(l.compare * l.qty)}</s><em>-{off}%</em></> : null}</span></div>;
            })}</div>
            <div className="dx-co-coupon"><Icon name="tag" size={20} /><input type="text" placeholder="Enter Coupon Code" value={code} onChange={(e) => setCode(e.target.value)} aria-label="Coupon code" /><button type="button" onClick={() => cart.code(code, f.email)}>Apply</button></div>
            {t.codeMsg ? <p className="yd-cdisc-msg">{t.codeMsg}</p> : null}
            {t.code ? <div className="yd-cdisc-codes"><span><Icon name="tag" size={14} /> {t.code}<button type="button" aria-label="Remove code" onClick={() => cart.code('')}>×</button></span></div> : null}
            <dl className="dx-co-rows">
              <div><dt>Subtotal ({t.count} {t.count === 1 ? 'Item' : 'Items'})</dt><dd>{money(t.subtotal)}</dd></div>
              <div><dt>Discount</dt><dd className="is-disc">{t.discount > 0 ? `-${money(t.discount)}` : money(0)}</dd></div>
              <div><dt>Shipping{t.methods?.length ? ` (${(t.methods.find((m) => m.id === t.method) || t.methods[0]).name})` : ''}</dt><dd>{t.shipping === 0 ? 'FREE' : money(t.shipping)}</dd></div>
              {t.tax ? <div><dt>{t.taxIncluded ? `Incl. ${t.taxLabel}` : t.taxLabel} <Icon name="info" size={15} /></dt><dd>{money(t.tax)}</dd></div> : null}
            </dl>
            <div className="dx-co-total"><span>Total Payable</span><b>{money(t.total)}</b></div>
            {err ? <p className="yd-minmsg">{err}</p> : null}
            <button type="submit" className="dx-co-pay" disabled={busy || t.minLeft > 0}><Icon name="lock" size={22} /> {busy ? 'Please wait…' : online ? 'Proceed to Payment' : 'Place Order'}</button>
            <ul className="dx-co-trust"><li><Icon name="shield" size={26} />Secure Checkout</li><li><Icon name="award" size={26} />Genuine Indian Brands</li><li><Icon name="truck" size={26} />Fast Europe Delivery</li><li><Icon name="returns" size={26} />Easy Returns</li></ul>
            <p className="yd-co-terms">By placing your order you agree to our <a href="/pages/terms-of-service">Terms</a> and <a href="/pages/privacy-policy">Privacy Policy</a>.</p>
          </div>
          <div className="dx-help"><Icon name="support" size={34} /><div><b>Need Help?</b> <span>We're here for you.</span><p>{layout.store.phone ? <a href={`tel:${String(layout.store.phone).replace(/[^+\d]/g, '')}`}><Icon name="phone" size={16} /> {layout.store.phone}</a> : null}{layout.store.email ? <a href={`mailto:${layout.store.email}`}><Icon name="mail" size={16} /> {layout.store.email}</a> : null}{!layout.store.phone && !layout.store.email ? <a href="/pages/contact">Contact us</a> : null}</p></div></div>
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
const POLICY_NAV = [['privacy-policy', 'Privacy Policy', 'lock'], ['terms-of-service', 'Terms & Conditions', 'doc'], ['refund-policy', 'Returns & Refunds', 'returns'], ['shipping-policy', 'Shipping Policy', 'truck'], ['faqs', 'FAQ', 'question']];
const policyMeta = (h, t) => {
  const k = `${h} ${t}`.toLowerCase();
  if (/privacy/.test(k)) return ['Your Privacy is Our Priority', 'lock'];
  if (/term/.test(k)) return ['Please Read Carefully', 'doc'];
  if (/refund|return/.test(k)) return ['Easy and Hassle-Free Returns', 'returns'];
  if (/ship|deliver/.test(k)) return ['Fast & Reliable Delivery Across Europe', 'truck'];
  if (/cookie/.test(k)) return ['How We Use Cookies', 'info'];
  return ['', 'doc'];
};
function PageHero({ title, sub, icon }) {
  const words = String(title || '').split(' ');
  const head = words.length > 1 ? <>{words.slice(0, -1).join(' ')} <em>{words[words.length - 1]}</em></> : <em>{title}</em>;
  return <section className="dx-phero"><div><h1>{head}</h1>{sub ? <p>{sub}</p> : null}</div><span className="dx-phero-ic" aria-hidden="true"><Icon name={icon} size={70} /></span></section>;
}

export function Page({ page }) {
  const pg = page.page, t = pg.title || '';
  if (page.page.template === 'sections' && page.sections.length) {
    if (pg.handle === 'faqs') return (
      <div className="yd yd-cpage dx-policy"><div className="yd-wrap">
        <Crumbs items={[{ title: 'FAQ' }]} />
        <PageHero title="Frequently Asked Questions" sub="Find quick answers to common questions" icon="question" />
        <div className="dx-pgrid">
          <nav className="dx-pnav" aria-label="Help">{POLICY_NAV.map(([h, l, i]) => <a key={h} href={`/pages/${h}`} className={h === 'faqs' ? 'is-on' : ''}><Icon name={i} size={20} />{l}</a>)}</nav>
          <div className="dx-faq"><Sections list={page.sections} />
            <div className="dx-faq-help"><Icon name="support" size={40} /><div><b>Still Need Help?</b><span>Our support team is here to assist you.</span></div><a href="/pages/contact">Contact Us</a></div>
          </div>
        </div>
      </div></div>
    );
    if (pg.handle === 'offers') return (
      <>
        <div className="yd yd-cpage dx-policy"><div className="yd-wrap"><Crumbs items={[{ title: 'Offers & Deals' }]} /><PageHero title="Offers & Deals" sub="Save More on Your Favourite Indian Products" icon="tag" /></div></div>
        <Sections list={page.sections.filter((x) => !['yd-offer-showcase', 'yd-offer-hero', 'yd-features'].includes(x.type))} />
      </>
    );
    return <Sections list={page.sections} />;
  }
  const [sub, ic] = policyMeta(pg.handle, t);
  const words = t.split(' ');
  const head = words.length > 1 ? <>{words.slice(0, -1).join(' ')} <em>{words[words.length - 1]}</em></> : <em>{t}</em>;
  const upd = pg.updated ? new Date(String(pg.updated).replace(' ', 'T') + 'Z') : null;
  return (
    <div className="yd yd-cpage dx-policy"><div className="yd-wrap">
      <Crumbs items={[{ title: t }]} />
      <section className="dx-phero">
        <div><h1>{head}</h1>{sub ? <p>{sub}</p> : null}</div>
        <span className="dx-phero-ic" aria-hidden="true"><Icon name={ic} size={70} /></span>
      </section>
      <div className="dx-pgrid">
        <nav className="dx-pnav" aria-label="Policies">{POLICY_NAV.map(([h, l, i]) => <a key={h} href={`/pages/${h}`} className={pg.handle === h ? 'is-on' : ''}><Icon name={i} size={20} />{l}</a>)}</nav>
        <article className="dx-pbody">
          <h2>{t}</h2>
          {upd && !Number.isNaN(upd.getTime()) ? <p className="dx-pdate">Last Updated: {upd.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p> : null}
          <Html className="yd-rte" html={pg.body} />
        </article>
      </div>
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
