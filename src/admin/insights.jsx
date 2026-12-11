// Dashboard + Analytics (first-party store analytics) and the small chart kit they use.
import React, { useEffect, useMemo, useRef, useState } from 'react';

// ---------- icons (one consistent line set) ----------
const P = {
  home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  orders: 'M6 2h12l2 4v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6zM4 6h16M9 10h6M9 14h6',
  truck: 'M1 4h13v12H1zM14 8h4l3 4v4h-7zM5.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM17.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z',
  tag: 'M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8zM7.5 7.5h.01',
  folder: 'M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  star: 'M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z',
  users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8',
  percent: 'M19 5 5 19M6.5 9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM17.5 20a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  brush: 'M9.06 11.9 18.6 2.4a2.1 2.1 0 0 1 3 3l-9.5 9.5M7 14c-1.7 0-3 1.3-3 3 0 1.3-1 2-2 2 1 1.5 3 2 4.5 2a4 4 0 0 0 4-4c0-1.7-1.3-3-3-3z',
  page: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h5',
  menu: 'M3 6h18M3 12h18M3 18h18',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3',
  external: 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3',
  logout: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9',
  globe: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20',
  device: 'M5 2h14a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM11 18h2',
  pulse: 'M22 12h-4l-3 9L9 3l-3 9H2',
  cart: 'M6 6h15l-1.5 9h-12zM6 6 5 2H2M9 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM18 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
  alert: 'M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
  link: 'M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7',
  card: 'M2 5h20v14H2zM2 10h20',
  lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',
  mail: 'M3 5h18v14H3zM3 6l9 7 9-7',
  bell: 'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0',
  chat: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z',
  image: 'M3 3h18v18H3zM8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3M21 15l-5-5L5 21',
  bot: 'M12 8V4H8M4 8h16v12H4zM2 14h2M20 14h2M15 13v2M9 13v2',
  layout: 'M3 3h18v18H3zM3 9h18M9 21V9',
  code: 'M16 18l6-6-6-6M8 6l-6 6 6 6',
  map: 'M1 6v16l7-4 8 4 7-4V2l-7 4-8-4zM8 2v16M16 6v16',
  shuffle: 'M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5',
  shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  upload: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12',
  download: 'M12 3v12m0 0 5-5m-5 5-5-5M5 21h14',
  monitor: 'M3 4h18v12H3zM8 20h8M12 16v4',
  phone: 'M7 2h10v20H7zM11 18h2',
  tablet: 'M5 2h14v20H5zM11 18h2',
  check: 'M20 6 9 17l-5-5',
  help: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01',
  eye: 'M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12zm10 2.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
};
export const Ico = ({ n, s = 18 }) => <svg className="ico" width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={P[n] || P.page} /></svg>;

// ---------- number formatting ----------
export const nf = (v, d = 0) => Number(v || 0).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
export const money = (v, cur = 'USD') => { try { return Number(v || 0).toLocaleString('en-US', { style: 'currency', currency: cur, maximumFractionDigits: Number(v) >= 1000 ? 0 : 2 }); } catch { return `${cur} ${nf(v, 2)}`; } };
const pct = (v, d = 1) => `${nf(v, d)}%`;
const short = (d) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

function Delta({ cur, prev, invert = false }) {
  if (!prev && !cur) return <span className="delta flat">–</span>;
  if (!prev) return <span className="delta up">new</span>;
  const d = ((cur - prev) / prev) * 100;
  const good = invert ? d < 0 : d > 0;
  if (Math.abs(d) < 0.5) return <span className="delta flat">0%</span>;
  return <span className={`delta ${good ? 'up' : 'down'}`}>{d > 0 ? '▲' : '▼'} {nf(Math.abs(d), Math.abs(d) < 10 ? 1 : 0)}%</span>;
}

// ---------- date range control ----------
const PRESETS = [['1', 'Today'], ['7', '7 days'], ['30', '30 days'], ['90', '90 days'], ['365', '12 months']];
export function RangePicker({ value, onChange }) {
  const [custom, setCustom] = useState(!!value.from);
  return (
    <div className="range">
      <div className="seg">{PRESETS.map(([k, l]) => <button key={k} type="button" className={!value.from && String(value.days) === k ? 'on' : ''} onClick={() => { setCustom(false); onChange({ days: Number(k) }); }}>{l}</button>)}<button type="button" className={value.from ? 'on' : ''} onClick={() => setCustom(!custom)}>Custom</button></div>
      {custom ? <div className="range-c"><input type="date" value={value.from || ''} onChange={(e) => onChange({ ...value, from: e.target.value, to: value.to || new Date().toISOString().slice(0, 10) })} /><span>→</span><input type="date" value={value.to || ''} onChange={(e) => onChange({ ...value, to: e.target.value, from: value.from || e.target.value })} /></div> : null}
    </div>
  );
}
export const rangeQS = (r) => new URLSearchParams(r.from ? { from: r.from, to: r.to } : { days: r.days }).toString();

// ---------- area chart: one measure over time, crosshair + tooltip ----------
export function AreaChart({ data, k, label, fmtV = (v) => nf(v), height = 220, color = 'var(--accent)', compare = false }) {
  const ref = useRef(null);
  const box = useRef(null);
  const [hover, setHover] = useState(null);
  const [W, setW] = useState(720); // real pixel width, so text and lines are never stretched
  useEffect(() => {
    const el = box.current; if (!el) return undefined;
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(el); return () => ro.disconnect();
  }, []);
  const H = height, L = 44, R = 12, T = 14, B = 26;
  const vals = data.map((d) => d[k] || 0);
  const pvals = compare ? data.map((d) => d.prev?.[k] || 0) : [];
  const maxRaw = Math.max(1, ...vals, ...pvals);
  const step = niceStep(maxRaw / 4);
  const max = Math.ceil(maxRaw / step) * step;
  const x = (i) => L + (data.length <= 1 ? (W - L - R) / 2 : (i / (data.length - 1)) * (W - L - R));
  const y = (v) => T + (1 - v / max) * (H - T - B);
  const line = vals.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join('');
  const area = `${line}L${x(vals.length - 1).toFixed(1)},${y(0)}L${x(0).toFixed(1)},${y(0)}Z`;
  const pline = pvals.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join('');
  const ticks = [0, 1, 2, 3, 4].map((i) => (max / 4) * i);
  const every = Math.max(1, Math.ceil(data.length / Math.max(2, Math.floor(W / 110))));
  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    const i = Math.round(((px - L) / (W - L - R)) * (data.length - 1));
    setHover(Math.max(0, Math.min(data.length - 1, i)));
  };
  const id = useMemo(() => `g${Math.random().toString(36).slice(2, 8)}`, []);
  return (
    <div className="achart" ref={box}>
      <svg ref={ref} width={W} height={H} viewBox={`0 0 ${W} ${H}`} onMouseMove={onMove} onMouseLeave={() => setHover(null)} role="img" aria-label={label}>
        <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={color} stopOpacity=".22" /><stop offset="1" stopColor={color} stopOpacity="0" /></linearGradient></defs>
        {ticks.map((t) => <g key={t}><line x1={L} x2={W - R} y1={y(t)} y2={y(t)} className="grid" /><text x={L - 8} y={y(t) + 4} className="axis" textAnchor="end">{compact(t)}</text></g>)}
        {data.map((d, i) => ((i % every === 0 && data.length - 1 - i >= every * 0.7) || i === data.length - 1 ? <text key={d.d} x={x(i)} y={H - 6} className="axis" textAnchor={i === 0 ? 'start' : i === data.length - 1 ? 'end' : 'middle'}>{short(d.d)}</text> : null))}
        {compare ? <path d={pline} fill="none" stroke="#94A3B8" strokeWidth="2" strokeDasharray="5 5" strokeLinejoin="round" /> : null}
        <path d={area} fill={`url(#${id})`} />
        <path d={line} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        {hover != null ? <g><line x1={x(hover)} x2={x(hover)} y1={T} y2={H - B} className="cross" /><circle cx={x(hover)} cy={y(vals[hover])} r="4.5" fill={color} stroke="#fff" strokeWidth="2" vectorEffect="non-scaling-stroke" /></g> : null}
      </svg>
      {hover != null ? <div className="tip" style={{ left: Math.min(Math.max(x(hover), 90), W - 90) }}><small>{short(data[hover].d)}</small><b>{fmtV(vals[hover])}</b><span>{label}</span>{compare ? <span className="tip-prev">{short(data[hover].prev.d)}: {fmtV(pvals[hover])}</span> : null}</div> : null}
      {compare ? <div className="legend"><span><i className="lg-solid" />This period</span><span><i className="lg-dash" />Previous period</span></div> : null}
    </div>
  );
}
function niceStep(raw) { const p = 10 ** Math.floor(Math.log10(Math.max(raw, 1e-9))); const n = raw / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p; }
const compact = (v) => (v >= 1e6 ? `${nf(v / 1e6, 1)}M` : v >= 1e3 ? `${nf(v / 1e3, v >= 1e4 ? 0 : 1)}k` : nf(v, v % 1 ? 1 : 0));

// ---------- tiny trend line for KPI cards ----------
export function Spark({ vals, w = 120, h = 36, color = 'var(--accent)' }) {
  if (!vals.length) return null;
  const max = Math.max(1e-9, ...vals), min = Math.min(...vals, 0);
  const x = (i) => (vals.length <= 1 ? w / 2 : (i / (vals.length - 1)) * w);
  const y = (v) => h - 3 - ((v - min) / (max - min || 1)) * (h - 6);
  const d = vals.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join('');
  return <svg className="spark" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true"><path d={`${d}L${w},${h}L0,${h}Z`} fill={color} opacity=".08" /><path d={d} fill="none" stroke={color} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" /></svg>;
}

// ---------- ranked bars (one hue, magnitude) ----------
export function BarList({ rows, label = (r) => r.k, value = (r) => r.sessions, fmtV = nf, extra, empty = 'No data yet.', limit = 8 }) {
  const list = rows.slice(0, limit);
  const max = Math.max(1, ...list.map(value));
  if (!list.length) return <p className="muted small pad0">{empty}</p>;
  return (
    <ul className="barlist">{list.map((r, i) => (
      <li key={i} title={`${label(r)}: ${fmtV(value(r))}`}>
        <div className="bl-bar" style={{ width: `${Math.max(2, (value(r) / max) * 100)}%` }} />
        <span className="bl-k">{label(r)}</span>
        <span className="bl-v">{extra ? <em>{extra(r)}</em> : null}<b>{fmtV(value(r))}</b></span>
      </li>
    ))}</ul>
  );
}

function Funnel({ f }) {
  const steps = [['Visits', f.sessions], ['Viewed a product', f.viewed], ['Added to cart', f.carted], ['Reached checkout', f.checkout], ['Purchased', f.bought]];
  const top = Math.max(1, f.sessions);
  return (
    <ol className="funnel">{steps.map(([l, v], i) => (
      <li key={l}>
        <div className="fn-top"><span>{l}</span><b>{nf(v)}</b></div>
        <div className="fn-track"><div style={{ width: `${Math.max(v ? 1.5 : 0, (v / top) * 100)}%` }} /></div>
        <small>{i === 0 ? '100% of visits' : `${pct((v / top) * 100)} of visits${steps[i - 1][1] ? ` · ${pct((v / steps[i - 1][1]) * 100, 0)} from previous step` : ''}`}</small>
      </li>
    ))}</ol>
  );
}

const flag = (c) => (c && /^[A-Z]{2}$/.test(c) ? String.fromCodePoint(...[...c].map((x) => 127397 + x.charCodeAt(0))) : '🌐');
const CH_ICON = { Direct: 'link', 'Organic search': 'search', 'Paid search': 'search', 'Organic social': 'users', 'Paid social': 'users', Email: 'mail', 'WhatsApp & chat': 'mail', 'AI assistants': 'code', Referral: 'external', Affiliates: 'shuffle' };

// ---------- HOME (dashboard) ----------
export function Home({ call, useLoad, me, go, A, Badge, date, fmt, ops }) {
  const [range, setRange] = useState({ days: 30 });
  const { data, error } = useLoad(() => call(`/analytics/overview?${rangeQS(range)}`), [range.days, range.from, range.to]);
  const base = ops?.base || 'USD';
  const hour = new Date().getHours();
  const hi = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const [metric, setMetric] = useState('revenue');
  const M = { revenue: ['Sales', (v) => money(v, base)], orders: ['Orders', nf], sessions: ['Visits', nf], visitors: ['Visitors', nf], conversion: ['Conversion rate', (v) => pct(v, 2)], aov: ['Average order', (v) => money(v, base)] };
  return (
    <>
      <div className="welcome">
        <div className="welcome-t"><span className="welcome-k">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</span><h1>{hi}, {me.admin.name || me.admin.email.split('@')[0]} 👋</h1>
          <p>{data ? <>You made <b>{money(data.cur.revenue, base)}</b> from <b>{nf(data.cur.orders)}</b> order{data.cur.orders === 1 ? '' : 's'} in this period{data.live.count ? <> · <b>{data.live.count}</b> people are browsing right now</> : null}.</> : 'Loading your numbers…'}</p></div>
        <div className="welcome-a"><A to="/products/new" className="btn wbtn"><Ico n="tag" s={16} />Add product</A><A to="/orders?status=paid" className="btn wbtn"><Ico n="truck" s={16} />Ship orders</A><a href="/" target="_blank" rel="noreferrer" className="btn wbtn ghostw"><Ico n="external" s={16} />View store</a></div>
      </div>
      <div className="pagehead hero-h"><div><h2 className="h2">Performance</h2></div><RangePicker value={range} onChange={setRange} /></div>
      {ops ? <div className="attn">
        <A to="/orders?status=paid" className={`attn-i${ops.toShip ? ' hot' : ''}`}><Ico n="orders" /><div><b>{ops.toShip}</b><span>orders to ship</span></div></A>
        <A to="/orders?status=pending" className="attn-i"><Ico n="card" /><div><b>{ops.pending}</b><span>awaiting payment</span></div></A>
        <A to="/analytics?tab=live" className="attn-i"><Ico n="pulse" /><div><b>{data?.live?.count ?? '–'}</b><span>people on the site now</span></div></A>
        <A to="/products?stock=out" className={`attn-i${ops.low?.length ? ' warn' : ''}`}><Ico n="alert" /><div><b>{ops.low?.length || 0}</b><span>products low on stock</span></div></A>
      </div> : null}
      {error ? <div className="card">{error}</div> : !data ? <div className="card skeleton" style={{ height: 380 }} /> : (
        <>
          <div className="kpis">
            {[['revenue', 'Sales', money(data.cur.revenue, base), data.cur.revenue, data.prev.revenue], ['orders', 'Orders', nf(data.cur.orders), data.cur.orders, data.prev.orders], ['sessions', 'Visits', nf(data.cur.sessions), data.cur.sessions, data.prev.sessions], ['visitors', 'Visitors', nf(data.cur.visitors), data.cur.visitors, data.prev.visitors]].map(([k, l, v, c, p]) => (
              <button type="button" key={k} className={`kpi${metric === k ? ' on' : ''}`} onClick={() => setMetric(k)}><small>{l}</small><b>{v}</b><div className="kpi-f"><Delta cur={c} prev={p} /><Spark vals={data.series.map((x) => x[k])} /></div></button>
            ))}
            {[['conversion', 'Conversion rate', pct(data.cur.conversion, 2), data.cur.conversion, data.prev.conversion], ['aov', 'Average order', money(data.cur.aov, base), data.cur.aov, data.prev.aov]].map(([k, l, v, c, p]) => (
              <button type="button" key={k} className={`kpi${metric === k ? ' on' : ''}`} onClick={() => setMetric(k)}><small>{l}</small><b>{v}</b><div className="kpi-f"><Delta cur={c} prev={p} /><Spark vals={data.series.map((x) => x[k])} /></div></button>
            ))}
          </div>
          <div className="card">
            <div className="card-h"><h3>{M[metric][0]} · {data.range.from === data.range.to ? short(data.range.from) : `${short(data.range.from)} – ${short(data.range.to)}`}</h3><span className="muted small">vs previous {data.range.days} day{data.range.days > 1 ? 's' : ''}</span></div>
            <AreaChart data={data.series} k={metric} label={M[metric][0]} fmtV={M[metric][1]} compare={!['conversion', 'aov'].includes(metric)} height={260} />
          </div>
          <div className="cols">
            <div className="card"><div className="card-h"><h3>Where visitors come from</h3><A to="/analytics?tab=sources" className="lnk">All sources →</A></div>
              <BarList rows={data.channels} label={(r) => <><Ico n={CH_ICON[r.k] || 'link'} s={15} /> {r.k}</>} value={(r) => r.sessions} extra={(r) => (r.orders ? `${r.orders} orders · ${money(r.revenue, base)}` : '')} empty="Visits appear here as soon as people browse the store." />
            </div>
            <div className="card"><div className="card-h"><h3>Shopping funnel</h3><span className="muted small">{pct(data.cur.conversion, 2)} buy</span></div><Funnel f={data.cur.funnel} /></div>
          </div>
          <div className="cols">
            <div className="card flush"><div className="card-h"><h3>Top products</h3><A to="/analytics?tab=products" className="lnk">All products →</A></div>
              <table className="tbl"><thead><tr><th>Product</th><th className="r">Views</th><th className="r">Add to cart</th><th className="r">Sold</th><th className="r">Sales</th></tr></thead>
                <tbody>{data.topProducts.map((p) => <tr key={p.id} className="click" onClick={() => go(`/products/${p.id}`)}><td><div className="prodcell">{p.image ? <img className="thumb" src={/cdn\.shopify/.test(p.image) ? `${p.image}${p.image.includes('?') ? '&' : '?'}width=80` : p.image} alt="" /> : <span className="thumb" />}<span>{p.title}</span></div></td><td className="r">{nf(p.views)}</td><td className="r">{nf(p.carts)}</td><td className="r">{nf(p.qty)}</td><td className="r">{money(p.revenue, base)}</td></tr>)}
                  {!data.topProducts.length ? <tr><td colSpan="5" className="muted">No product views yet.</td></tr> : null}</tbody></table>
            </div>
            <div className="card flush"><div className="card-h"><h3>Recent orders</h3><A to="/orders" className="lnk">All orders →</A></div>
              <table className="tbl"><tbody>{(ops?.recent || []).map((o) => <tr key={o.id} className="click" onClick={() => go(`/orders/${o.id}`)}><td><b>{o.number}</b><br /><small className="muted">{date(o.created_at)}</small></td><td>{flag(o.country)} {o.email}</td><td><Badge s={o.status} /></td><td className="r">{fmt(o.total, o.currency)}</td></tr>)}
                {!ops?.recent?.length ? <tr><td className="muted">No orders yet.</td></tr> : null}</tbody></table>
            </div>
          </div>
          {data.live.rows.length ? <div className="card"><div className="card-h"><h3><span className="livedot" /> Live – {data.live.count} on the site</h3><A to="/analytics?tab=live" className="lnk">Live view →</A></div>
            <div className="chips">{data.live.rows.map((v, i) => <span key={i} className="chip">{flag(v.country)} {v.device} · {v.source} · <code>{v.landing}</code></span>)}</div></div> : null}
        </>
      )}
    </>
  );
}

// ---------- ANALYTICS (premium reports) ----------
const TABS = [
  ['overview', 'Overview', 'chart'],
  ['sources', 'Traffic Sources', 'shuffle'],
  ['products', 'Products', 'tag'],
  ['pages', 'Pages', 'page'],
  ['audience', 'Countries & Devices', 'globe'],
  ['campaigns', 'Campaigns', 'percent'],
  ['live', 'Live', 'pulse']
];

function Donut({ rows = [], value = (r) => r.sessions, colors = DONUT, center = '', sub = '' }) {
  const vals = rows.map(value).map((v) => Number(v) || 0), total = vals.reduce((a, b) => a + b, 0);
  let acc = 0;
  const stops = total ? vals.map((v, i) => { const a = acc; acc += (v / total) * 100; return `${colors[i % colors.length]} ${a}% ${acc}%`; }).join(', ') : '#eef1f6 0% 100%';
  return <div className="donut-wrap"><div className="donut" style={{ background: `conic-gradient(${stops})` }}><div className="donut-hole"><b>{center}</b><small>{sub}</small></div></div></div>;
}
const DONUT = ['#5b2bd8', '#ff7a00', '#9b7bea', '#16a05a', '#2176e8', '#d9d0f8'];
const Legend = ({ rows, value, fmt }) => <div className="legend-list">{rows.slice(0, 5).map((r, i) => <div key={r.k}><i style={{ background: DONUT[i % DONUT.length] }} /><span>{r.k}</span><b>{fmt(value(r))}</b></div>)}{!rows.length ? <div><i /><span className="muted">No data yet</span><b /></div> : null}</div>;

/** download the rows of the open report as CSV (opens in Excel / Google Sheets) */
function exportCSV(tab, data, range) {
  const pick = { overview: data.sources?.rows, sources: data.sources?.rows, products: data.products?.rows, pages: data.landing?.rows, audience: data.countries?.rows, campaigns: data.campaigns?.rows, live: data.live?.rows }[tab] || [];
  if (!pick.length) return alert('No data to export for this period.');
  const cols = Object.keys(pick[0]).filter((k) => typeof pick[0][k] !== 'object');
  const esc = (v) => { const t = v == null ? '' : String(typeof v === 'number' ? Math.round(v * 100) / 100 : v); return /[",\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
  const csv = [cols.join(','), ...pick.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([`﻿${csv}`], { type: 'text/csv;charset=utf-8' }));
  a.download = `analytics-${tab}-${range?.from || ''}-${range?.to || ''}.csv`;
  document.body.appendChild(a); a.click(); a.remove();
}

const KPI_DEF = [
  ['revenue', 'Sales', 'cart', 'green', '#16a05a'], ['orders', 'Orders', 'orders', 'purple', '#5b2bd8'], ['sessions', 'Visits', 'users', 'blue', '#2176e8'],
  ['visitors', 'Visitors', 'users', 'orange', '#ff7a00'], ['bounce', 'Bounce Rate', 'shuffle', 'pink', '#e14f6c'], ['conversion', 'Conversion Rate', 'percent', 'violet', '#6841df'],
];
let REGION; try { REGION = new Intl.DisplayNames(['en'], { type: 'region' }); } catch { REGION = null; }
const cname = (c) => { if (!c || !/^[A-Z]{2}$/.test(c)) return c || 'Unknown'; try { return REGION?.of(c) || c; } catch { return c; } };
const share = (v, t) => (t ? `${((v / t) * 100).toFixed(1)}%` : '0.0%');
const ago = (t) => { const m = Math.max(0, Math.round((Date.now() - new Date(String(t).replace(' ', 'T') + 'Z').getTime()) / 60e3)); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : `${Math.round(m / 60)} h ago`; };
const shortD = (d) => { try { return new Date(`${d}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }); } catch { return d; } };
/** top N rows + one "Others" row */
const topN = (rows, n, val) => { const top = rows.slice(0, n); const rest = rows.slice(n).reduce((t, r) => t + (Number(val(r)) || 0), 0); return rest ? [...top, { k: 'Others', _v: rest }] : top; };

/** KPI sparkline: full width, dot at the end */
function KpiSpark({ vals, color }) {
  if (!vals.length) return null;
  const w = 200, h = 34, max = Math.max(1e-9, ...vals), min = Math.min(...vals);
  const pts = vals.map((v, i) => [vals.length <= 1 ? w : (i / (vals.length - 1)) * w, h - 4 - ((v - min) / (max - min || 1)) * (h - 10)]);
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('');
  const [lx, ly] = pts[pts.length - 1];
  return <svg className="kpi-spark" viewBox={`-2 0 ${w + 6} ${h}`} preserveAspectRatio="none" aria-hidden="true"><path d={`${d}L${w},${h}L0,${h}Z`} fill={color} opacity=".09" /><path d={d} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" /><circle cx={lx} cy={ly} r="2.6" fill={color} /></svg>;
}

/** visits (left axis) + sales (right axis), dots, hover tooltip */
function TrendChart({ series, base }) {
  const [hov, setHov] = useState(null);
  const n = series.length;
  const W = 640, H = 200;
  const niceMax = (m) => { if (m <= 0) return 1; const p = 10 ** Math.floor(Math.log10(m)); return Math.ceil(m / p / (m / p > 5 ? 2 : 1)) * p * (m / p > 5 ? 2 : 1); };
  const vMax = niceMax(Math.max(...series.map((x) => x.sessions), 0)), sMax = niceMax(Math.max(...series.map((x) => x.revenue), 0));
  const X = (i) => (n <= 1 ? W / 2 : (i / (n - 1)) * W);
  const Y = (v, m) => H - (v / m) * H;
  const vp = series.map((x, i) => [X(i), Y(x.sessions, vMax)]), sp = series.map((x, i) => [X(i), Y(x.revenue, sMax)]);
  const path = (p) => p.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('');
  const ticks = [0, 1, 2, 3, 4, 5];
  const every = Math.max(1, Math.ceil(n / 7));
  const showDots = n <= 16;
  const move = (e) => { const r = e.currentTarget.getBoundingClientRect(); const i = Math.round(((e.clientX - r.left) / r.width) * (n - 1)); setHov(Math.max(0, Math.min(n - 1, i))); };
  const h = hov != null ? series[hov] : null;
  const sFmt = (v) => money(v, base).replace(/\.00$/, '');
  return <div className="trend">
    <div className="trend-y l">{ticks.slice().reverse().map((t) => <span key={t}>{nf((vMax / 5) * t)}</span>)}</div>
    <div className="trend-plot" onMouseMove={move} onMouseLeave={() => setHov(null)}>
      <div className="grid-lines">{ticks.map((t) => <span key={t} />)}</div>
      <svg viewBox={`0 -6 ${W} ${H + 12}`} preserveAspectRatio="none">
        <defs><linearGradient id="tgv" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#5b2bd8" stopOpacity=".22" /><stop offset="1" stopColor="#5b2bd8" stopOpacity="0" /></linearGradient>
          <linearGradient id="tgs" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#ff7a00" stopOpacity=".2" /><stop offset="1" stopColor="#ff7a00" stopOpacity="0" /></linearGradient></defs>
        <path d={`${path(vp)}L${W},${H}L0,${H}Z`} fill="url(#tgv)" />
        <path d={`${path(sp)}L${W},${H}L0,${H}Z`} fill="url(#tgs)" />
        <path d={path(vp)} fill="none" stroke="#5b2bd8" strokeWidth="2.2" vectorEffect="non-scaling-stroke" />
        <path d={path(sp)} fill="none" stroke="#ff7a00" strokeWidth="2.2" vectorEffect="non-scaling-stroke" />
        {hov != null ? <line x1={X(hov)} x2={X(hov)} y1="0" y2={H} stroke="#c9cfdd" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" /> : null}
      </svg>
      {showDots || hov != null ? <div className="trend-dots">{series.map((x, i) => (showDots || i === hov) ? <React.Fragment key={i}><i className="dv" style={{ left: `${(X(i) / W) * 100}%`, top: `${((vp[i][1] + 6) / (H + 12)) * 100}%` }} /><i className="ds" style={{ left: `${(X(i) / W) * 100}%`, top: `${((sp[i][1] + 6) / (H + 12)) * 100}%` }} /></React.Fragment> : null)}</div> : null}
      {h ? <div className="trend-tip" style={{ left: `${(X(hov) / W) * 100}%` }}><b>{shortD(h.d)}</b><span><i className="lg purple" />Visits: {nf(h.sessions)}</span><span><i className="lg orange" />Sales: {money(h.revenue, base)}</span></div> : null}
    </div>
    <div className="trend-y r">{ticks.slice().reverse().map((t) => <span key={t}>{sFmt((sMax / 5) * t)}</span>)}</div>
    <div className="trend-x">{series.map((x, i) => (i % every === 0 || i === n - 1) && !(i !== n - 1 && n - 1 - i < every / 2) ? <span key={i} className={(i / every) % 2 ? 'odd' : ''} style={{ left: `${(X(i) / W) * 100}%` }}>{shortD(x.d)}</span> : null)}</div>
  </div>;
}

function DonutCard({ title, rows, val, center, sub, fmt, more }) {
  const total = rows.reduce((t, r) => t + (Number(val(r)) || 0), 0);
  return <div className="card an-donut-card"><div className="card-h"><h3>{title}</h3>{more}</div>
    <div className="donut-panel"><Donut rows={rows} value={val} center={center} sub={sub} />
      <div className="legend-list">{rows.map((r, i) => <div key={r.k}><i style={{ background: DONUT[i % DONUT.length] }} /><span>{r.k}</span><b>{fmt(val(r))} <small>({share(Number(val(r)) || 0, total)})</small></b></div>)}{!rows.length ? <div><i /><span className="muted">No data yet</span><b /></div> : null}</div></div></div>;
}

function liveEvent(v) {
  const page = v.page || v.landing || '/';
  const slug = (pg) => decodeURIComponent(pg.split('?')[0].split('/').filter(Boolean).pop() || '').replace(/-/g, ' ');
  if (v.order_id) return ['check', 'Order placed', '', 'ok'];
  if (v.checkout) return ['card', 'At checkout', '', 'warn'];
  if (v.carts) return ['cart', 'Added to cart', /^\/products\//.test(page) ? slug(page) : '', 'cart'];
  const kind = page === '/' ? 'Home Page' : /^\/products\//.test(page) ? 'Product Page' : /^\/(collections|categories|c)\//.test(page) ? 'Category' : /^\/brands?\//.test(page) ? 'Brand Page' : /^\/search/.test(page) ? 'Search' : 'Page';
  return ['eye', `Viewing: ${kind}`, page === '/' ? '' : decodeURIComponent(page.split('?')[0].split('/').filter(Boolean).pop() || '').replace(/-/g, ' '), ''];
}

function AnalyticsOverview({ data, base, A }) {
  const o = data.overview;
  const series = o.series || [];
  const days = o.range?.days || series.length;
  const vsTxt = `vs. previous ${days === 1 ? 'day' : `${days} days`}`;
  const change = (k) => {
    const c = Number(o.cur[k]) || 0, p = Number(o.prev[k]) || 0;
    const rate = k === 'bounce' || k === 'conversion';
    if (!rate && !p) return <em className="flat">— {vsTxt}</em>;
    const d = rate ? c - p : ((c - p) / Math.abs(p)) * 100;
    const good = k === 'bounce' ? d <= 0 : d >= 0;
    return <em className={good ? 'up' : 'down'}>{d >= 0 ? '↑' : '↓'} <b>{d >= 0 ? '+' : ''}{d.toFixed(rate ? 2 : 1)}{rate ? ' pp' : '%'}</b> {vsTxt}</em>;
  };
  const fmt = { revenue: (v) => money(v, base), orders: nf, sessions: nf, visitors: nf, bounce: (v) => pct(v, 1), conversion: (v) => pct(v, 2) };
  const channels = [...(o.channels || [])].map((r) => ({ ...r, k: r.k || '(not set)' })).sort((a, b) => b.sessions - a.sessions);
  const salesCh = topN([...channels].sort((a, b) => b.revenue - a.revenue).filter((r) => r.revenue), 2, (r) => r.revenue);
  const trafficCh = topN(channels, 3, (r) => r.sessions);
  const countries = (data.countries?.rows || []).filter((r) => r.sessions).sort((a, b) => b.sessions - a.sessions);
  const cTotal = countries.reduce((t, r) => t + r.sessions, 0);
  const cRows = topN(countries, 3, (r) => r.sessions);
  const devices = data.devices?.rows || [];
  const dTotal = devices.reduce((t, r) => t + r.sessions, 0);
  const DEV = { desktop: 'monitor', mobile: 'phone', tablet: 'tablet' };
  const live = data.live?.rows || [];
  const active = live.filter((r) => r.active).length;
  return <div className="an-overview">
    <div className="analytics-kpis">
      {KPI_DEF.map(([k, l, ic, col, hex]) => <div key={k} className={`analytics-kpi k-${col}`}>
        <div className="ak-top"><span className={`ak-icon ${col}`}><Ico n={ic} s={20} /></span><span><small>{l}</small><b>{fmt[k](o.cur[k])}</b></span></div>
        {change(k)}
        <KpiSpark vals={series.map((x) => Number(x[k]) || 0)} color={hex} />
      </div>)}
    </div>
    <div className="an-grid">
      <div className="an-col">
        <div className="card an-trend"><div className="card-h"><h3>Traffic &amp; Sales Trend</h3><div className="chart-legend"><span><i className="lg purple" />Visits</span><span><i className="lg orange" />Sales</span></div></div><TrendChart series={series} base={base} /></div>
        <div className="an-pair">
          <div className="card"><div className="card-h"><h3>Top Countries</h3><A to="/analytics?tab=audience" className="lnk">View All →</A></div>
            <ul className="an-countries">{cRows.map((r, i) => { const v = r._v ?? r.sessions; return <li key={r.k}><span className="an-flag">{r.k === 'Others' ? '' : flag(r.k)}</span><span className="an-cn">{r.k === 'Others' ? 'Others' : cname(r.k)}</span><b>{nf(v)} <small>({share(v, cTotal)})</small></b>{i === 0 ? <div className="an-cbar"><div style={{ width: share(v, cTotal) }} /></div> : null}</li>; })}
              {!cRows.length ? <li className="muted">No visits yet.</li> : null}</ul></div>
          <div className="card"><div className="card-h"><h3>Devices</h3><A to="/analytics?tab=audience" className="lnk">View All →</A></div>
            <div className="donut-panel compact"><Donut rows={devices} center={nf(dTotal)} sub="Visits" colors={['#5b2bd8', '#ff7a00', '#9b7bea', '#d9d0f8']} />
              <div className="legend-list dev">{devices.slice(0, 4).map((r) => <div key={r.k}><Ico n={DEV[String(r.k).toLowerCase()] || 'device'} s={14} /><span>{String(r.k).replace(/^./, (c) => c.toUpperCase())}</span><b>{nf(r.sessions)} <small>({share(r.sessions, dTotal)})</small></b></div>)}{!devices.length ? <div><i /><span className="muted">No data yet</span><b /></div> : null}</div></div></div>
        </div>
      </div>
      <div className="an-col">
        <DonutCard title="Sales by Channel" rows={salesCh} val={(r) => r._v ?? r.revenue} center={money(o.cur.revenue, base)} sub="Total Sales" fmt={(v) => money(v, base)} />
        <DonutCard title="Traffic Sources" rows={trafficCh} val={(r) => r._v ?? r.sessions} center={nf(o.cur.sessions)} sub="Visits" fmt={nf} more={<A to="/analytics?tab=sources" className="lnk">View All →</A>} />
      </div>
      <div className="card an-live"><div className="card-h"><h3><span className="livedot" /> Live Activity</h3><span className="an-active"><span className="livedot" /> {active} active now</span></div>
        <ul>{live.slice(0, 6).map((v, i) => { const [ic, t, sub, cls] = liveEvent(v); return <li key={i}><span className={`an-ev ${cls}`}><Ico n={ic} s={17} /></span><div><b>{t}</b>{sub ? <b className="an-ev-sub">“{sub}”</b> : null}<small>{cname(v.country)} • {ago(v.last_seen)}</small></div></li>; })}
          {!live.length ? <li className="muted small">Nobody on the site in the last 30 minutes.</li> : null}</ul>
        <A to="/analytics?tab=live" className="btn wide">View Live Visitors →</A></div>
    </div>
    <div className="analytics-tables">
      <div className="card flush"><div className="card-h"><h3>Source / Medium</h3><A to="/analytics?tab=sources" className="lnk">View All →</A></div><RowTable rows={(data.sources?.rows || []).slice(0, 6)} kLabel="Source / Medium" base={base} /></div>
      <div className="card flush"><div className="card-h"><h3>Referring Websites</h3><A to="/analytics?tab=sources" className="lnk">View All →</A></div>
        <table className="tbl"><thead><tr><th>Website</th><th className="r">Visits</th><th className="r">Visitors</th><th className="r">Bounce</th><th className="r">Orders</th><th className="r">Sales</th></tr></thead>
          <tbody>{(data.referrers?.rows || []).slice(0, 6).map((r) => <tr key={r.k}><td><span className="an-site"><span className="an-fav">{String(r.k || '?').replace(/^www\./, '')[0].toUpperCase()}</span>{r.k}</span></td><td className="r">{nf(r.sessions)}</td><td className="r">{nf(r.visitors)}</td><td className="r">{pct(r.bounce, 0)}</td><td className="r">{nf(r.orders)}</td><td className="r">{money(r.revenue, base)}</td></tr>)}
            {!(data.referrers?.rows || []).length ? <tr><td colSpan="6" className="muted">No other websites sent visitors in this period.</td></tr> : null}</tbody></table></div>
    </div>
  </div>;
}

function RowTable({ rows, kLabel, base, money: showMoney = true }) {
  return <table className="tbl"><thead><tr><th>{kLabel}</th><th className="r">Visits</th><th className="r">Visitors</th><th className="r">Bounce</th><th className="r">Orders</th><th className="r">Conv.</th>{showMoney ? <th className="r">Sales</th> : null}</tr></thead>
    <tbody>{rows.map((r, i) => <tr key={i}><td className="trunc">{r.k}</td><td className="r">{nf(r.sessions)}</td><td className="r">{nf(r.visitors)}</td><td className="r">{pct(r.bounce, 0)}</td><td className="r">{nf(r.orders)}</td><td className="r">{pct(r.conv, 2)}</td>{showMoney ? <td className="r">{money(r.revenue, base)}</td> : null}</tr>)}
      {!rows.length ? <tr><td colSpan="7" className="muted">No data for this period yet.</td></tr> : null}</tbody></table>;
}

export function Analytics({ call, useLoad, go, A, me }) {
  const [tab, setTab] = useState(new URLSearchParams(location.search).get('tab') || 'overview');
  const [range, setRange] = useState({ days: 30 });
  const qs = rangeQS(range);
  const kinds = { overview: ['overview', 'countries', 'devices', 'sources', 'referrers', 'live'], sources: ['channels', 'sources', 'referrers'], products: ['products'], pages: ['landing', 'pages'], audience: ['countries', 'devices'], campaigns: ['campaigns'], live: ['live'] }[tab] || ['overview'];
  const { data, reload } = useLoad(async () => Object.fromEntries(await Promise.all(kinds.map(async (k) => [k, await call(`/analytics/${k}?${qs}`)]))), [tab, range.days, range.from, range.to]);
  const base = me?.base || 'USD';
  const pick = (t) => { setTab(t); history.replaceState({}, '', `/admin/analytics?tab=${t}`); };
  const ready = data && kinds.every((k) => data[k]);
  const rng = ready ? (data[kinds[0]].range || {}) : {};
  const onExport = () => ready && exportCSV(tab, data, rng);
  return <div className="analytics-page">
    <div className="an-head"><div className="an-title"><span className="analytics-title-icon"><Ico n="chart" s={22} /></span><div><h1>Analytics</h1><p>Our own visitor tracking – no cookies, nothing shared with others.</p></div></div>
      {tab !== 'live' ? <RangePicker value={range} onChange={setRange} /> : <button type="button" className="btn" onClick={reload}>Refresh</button>}</div>
    <div className="an-tabs"><div className="tabs pill analytics-tabs">{TABS.map(([k, l, ic]) => <button key={k} type="button" className={tab === k ? 'on' : ''} onClick={() => pick(k)}><Ico n={ic} s={16} />{l}{k === 'live' ? <span className="live-tab-dot" /> : null}</button>)}</div><button type="button" className="lnk an-export" onClick={onExport} title="Download this report as CSV"><Ico n="download" s={15} /> Export</button></div>
    {!ready ? <div className="card skeleton" style={{ height: 320 }} /> : tab === 'overview' ? <AnalyticsOverview data={data} base={base} A={A} /> : <>
      <div className="pagehead analytics-subhead"><div><h2>{TABS.find((x) => x[0] === tab)?.[1]}</h2><p className="muted">{tab === 'live' ? 'Visitors in the last 30 minutes.' : `${rng.from || ''} – ${rng.to || ''}`}</p></div>
</div>
      {tab === 'sources' ? <><div className="cols analytics-report-grid"><div className="card"><div className="card-h"><h3>Channels</h3></div><BarList rows={data.channels.rows} label={(r) => <><Ico n={CH_ICON[r.k] || 'link'} s={15} /> {r.k}</>} extra={(r) => (r.orders ? `${r.orders} orders` : '')} /></div>
        <div className="card"><div className="card-h"><h3>Sales by channel</h3></div><BarList rows={[...data.channels.rows].sort((a, b) => b.revenue - a.revenue).filter((r) => r.revenue)} value={(r) => r.revenue} fmtV={(v) => money(v, base)} empty="No attributed sales yet." /></div></div>
        <div className="card flush"><div className="card-h"><h3>Source / medium</h3></div><RowTable rows={data.sources.rows} kLabel="Source / medium" base={base} /></div>
        <div className="card flush"><div className="card-h"><h3>Referring websites</h3></div><RowTable rows={data.referrers.rows} kLabel="Website" base={base} /></div></> : null}
      {tab === 'products' ? <div className="card flush"><div className="card-h"><h3>Product performance</h3><span className="muted small">Views, visitors, add to cart, orders and sales</span></div>
        <table className="tbl"><thead><tr><th>Product</th><th className="r">Views</th><th className="r">Viewers</th><th className="r">Add to cart</th><th className="r">Cart rate</th><th className="r">Sold</th><th className="r">Sales</th></tr></thead>
          <tbody>{data.products.rows.map((p) => <tr key={p.id} className="click" onClick={() => go(`/products/${p.id}`)}><td><div className="prodcell">{p.image ? <img className="thumb" src={/cdn\.shopify/.test(p.image) ? `${p.image}${p.image.includes('?') ? '&' : '?'}width=80` : p.image} alt="" /> : <span className="thumb" />}<span>{p.title}</span></div></td><td className="r">{nf(p.views)}</td><td className="r">{nf(p.viewers)}</td><td className="r">{nf(p.carts)}</td><td className="r">{pct(p.cartRate, 0)}</td><td className="r">{nf(p.qty)}</td><td className="r">{money(p.revenue, base)}</td></tr>)}
            {!data.products.rows.length ? <tr><td colSpan="7" className="muted">No product data for this period yet.</td></tr> : null}</tbody></table></div> : null}
      {tab === 'pages' ? <div className="cols analytics-report-grid">
        <div className="card flush"><div className="card-h"><h3>Landing pages (first page of a visit)</h3></div><RowTable rows={data.landing.rows} kLabel="Page" base={base} money={false} /></div>
        <div className="card"><div className="card-h"><h3>Most viewed pages</h3></div><BarList rows={data.pages.rows} value={(r) => r.views} label={(r) => <code>{r.k}</code>} limit={15} /></div></div> : null}
      {tab === 'audience' ? <>
        <div className="cols"><div className="card"><div className="card-h"><h3>Visits by country</h3><span className="muted small">from the visitor's browser region</span></div><BarList rows={data.countries.rows.filter((r) => r.sessions)} label={(r) => `${flag(r.k)} ${r.k}`} extra={(r) => (r.orders ? `${r.orders} orders` : '')} limit={12} /></div>
          <div className="card"><div className="card-h"><h3>Orders by shipping country</h3></div><BarList rows={[...data.countries.rows].filter((r) => r.shipOrders).sort((a, b) => b.shipRevenue - a.shipRevenue)} value={(r) => r.shipRevenue} fmtV={(v) => money(v, base)} label={(r) => `${flag(r.k)} ${r.k}`} extra={(r) => `${r.shipOrders} orders`} empty="No paid orders in this period." limit={12} /></div></div>
        <div className="cols three"><div className="card"><div className="card-h"><h3>Device</h3></div><BarList rows={data.devices.rows} /></div><div className="card"><div className="card-h"><h3>Browser</h3></div><BarList rows={data.devices.browsers} /></div><div className="card"><div className="card-h"><h3>Operating system</h3></div><BarList rows={data.devices.os} /></div></div>
      </> : null}
      {tab === 'campaigns' ? <div className="card flush"><div className="card-h"><h3>Campaigns (utm_campaign)</h3><span className="muted small">Add ?utm_source=…&amp;utm_medium=…&amp;utm_campaign=… to your ad and WhatsApp links</span></div><RowTable rows={data.campaigns.rows} kLabel="Campaign" base={base} /></div> : null}
      {tab === 'live' ? <div className="card flush"><div className="card-h"><h3><span className="livedot" /> {data.live.rows.filter((r) => r.active).length} active now · {data.live.rows.length} in the last 30 minutes</h3></div>
        <table className="tbl"><thead><tr><th /><th>Where from</th><th>Now on</th><th>Device</th><th className="r">Pages</th><th>Journey</th><th className="r">Last seen</th></tr></thead>
          <tbody>{data.live.rows.map((v, i) => <tr key={i} className={v.active ? '' : 'dim'}><td>{v.active ? <span className="livedot" /> : null}</td><td>{flag(v.country)} {v.source} <small className="muted">{v.medium}</small></td><td className="trunc"><code>{v.page}</code></td><td>{v.device} <small className="muted">{v.browser}</small></td><td className="r">{v.pages}</td><td>{v.order_id ? <span className="badge b-paid">ordered</span> : v.checkout ? <span className="badge b-pending">checkout</span> : v.carts ? <span className="badge b-processing">cart</span> : v.product_views ? <span className="badge">browsing products</span> : <span className="badge">browsing</span>}</td><td className="r">{String(v.last_seen).slice(11, 16)} UTC</td></tr>)}
            {!data.live.rows.length ? <tr><td colSpan="7" className="muted">Nobody in the last 30 minutes.</td></tr> : null}</tbody></table></div> : null}
    </>}
  </div>;
}

// ---------- Ctrl/⌘ + K: jump anywhere ----------
export function CommandPalette({ open, onClose, go, commands }) {
  const [q, setQ] = useState('');
  const [i, setI] = useState(0);
  const input = useRef(null);
  useEffect(() => { if (open) { setQ(''); setI(0); setTimeout(() => input.current?.focus(), 10); } }, [open]);
  if (!open) return null;
  const t = q.trim().toLowerCase();
  let list = commands.filter((c) => !t || `${c.group} ${c.label} ${c.keys || ''}`.toLowerCase().includes(t));
  if (t) list = [...list, { group: 'Search', label: `Orders matching “${q.trim()}”`, icon: 'orders', to: `/orders?q=${encodeURIComponent(q.trim())}` }, { group: 'Search', label: `Products matching “${q.trim()}”`, icon: 'tag', to: `/products?q=${encodeURIComponent(q.trim())}` }];
  const run = (c) => { onClose(); if (c.href) window.open(c.href, '_blank'); else go(c.to); };
  const key = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setI((v) => Math.min(list.length - 1, v + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setI((v) => Math.max(0, v - 1)); }
    else if (e.key === 'Enter' && list[i]) { e.preventDefault(); run(list[i]); }
    else if (e.key === 'Escape') onClose();
  };
  let last = '';
  return (
    <div className="cmdk-veil" onMouseDown={onClose}>
      <div className="cmdk" onMouseDown={(e) => e.stopPropagation()} role="dialog" aria-label="Command menu">
        <div className="cmdk-in"><Ico n="search" /><input ref={input} autoFocus value={q} onChange={(e) => { setQ(e.target.value); setI(0); }} onKeyDown={key} placeholder="Jump to a page, setting or action…" /><kbd>Esc</kbd></div>
        <div className="cmdk-list">{list.map((c, k) => { const head = c.group !== last ? (last = c.group) : null; return (
          <React.Fragment key={k}>{head ? <div className="cmdk-g">{head}</div> : null}
            <button type="button" className={k === i ? 'on' : ''} onMouseEnter={() => setI(k)} onClick={() => run(c)}><Ico n={c.icon} s={16} /><span>{c.label}</span>{c.hint ? <small>{c.hint}</small> : null}</button>
          </React.Fragment>); })}
          {!list.length ? <p className="muted small" style={{ padding: 16 }}>Nothing found.</p> : null}</div>
      </div>
    </div>
  );
}
