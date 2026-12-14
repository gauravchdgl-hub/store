// Admin home – e-commerce dashboard (layout in the style of the "Aurora" e-commerce dashboard),
// built on the store's real data: /api/admin/home
import React, { useEffect, useMemo, useState } from 'react';
import { call, useLoad, useAdmin, A, go } from './kit.jsx';
import { Ico } from './insights.jsx';

const money = (v, cur = 'USD', d = 0) => { try { return new Intl.NumberFormat('en-US', { style: 'currency', currency: cur, maximumFractionDigits: d, minimumFractionDigits: d }).format(v || 0); } catch { return `${cur} ${Number(v || 0).toFixed(d)}`; } };
const short = (v, cur) => (Math.abs(v) >= 1e6 ? `${money(v / 1e6, cur, 1)}M` : Math.abs(v) >= 1e4 ? `${money(v / 1e3, cur, 1)}K` : money(v, cur, Math.abs(v) < 100 ? 2 : 0));
const nf = (v) => Number(v || 0).toLocaleString('en-US');
const ago = (d) => { const t = new Date(String(d || '').replace(' ', 'T') + 'Z'); const s = Math.max(1, (Date.now() - t) / 1000); return s < 60 ? `${Math.round(s)}s ago` : s < 3600 ? `${Math.round(s / 60)}m ago` : s < 86400 ? `${Math.round(s / 3600)} hr ago` : s < 172800 ? '1 day ago' : `${Math.round(s / 86400)} days ago`; };
const img = (u, w = 120) => (!u ? '' : u.includes('cdn.shopify') ? `${u}${u.includes('?') ? '&' : '?'}width=${w}` : u.startsWith('/files/') ? `${u}?w=${w}` : u);
const Change = ({ v, suffix = 'vs last month' }) => <div className="ad-chg"><span className={`ad-pill ${v >= 0 ? 'up' : 'down'}`}>{v >= 0 ? '+' : ''}{v.toFixed(2)}%</span><small>{suffix}</small></div>;
const BLUES = ['#4f86f7', '#9cbcf8', '#6b7c93', '#2f5fd0', '#c9d7f0'];
const STATUS_IC = { new: ['orders', 'or'], pending: ['card', 'or'], confirmed: ['orders', 'bl'], processing: ['orders', 'or'], packed: ['folder', 'gr'], shipped: ['truck', 'bl'], out_for_delivery: ['truck', 'bl'], delivered: ['shield', 'gr'], cancelled: ['alert', 'rd'], refunded: ['card', 'rd'], failed: ['alert', 'rd'] };

function Spark({ vals = [], color = '#4f86f7' }) {
  const v = vals.length > 1 ? vals : [0, ...vals, 0];
  const max = Math.max(...v, 1), min = Math.min(...v, 0);
  const pts = v.map((x, i) => `${(i / (v.length - 1)) * 120},${46 - ((x - min) / (max - min || 1)) * 40}`).join(' ');
  return <svg className="ad-spark" viewBox="0 0 120 50" preserveAspectRatio="none" aria-hidden="true"><polyline points={pts} fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" /></svg>;
}

function LineCompare({ a, b, cur }) {
  const [hover, setHover] = useState(null);
  const W = 760, H = 240, P = { l: 8, r: 8, t: 12, b: 30 };
  const n = Math.max(a.length, b.length, 2);
  const max = Math.max(1, ...a.map((x) => x.rev), ...b.map((x) => x.rev)) * 1.15;
  const X = (i) => P.l + (i / (n - 1)) * (W - P.l - P.r), Y = (v) => P.t + (1 - v / max) * (H - P.t - P.b);
  const path = (s) => s.map((x, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(x.rev).toFixed(1)}`).join('');
  const every = Math.max(1, Math.ceil(n / 8));
  const lab = (d) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'short', day: '2-digit', timeZone: 'UTC' });
  return (
    <div className="ad-chart" onMouseLeave={() => setHover(null)}>
      <svg viewBox={`0 0 ${W} ${H}`} onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); const i = Math.round(((e.clientX - r.left) / r.width * W - P.l) / ((W - P.l - P.r) / (n - 1))); setHover(Math.max(0, Math.min(n - 1, i))); }}>
        {a.map((x, i) => (i % every === 0 ? <line key={i} x1={X(i)} x2={X(i)} y1={P.t} y2={H - P.b} stroke="#eef1f6" /> : null))}
        <path d={path(b)} fill="none" stroke="#c4ccd8" strokeWidth="2" />
        {b.map((x, i) => <circle key={`b${i}`} cx={X(i)} cy={Y(x.rev)} r="3.2" fill="#8a94a6" />)}
        <path d={path(a)} fill="none" stroke="#3b7cf5" strokeWidth="2.4" />
        {hover != null ? <line x1={X(hover)} x2={X(hover)} y1={P.t} y2={H - P.b} stroke="#3b7cf5" strokeDasharray="3 3" /> : null}
        {hover != null && a[hover] ? <circle cx={X(hover)} cy={Y(a[hover].rev)} r="5" fill="#3b7cf5" stroke="#fff" strokeWidth="2" /> : null}
        {a.map((x, i) => (i % every === 0 ? <text key={`t${i}`} x={X(i)} y={H - 8} textAnchor="middle" className="ad-ax">{lab(x.d)}</text> : null))}
      </svg>
      {hover != null && a[hover] ? <div className="ad-tip" style={{ left: `${(X(hover) / W) * 100}%` }}><b>{lab(a[hover].d)}</b><span><i className="dot this" />This year {money(a[hover].rev, cur)}</span>{b[hover] ? <span><i className="dot last" />Last year {money(b[hover].rev, cur)}</span> : null}</div> : null}
    </div>
  );
}

function Donut({ parts, center, sub }) {
  const total = parts.reduce((s, p) => s + p.v, 0) || 1;
  let acc = 0; const R = 70, C = 2 * Math.PI * R, gap = parts.length > 1 ? 6 : 0;
  return (
    <div className="ad-donut"><svg viewBox="0 0 180 180">
      <circle cx="90" cy="90" r={R} fill="none" stroke="#eef1f6" strokeWidth="9" />
      {parts.map((p, i) => { const len = (p.v / total) * C; const el = <circle key={i} cx="90" cy="90" r={R} fill="none" stroke={BLUES[i % BLUES.length]} strokeWidth="9" strokeLinecap="round" strokeDasharray={`${Math.max(0, len - gap)} ${C}`} strokeDashoffset={-acc} transform="rotate(-90 90 90)" />; acc += len; return el; })}
    </svg><div className="ad-donut-c"><b>{center}</b><small>{sub}</small></div></div>
  );
}

const FLAG = (c) => `https://flagcdn.com/w40/${String(c || '').toLowerCase()}.png`;

export function HomeDashboard() {
  const { me } = useAdmin();
  const [range, setRange] = useState('month');
  const [q, setQ] = useState(''), [qq, setQq] = useState(''), [page, setPage] = useState(1);
  const [slide, setSlide] = useState(0);
  useEffect(() => { const t = setTimeout(() => { setQq(q); setPage(1); }, 300); return () => clearTimeout(t); }, [q]);
  const { data: d, error } = useLoad(() => call(`/home?${new URLSearchParams({ range, q: qq, page })}`), [range, qq, page]);
  useEffect(() => { if (!d?.tips?.length) return; const t = setInterval(() => setSlide((s) => (s + 1) % d.tips.length), 7000); return () => clearInterval(t); }, [d?.tips?.length]);
  const hour = new Date().getHours();
  const hi = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const name = me?.admin?.name || me?.admin?.email?.split('@')[0] || '';
  if (error) return <div className="card">{error}</div>;
  if (!d) return <div className="adash"><div className="ad-left skeleton" /><div className="ad-right"><div className="card skeleton" style={{ height: 480 }} /></div></div>;
  const cur = d.base;
  const tip = d.tips[slide % d.tips.length];
  const tp = d.topProducts;
  return (
    <div className="adash-wrap">
      <div className="adash">
        <aside className="ad-left">
          <small className="ad-date">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: '2-digit', year: 'numeric' })}</small>
          <h1 className="ad-hello">{hi},<br />{name}!</h1>
          <hr />
          <p className="ad-muted">Updates from yesterday.</p>
          <ul className="ad-yday">
            <li><span className="ad-ic"><Ico n="pulse" s={18} /></span><b>{nf(d.yesterday.visitors)}</b> Visitors</li>
            <li><span className="ad-ic"><Ico n="card" s={18} /></span><b>{short(d.yesterday.earnings, cur)}</b> Earnings</li>
            <li><span className="ad-ic"><Ico n="cart" s={18} /></span><b>{nf(d.yesterday.orders)}</b> Orders</li>
          </ul>
          <hr />
          <p className="ad-muted">{d.recentFallback ? 'No orders yet today – latest orders:' : `You have ${d.todayCount} order${d.todayCount === 1 ? '' : 's'} today.`}</p>
          <div className="ad-orders">{d.todays.map((o) => { const [ic, tone] = STATUS_IC[o.status] || ['orders', 'bl']; return (
            <A key={o.id} to={`/orders/${o.id}`} className="ad-order">
              <span className="ad-oimg">{o.image ? <img src={img(o.image)} alt="" loading="lazy" /> : <Ico n="orders" s={20} />}</span>
              <span className="ad-ot"><b>{o.title}{o.items > 1 ? ` +${o.items - 1}` : ''}</b><small>{money(o.total, o.currency, 2)} · {o.number}</small></span>
              <span className={`ad-ost ${tone}`} title={o.statusLabel}><Ico n={ic} s={14} /></span>
            </A>); })}
            {!d.todays.length ? <p className="ad-muted">No orders yet.</p> : null}
          </div>
          <A to="/orders" className="ad-link">All orders ›</A>
        </aside>
        <div className="ad-right">
          <div className="ad-2">
            <section className="ad-cell">
              <div className="ad-h"><div><h3>Monthly Earnings</h3><small>Total sales this month</small></div><A to="/analytics" className="ad-more">⋯</A></div>
              <div className="ad-kpi"><div><b>{money(d.monthly.value, cur, 0)}</b><Change v={d.monthly.change} /></div><Spark vals={d.monthly.spark} /></div>
            </section>
            <section className="ad-cell">
              <div className="ad-h"><div><h3>Visitor Value</h3><small>Avg. income per site visit</small></div><A to="/analytics?tab=sources" className="ad-more">⋯</A></div>
              <div className="ad-kpi"><div><b>{money(d.visitorValue.value, cur, 2)}</b><Change v={d.visitorValue.change} /></div><Spark vals={d.visitorValue.spark} color="#4f86f7" /></div>
            </section>
          </div>
          <section className="ad-cell ad-pad">
            <div className={`ad-promo ${tip.tone}`}>
              <div className="ad-promo-top"><span className="ad-dots">{d.tips.map((_, i) => <i key={i} className={i === slide % d.tips.length ? 'on' : ''} />)}</span>
                <span className="ad-arrows"><button type="button" onClick={() => setSlide((slide - 1 + d.tips.length) % d.tips.length)} aria-label="Previous">‹</button><button type="button" onClick={() => setSlide((slide + 1) % d.tips.length)} aria-label="Next">›</button></span></div>
              <h2>{tip.title}</h2><p>{tip.text}</p>
              <button type="button" className="ad-btn" onClick={() => go(tip.to)}>{tip.cta}</button>
              <svg className="ad-rocket" viewBox="0 0 120 120" aria-hidden="true"><path d="M78 18c-18 6-34 22-42 44l22 22c22-8 38-24 44-42 3-9 2-18 0-24-6-2-15-3-24 0z" fill="currentColor" opacity=".35" /><circle cx="76" cy="44" r="9" fill="#fff" opacity=".8" /><path d="M36 62 22 64l-8 14 22-4M58 84l-2 14-14 8 4-22" fill="currentColor" opacity=".25" /><path d="M30 90c-4 4-8 14-8 14s10-4 14-8" stroke="currentColor" strokeWidth="3" fill="none" opacity=".5" /></svg>
            </div>
          </section>
          <section className="ad-cell">
            <div className="ad-h"><div><h3>Revenue Generated</h3><small>Revenue in this period compared with the same days last year</small></div>
              <div className="ad-legend"><span><i className="dot last" />Last year</span><span><i className="dot this" />This year</span><span className={`ad-pill ${d.revenue.vsLastYear >= 0 ? 'up' : 'down'}`}>{d.revenue.vsLastYear >= 0 ? '+' : ''}{d.revenue.vsLastYear.toFixed(2)}%</span></div></div>
            <div className="ad-row"><select value={range} onChange={(e) => setRange(e.target.value)} className="ad-select"><option value="week">Last 7 days</option><option value="month">Last month</option><option value="quarter">Last 3 months</option><option value="year">Last year</option></select><b className="ad-total">{money(d.revenue.total, cur, 0)}</b><small className="ad-muted">{d.revenue.vsPrev >= 0 ? '▲' : '▼'} {Math.abs(d.revenue.vsPrev).toFixed(1)}% vs the period before</small></div>
            <LineCompare a={d.revenue.thisYear} b={d.revenue.lastYear} cur={cur} />
          </section>
        </div>
      </div>

      <section className="ad-block">
        <div className="ad-h"><div><h3>Top products</h3><small>Best sellers with stock</small></div><div className="ad-search"><Ico n="search" s={15} /><input placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} /></div></div>
        <div className="ad-tablewrap"><table className="ad-table"><thead><tr><th>Product</th><th>Brand</th><th className="r">Price</th><th className="r">Sold</th><th className="r">In stock</th><th className="c">Stock</th></tr></thead>
          <tbody>{tp.rows.map((p) => <tr key={p.id} onClick={() => go(`/products/${p.id}`)}>
            <td><span className="ad-prod">{p.image ? <img src={img(p.image, 80)} alt="" loading="lazy" /> : <span className="ad-ph" />}<span>{p.title}</span></span></td>
            <td>{p.brand ? <span className="ad-brand">{p.brand_logo ? <img src={img(p.brand_logo, 60)} alt="" onError={(e) => { e.currentTarget.style.display = 'none'; }} /> : null}{p.brand}</span> : <span className="ad-muted">—</span>}</td>
            <td className="r">{money(p.price, cur, 2)}</td><td className="r">{nf(p.sold)}</td><td className="r">{nf(p.stock)}</td>
            <td className="c"><span className={`ad-badge ${p.state}`}>{p.state === 'out' ? 'Out of stock' : p.state === 'low' ? 'Low Stock' : 'In Stock'}</span></td></tr>)}</tbody></table></div>
        <div className="ad-pager"><small>Showing <b>{tp.total ? (tp.page - 1) * tp.per + 1 : 0}–{Math.min(tp.total, tp.page * tp.per)}</b> out of {nf(tp.total)} items <A to="/products">Show all</A></small>
          <span><button type="button" disabled={tp.page <= 1} onClick={() => setPage(page - 1)}>‹ Previous</button><button type="button" disabled={tp.page * tp.per >= tp.total} onClick={() => setPage(page + 1)}>Next ›</button></span></div>
      </section>

      <section className="ad-block">
        <div className="ad-h"><div><h3>Stock by category</h3><small>Units in stock per main category · {nf(d.stock.total)} units · {d.stock.outOfStock} products sold out</small></div><A to="/products?stock=out" className="ad-more">⋯</A></div>
        <div className="ad-stack">{d.stock.parts.map((p, i) => <i key={p.t} style={{ flex: Math.max(p.units, d.stock.total * 0.02 || 1), background: BLUES[i % BLUES.length] }} title={`${p.t}: ${nf(p.units)}`} />)}{!d.stock.parts.length ? <i style={{ flex: 1, background: '#eef1f6' }} /> : null}</div>
        <div className="ad-keys">{d.stock.parts.map((p, i) => <span key={p.t}><i style={{ background: BLUES[i % BLUES.length] }} />{p.t} <b>{nf(p.units)}</b></span>)}</div>
      </section>

      <div className="ad-split">
        <section className="ad-block">
          <div className="ad-h"><div><h3>Brand Share</h3><small>Revenue by brand in this period</small></div></div>
          <Donut parts={d.share.rows.map((r) => ({ v: r.rev }))} center={money(d.share.total, cur, 2)} sub="Total sales" />
          <ul className="ad-share">{d.share.rows.map((r, i) => <li key={r.name}><i style={{ background: BLUES[i % BLUES.length] }} /><span className="ad-sn">{r.logo ? <img src={img(r.logo, 60)} alt="" onError={(e) => { e.currentTarget.style.display = 'none'; }} /> : null}{r.name}</span><b>{r.share.toFixed(1)}%</b><span className={`ad-pill ${r.change >= 0 ? 'up' : 'down'}`}>{r.change >= 0 ? '+' : ''}{r.change.toFixed(2)}%</span></li>)}</ul>
          {!d.share.rows.length ? <p className="ad-muted">Sales by brand appear after the first paid orders.</p> : null}
        </section>
        <section className="ad-block">
          <div className="ad-h"><div><h3>Recent activities</h3><small>Orders, payments, customers, reviews, returns and chats</small></div></div>
          <ul className="ad-acts">{d.activity.map((a, i) => <li key={i} onClick={() => a.link && go(a.link)}><span className={`ad-aic ${a.kind}`}><Ico n={{ order: 'cart', payment: 'card', customer: 'users', review: 'star', return: 'shuffle', chat: 'chat', shipped: 'truck', out_for_delivery: 'truck', delivered: 'shield', cancelled: 'alert', refunded: 'card', failed: 'alert' }[a.kind] || 'pulse'} s={15} /></span><div><b>{a.title}</b><p>{a.text}</p></div><small>{ago(a.at)}</small></li>)}</ul>
          {!d.activity.length ? <p className="ad-muted">Nothing yet.</p> : null}
        </section>
      </div>

      <section className="ad-block">
        <div className="ad-h"><div><h3>Most clients</h3><small>Customers by country (paid orders)</small></div><A to="/analytics?tab=geo" className="ad-more">⋯</A></div>
        {d.countries.length ? <div className="ad-geo">
          <ul className="ad-geolist">{d.countries.map((c) => <li key={c.c}><img src={FLAG(c.c)} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }} /><span>{c.name}</span><b>{nf(c.customers)}</b><small>{money(c.rev, cur, 0)}</small></li>)}</ul>
          <div className="ad-bars">{d.countries.map((c) => { const max = Math.max(...d.countries.map((x) => x.customers), 1); return <div key={c.c} className="ad-bar"><small>{nf(c.customers)}</small><i style={{ height: `${Math.max(4, (c.customers / max) * 100)}%` }} /><span>{c.c}</span></div>; })}</div>
        </div> : <p className="ad-muted">Countries appear after the first paid orders.</p>}
      </section>
      <p className="ad-foot"><A to="/performance">Detailed performance & funnel →</A></p>
    </div>
  );
}
