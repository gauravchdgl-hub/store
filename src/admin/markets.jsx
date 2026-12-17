// Markets & Pricing: countries, states, delivery, markup rules, tax, currency, payment methods,
// and a price preview that runs the same cart maths as the storefront.
import React, { useEffect, useState } from 'react';
import { call, useLoad, useToast, go, Input, Select, Check, Empty, fmt } from './kit.jsx';
import { Ico } from './insights.jsx';

export const MARKET_MENU = [['overview', 'Markets Overview'], ['markets', 'Countries & Regions'], ['pricing', 'Pricing & Markup'], ['delivery', 'Delivery & Shipping'], ['taxes', 'Taxes (VAT/GST)'], ['currency', 'Currency'], ['payments', 'Payment Gateways'], ['preview', 'Preview & Test'], ['settings', 'Rules & Settings']];
const TABS = [['overview', 'Overview', 'chart'], ['markets', 'Markets', 'globe'], ['delivery', 'Delivery Zones', 'truck'], ['pricing', 'Pricing & Markup', 'percent'], ['taxes', 'Taxes', 'page'], ['currency', 'Currency', 'card'], ['payments', 'Payments', 'lock'], ['preview', 'Preview & Test', 'eye'], ['settings', 'Settings', 'gear']];
const SUB = [['general', 'General'], ['regions', 'States / Provinces'], ['delivery', 'Delivery'], ['rules', 'Pricing rules'], ['taxes', 'Taxes'], ['payments', 'Payments']];
const COLORS = ['#5b2bd8', '#ff7a00', '#16a05a', '#2176e8', '#e14f6c', '#9b7bea', '#d9d0f8'];
function Flag({ code, s = 28 }) {
  const [bad, setBad] = useState(false);
  const h = Math.round(s * 0.72);
  if (bad || !code) return <span className="mk-flag mk-flag-t" style={{ width: s, height: h, fontSize: Math.max(9, s * 0.36) }}>{code}</span>;
  return <img className="mk-flag" src={`https://flagcdn.com/w80/${String(code).toLowerCase()}.png`} alt="" width={s} height={h} loading="lazy" onError={() => setBad(true)} />;
}
const pct = (v) => `${Number(v) > 0 ? '+' : ''}${Number(v || 0).toFixed(Number(v) % 1 ? 1 : 0)}%`;
const money = (v, c) => { try { return Number(v || 0).toLocaleString('en-US', { style: 'currency', currency: c || 'USD' }); } catch { return `${c} ${fmt(v)}`; } };
const Toggle = ({ on, onChange, label, disabled }) => <button type="button" role="switch" aria-checked={!!on} aria-label={label} disabled={disabled} className={`mk-toggle${on ? ' on' : ''}`} onClick={() => onChange(!on)}><span /></button>;
const change = (c, p) => (p ? `${c >= p ? '+' : ''}${(((c - p) / Math.abs(p)) * 100).toFixed(1)}%` : '');

export default function Markets({ tab = 'overview' }) {
  const toast = useToast();
  const { data, reload } = useLoad(() => call('/markets'), []);
  const [sel, setSel] = useState('');
  const pick = (t, c) => { if (c) setSel(c); if (t !== tab) go(`/markets?tab=${t}`); };
  useEffect(() => { if (data && !sel) setSel(data.countries.find((c) => c.code === data.primary && c.active)?.code || data.countries.find((c) => c.active)?.code || data.countries[0]?.code || ''); }, [data]);
  if (!data) return <div className="card skeleton" style={{ height: 400 }} />;
  const k = data.kpi, base = data.base;
  const exportFile = async () => {
    const d = await call('/markets/export');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(d, null, 2)], { type: 'application/json' }));
    a.download = `markets-${new Date().toISOString().slice(0, 10)}.json`; document.body.appendChild(a); a.click(); a.remove();
  };
  const importFile = () => {
    const i = document.createElement('input'); i.type = 'file'; i.accept = 'application/json,.json';
    i.onchange = async () => { try { const d = JSON.parse(await i.files[0].text()); if (!confirm(`Import ${d.countries?.length || 0} countries, their states, rules and delivery? Existing ones with the same code are updated.`)) return; const r = await call('/markets/import', { data: d }); toast(`Imported ${r.countries} countries`); reload(); } catch (e) { toast(e.message, true); } };
    i.click();
  };
  return (
    <div className="mk">
      <div className="mk-head">
        <div className="mk-title"><span className="mk-title-ic"><Ico n="globe" s={24} /></span><div><h1>Markets &amp; Pricing</h1><p>Countries, states, delivery, taxes, currency and price rules for each market.</p></div></div>
        <div className="mk-actions">
          <button type="button" className="btn" onClick={importFile}><Ico n="upload" s={16} /> Import</button>
          <button type="button" className="btn" onClick={exportFile}><Ico n="download" s={16} /> Export</button>
          <button type="button" className="btn mk-orange" onClick={() => pick('markets', '__new')}>+ Add Market</button>
        </div>
      </div>
      <div className="mk-kpis">
        {[['globe', 'Active Markets', k.markets, `${data.countries.length - k.markets} switched off`, 'blue'],
          ['cart', 'Total Products', Number(k.products || 0).toLocaleString('en-US'), 'active in the store', 'green'],
          ['orders', 'Orders (30 days)', Number(k.orders || 0).toLocaleString('en-US'), change(k.orders, k.prevOrders) ? `${change(k.orders, k.prevOrders)} vs previous 30 days` : 'last 30 days', 'purple'],
          ['card', 'Sales (30 days)', money(k.sales, base), change(k.sales, k.prevSales) ? `${change(k.sales, k.prevSales)} vs previous 30 days` : 'paid orders', 'orange'],
          ['truck', 'Avg. Delivery', k.avgDays ? `${k.avgDays} days` : '—', 'from the delivery days', 'teal'],
          ['percent', 'Avg. Markup', pct(k.avgMarkup), 'over the active markets', 'violet']].map(([ic, l, v, s, c]) => (
          <div key={l} className={`mk-kpi k-${c}`}><span className="mk-kpi-ic"><Ico n={ic} s={22} /></span><div><small>{l}</small><b>{v}</b><em>{s}</em></div></div>
        ))}
      </div>
      <div className="mk-tabs" role="tablist">{TABS.map(([t, l, ic]) => <button key={t} type="button" role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => pick(t)}><Ico n={ic} s={17} />{l}</button>)}</div>
      {tab === 'overview' ? <Overview data={data} base={base} pick={pick} reload={reload} /> : null}
      {tab === 'markets' ? <MarketManager data={data} sel={sel} setSel={setSel} reload={reload} pick={pick} /> : null}
      {tab === 'delivery' ? <Methods data={data} reload={reload} /> : null}
      {tab === 'pricing' ? <PricingAll data={data} reload={reload} pick={pick} /> : null}
      {tab === 'taxes' ? <TaxesAll data={data} reload={reload} pick={pick} /> : null}
      {tab === 'currency' ? <Currencies data={data} reload={reload} /> : null}
      {tab === 'payments' ? <PaymentsAll data={data} reload={reload} /> : null}
      {tab === 'preview' ? <Preview data={data} /> : null}
      {tab === 'settings' ? <DetectSettings data={data} reload={reload} pick={pick} onImport={importFile} onExport={exportFile} /> : null}
    </div>
  );
}

// ---------- shared bits ----------
function useSaveCountry(reload) {
  const toast = useToast();
  return async (c, msg = 'Saved') => { try { await call('/markets/country', { country: c }); toast(msg); reload(); return true; } catch (e) { toast(e.message, true); return false; } };
}
function CountryList({ data, sel, setSel, reload }) {
  const save = useSaveCountry(reload);
  const [all, setAll] = useState(false);
  const off = data.countries.filter((c) => !c.active).length;
  const shown = all ? data.countries : data.countries.filter((c) => c.active || c.code === sel);
  return (
    <div className="card mk-list"><div className="card-h"><h3>Markets / Countries</h3><button type="button" className="btn mk-orange sm" onClick={() => setSel('__new')}>+ Add Country</button></div>
      {shown.map((c) => (
        <div key={c.code} className={`mk-row${sel === c.code ? ' on' : ''}`} onClick={() => setSel(c.code)} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && setSel(c.code)}>
          <Flag code={c.code} />
          <div className="mk-row-t"><b>{c.name}{c.code === data.primary ? <span className="mk-primary"> (Primary)</span> : null}</b>
            <small>{c.currency} · {c.active ? `${pct(c.price_adjust)} Markup` : 'Disabled'}{c.regions ? ` · ${c.regions} ${c.code === 'CA' ? 'Provinces' : 'States'}` : ''}</small></div>
          <span onClick={(e) => e.stopPropagation()}><Toggle on={!!c.active} label={`${c.name} active`} onChange={(v) => save({ ...c, active: v }, v ? `${c.name} is live` : `${c.name} switched off`)} /></span>
        </div>
      ))}
      {off ? <button type="button" className="mk-more" onClick={() => setAll(!all)}>{all ? 'Hide switched-off countries' : `Show ${off} switched-off countries`}</button> : null}
      <button type="button" className="mk-addmore" onClick={() => setSel('__new')}>+ Add More Country</button>
    </div>
  );
}

// ---------- Overview ----------
function Overview({ data, base, pick, reload }) {
  const sales = data.countries.filter((c) => c.sales > 0).sort((a, b) => b.sales - a.sales);
  const top = sales.slice(0, 4), rest = sales.slice(4).reduce((t, c) => t + c.sales, 0);
  const rows = rest ? [...top, { code: 'others', name: 'Others', sales: rest }] : top;
  const total = rows.reduce((t, c) => t + c.sales, 0);
  let acc = 0;
  const stops = total ? rows.map((r, i) => { const a = acc; acc += (r.sales / total) * 100; return `${COLORS[i]} ${a}% ${acc}%`; }).join(', ') : '#eef1f6 0 100%';
  return (
    <>
      <div className="mk-ov">
        <CountryList data={data} sel="" setSel={(c) => pick('markets', c)} reload={reload} />
        <div className="card"><div className="card-h"><h3>Sales by Market</h3><small className="muted">last 30 days</small></div>
          <div className="mk-donut-wrap"><div className="mk-donut" style={{ background: `conic-gradient(${stops})` }}><div><b>{money(total, base)}</b><small>Total Sales</small></div></div>
            <div className="mk-legend">{rows.map((r, i) => <div key={r.code}><i style={{ background: COLORS[i] }} /><span>{r.name}</span><em>{total ? ((r.sales / total) * 100).toFixed(1) : 0}%</em><b>{money(r.sales, base)}</b></div>)}{!rows.length ? <p className="muted small">No paid orders in the last 30 days.</p> : null}</div></div>
        </div>
        <QuickActions pick={pick} />
      </div>
      <PricePreviewTable data={data} base={base} />
    </>
  );
}

function QuickActions({ pick, compact }) {
  const items = [['globe', 'Add New Country / Market', () => pick('markets', '__new')], ['percent', 'Set Pricing & Markup Rules', () => pick('pricing')], ['truck', 'Configure Delivery Zones', () => pick('delivery')], ['page', 'Manage Taxes (VAT / GST)', () => pick('taxes')], ['lock', 'Payment Methods per Country', () => pick('payments')], ['cart', 'Test Pricing & Checkout', () => pick('preview')]];
  return <div className="card mk-quick"><div className="card-h"><h3>Quick Actions</h3></div>{(compact ? items.slice(4).concat([['download', 'Import / Export Markets', () => pick('settings')]]) : items).map(([ic, l, f]) => <button key={l} type="button" onClick={f}><span><Ico n={ic} s={18} /></span>{l}<em>›</em></button>)}</div>;
}

/** one product, its price in every active market (real maths from the server) */
function PricePreviewTable({ data, base }) {
  const [q, setQ] = useState('');
  const [list, setList] = useState([]);
  const [prod, setProd] = useState(null);
  const [rows, setRows] = useState({});
  const markets = data.countries.filter((c) => c.active).slice(0, 6);
  useEffect(() => { call('/markets/products?q=').then((r) => { setList(r.rows); if (r.rows[0]) setProd(r.rows[0]); }); }, []);
  useEffect(() => { if (!q) return; const t = setTimeout(() => call(`/markets/products?q=${encodeURIComponent(q)}`).then((r) => setList(r.rows)), 250); return () => clearTimeout(t); }, [q]);
  useEffect(() => { if (!prod) return; Promise.all(markets.map((c) => call('/markets/preview', { country: c.code, product: prod.id }).then((r) => [c.code, r]).catch(() => [c.code, null]))).then((x) => setRows(Object.fromEntries(x))); }, [prod?.id, data]);
  return (
    <div className="card mk-pp"><div className="card-h"><div><h3>Product Price Preview (per Country)</h3><small className="muted">Markup, state rules, category / brand rules, currency and tax – exactly as the store shows it.</small></div>
      <div className="mk-search"><Ico n="search" s={16} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search product (name or SKU)…" />{q && list.length ? <div className="mk-sugg">{list.map((p) => <button key={p.id} type="button" onClick={() => { setProd(p); setQ(''); }}>{p.title}<small>{p.sku}</small></button>)}</div> : null}</div></div>
      {prod ? <div className="mk-pp-scroll"><table className="tbl"><thead><tr><th>Product</th><th className="r">Base Price ({base})</th>{markets.map((c) => <th key={c.code} className="r"><Flag code={c.code} s={20} /> {c.code} ({pct(c.price_adjust)})<br /><small>{c.currency}</small></th>)}</tr></thead>
        <tbody><tr><td><div className="prodcell">{prod.image ? <img className="thumb" src={prod.image} alt="" /> : <span className="thumb" />}<span><b>{prod.title}</b><br /><small className="muted">{prod.sku}</small></span></div></td><td className="r"><b>{money(prod.price, base)}</b></td>
          {markets.map((c) => <td key={c.code} className="r"><b>{rows[c.code]?.unitText || '…'}</b>{rows[c.code] && c.currency !== base ? <><br /><small className="muted">({money(rows[c.code].markedBase, base)})</small></> : null}</td>)}</tr></tbody></table></div>
        : <Empty>No products yet.</Empty>}
    </div>
  );
}

// ---------- Markets (country manager) ----------
const NEW = { code: '', name: '', currency: 'USD', price_adjust: 0, tax_rate: 0, tax_reduced: 0, tax_included: 0, tax_label: 'Tax', shipping_fee: 0, free_over: 0, min_order: 0, delivery_days: '', active: 1, redirect: 1, label: '' };
function MarketManager({ data, sel, setSel, reload, pick }) {
  const c = sel === '__new' ? null : data.countries.find((x) => x.code === sel);
  const [sub, setSub] = useState('general');
  const toast = useToast();
  useEffect(() => { setSub('general'); }, [sel]);
  return (
    <>
      <div className="mk-mm">
        <CountryList data={data} sel={sel} setSel={setSel} reload={reload} />
        <div className="mk-right">
          <div className="card mk-detail">
            {sel === '__new' ? <><div className="mk-dh"><h2>Add a country</h2></div><General key="new" c={NEW} data={data} reload={reload} isNew onCreated={setSel} /></> : !c ? <Empty>Choose a country on the left.</Empty> : (
              <>
                <div className="mk-dh"><Flag code={c.code} s={40} /><h2>{c.name}</h2>{c.active ? <span className="mk-pill ok">● Active</span> : <span className="mk-pill off">Disabled</span>}{c.code === data.primary ? <span className="mk-pill pri">Primary Market</span> : c.active ? <button type="button" className="btn ghost sm" onClick={async () => { try { await call('/settings', { settings: { default_country: c.code } }); toast(`${c.name} is now the primary market`); reload(); } catch (e) { toast(e.message, true); } }}>Make primary</button> : null}
                  <button type="button" className="btn sm mk-dh-r" onClick={() => pick('settings')}><Ico n="gear" s={15} /> Market Settings</button></div>
                <div className="mk-sub">{SUB.map(([k, l]) => <button key={k} type="button" className={sub === k ? 'on' : ''} onClick={() => setSub(k)}>{l}</button>)}</div>
                {sub === 'general' ? <General key={c.code} c={c} data={data} reload={reload} /> : null}
                {sub === 'regions' ? <Regions key={c.code} c={c} reload={reload} /> : null}
                {sub === 'delivery' ? <CountryDelivery key={c.code} c={c} data={data} reload={reload} /> : null}
                {sub === 'rules' ? <Rules key={c.code} c={c} data={data} reload={reload} /> : null}
                {sub === 'taxes' ? <CountryTaxes key={c.code} c={c} reload={reload} onRegions={() => setSub('regions')} /> : null}
                {sub === 'payments' ? <CountryPayments key={c.code} c={c} reload={reload} /> : null}
              </>
            )}
          </div>
          {c && sub === 'general' ? <div className="mk-two">
            <RulesCard c={c} data={data} onEdit={() => setSub('rules')} />
            <DeliveryCard c={c} data={data} onEdit={() => setSub('delivery')} />
          </div> : null}
        </div>
      </div>
      <div className="mk-bottom"><PricePreviewTable data={data} base={data.base} /><QuickActions pick={pick} compact /></div>
    </>
  );
}

const forCountry = (m, code) => String(m.countries || '*').includes('*') || String(m.countries).toUpperCase().split(/[\s,]+/).includes(code);
function RulesCard({ c, data, onEdit }) {
  const rules = data.rules.filter((r) => r.country === c.code);
  return (
    <div className="card mk-mini"><div className="card-h"><div><h3>Pricing Rules ({c.name})</h3><small className="muted">Extra % on top of the base price in this country.</small></div><button type="button" className="btn sm mk-outline" onClick={onEdit}>+ Add Rule</button></div>
      <table className="tbl"><thead><tr><th>Rule</th><th>Type</th><th className="r">Value</th><th /></tr></thead>
        <tbody><tr><td><b>Default Markup</b></td><td>Percentage</td><td className="r mk-pct">{pct(c.price_adjust)}</td><td className="r"><button type="button" className="mk-icon" onClick={onEdit} aria-label="Edit"><Ico n="brush" s={15} /></button></td></tr>
          {rules.map((r) => <tr key={r.id || `${r.kind}${r.target_id}`} className={r.active ? '' : 'dim'}><td>{r.kind === 'brand' ? 'Brand' : 'Category'}: <b>{r.name}</b></td><td>Percentage</td><td className="r mk-pct">{pct(r.pct)}</td><td className="r"><button type="button" className="mk-icon" onClick={onEdit} aria-label="Edit"><Ico n="brush" s={15} /></button></td></tr>)}
          {!rules.length ? <tr><td colSpan="4" className="muted small">No category or brand rules yet – every product uses the default markup.</td></tr> : null}</tbody></table></div>
  );
}
function DeliveryCard({ c, data, onEdit }) {
  const rows = data.methods.filter((m) => m.active && forCountry(m, c.code));
  const b = data.base;
  return (
    <div className="card mk-mini"><div className="card-h"><div><h3>Delivery &amp; Shipping ({c.name})</h3><small className="muted">Options the customer chooses at checkout.</small></div><button type="button" className="btn sm mk-outline" onClick={onEdit}>+ Add Rate</button></div>
      <table className="tbl"><thead><tr><th>Method</th><th className="r">Price ({b})</th><th className="r">Free from</th><th>Days</th><th /></tr></thead>
        <tbody>{rows.map((m) => <tr key={m.id}><td><b>{m.name}</b></td><td className="r">{Number(m.price) ? money(m.price, b) : <span className="mk-free">Free</span>}</td><td className="r">{Number(m.free_over) ? money(m.free_over, b) : '—'}</td><td>{m.max_days ? `${m.min_days || m.max_days}–${m.max_days}` : '—'}</td><td className="r"><button type="button" className="mk-icon" onClick={onEdit} aria-label="Edit"><Ico n="brush" s={15} /></button></td></tr>)}
          {!rows.length ? <tr><td><b>Flat rate</b></td><td className="r">{Number(c.shipping_fee) ? money(c.shipping_fee, b) : <span className="mk-free">Free</span>}</td><td className="r">{Number(c.free_over) ? money(c.free_over, b) : '—'}</td><td>{c.delivery_days || '—'}</td><td className="r"><button type="button" className="mk-icon" onClick={onEdit} aria-label="Edit"><Ico n="brush" s={15} /></button></td></tr> : null}</tbody></table></div>
  );
}

function General({ c, data, reload, isNew, onCreated }) {
  const [f, setF] = useState(c);
  const save = useSaveCountry(reload);
  const up = (k) => (v) => setF({ ...f, [k]: typeof v === 'boolean' ? (v ? 1 : 0) : v });
  const methods = data.methods.filter((m) => m.active && forCountry(m, c.code));
  return (
    <div className={`mk-gen${isNew ? ' new' : ''}`}>
      <div className="mk-col">
        <Input label="Market name *" value={f.name} onChange={up('name')} placeholder="Canada" />
        <Select label="Currency *" value={f.currency} onChange={up('currency')} options={data.currencies.map((x) => [x.code, `${x.code} (${x.symbol})`])} />
        <label className="field"><span>Default markup *</span><div className="mk-suffix"><input type="number" step="0.1" value={f.price_adjust ?? 0} onChange={(e) => setF({ ...f, price_adjust: e.target.value })} /><em>%</em></div><small>Added to every base price in this market. 2 = +2 %, −5 = 5 % cheaper.</small></label>
        <div className="row2"><Input label={`Minimum order (${data.base})`} type="number" value={f.min_order} onChange={up('min_order')} help="0 = no minimum" /><Input label="Delivery time" value={f.delivery_days || ''} onChange={up('delivery_days')} placeholder="8-12 days" /></div>
      </div>
      <div className="mk-col">
        <div className="field"><span>Status</span><div className="mk-inline"><Toggle on={!!f.active} onChange={up('active')} label="Active" /><b className={f.active ? 'ok' : ''}>{f.active ? 'Active' : 'Disabled'}</b></div></div>
        <Input label="Label (on the store)" value={f.label || ''} onChange={up('label')} placeholder={`Deliver to ${f.name || 'Canada'}`} />
        <Input label="Country code *" value={f.code} onChange={(v) => setF({ ...f, code: v.toUpperCase().slice(0, 2) })} placeholder="CA" disabled={!isNew} help={isNew ? '2 letters (ISO), e.g. CA, GB, DE' : ''} />
        <div className="mk-inline mk-boxed"><Toggle on={f.redirect !== 0} onChange={(v) => setF({ ...f, redirect: v ? 1 : 0 })} label="Customer redirection" /><div className="mk-inline-t"><b>Customer Redirection</b><small>Visitors from this country get this market automatically (time zone or location).</small></div></div>
        <div className="mk-save"><button type="button" className="btn primary" onClick={async () => { if (await save(f, isNew ? `${f.name} added` : 'Saved') && isNew) onCreated(f.code); }}>{isNew ? 'Add country' : 'Save changes'}</button></div>
      </div>
      {!isNew ? <div className="mk-facts">
        <div><Ico n="map" s={20} /><span><b>{c.regions || 0} {c.code === 'CA' ? 'Provinces' : 'States'}</b><small>with their own tax / markup</small></span></div>
        <div><Ico n="truck" s={20} /><span><b>{methods.length || 1} Delivery method{methods.length > 1 ? 's' : ''}</b><small>{methods.map((m) => m.name).join(', ') || `flat ${money(c.shipping_fee, data.base)}`}</small></span></div>
        <div><Ico n="card" s={20} /><span><b>{c.pay.filter((p) => p.on && p.ready).length} Payment method{c.pay.filter((p) => p.on && p.ready).length === 1 ? '' : 's'}</b><small>{c.pay.filter((p) => p.on && p.ready).map((p) => p.name).join(', ') || 'none switched on'}</small></span></div>
        <div><Ico n="orders" s={20} /><span><b>{c.orders} orders</b><small>{money(c.sales, data.base)} in 30 days</small></span></div>
      </div> : null}
    </div>
  );
}

function Regions({ c, reload }) {
  const toast = useToast();
  const { data, reload: re } = useLoad(() => call(`/regions?country=${c.code}`), [c.code]);
  const [rows, setRows] = useState(null);
  useEffect(() => { if (data) setRows(data.regions.map((r) => ({ ...r }))); }, [data]);
  if (!rows) return <div className="skeleton" style={{ height: 200 }} />;
  const up = (i, k, v) => setRows(rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  const save = async () => { try { await call('/regions', { country: c.code, regions: rows }); toast('States saved'); re(); reload(); } catch (e) { toast(e.message, true); } };
  return (
    <div>
      <p className="muted small">Each state can have its own tax and an extra markup on top of the country markup ({pct(c.price_adjust)}). Empty tax = the country rate ({c.tax_rate}%).</p>
      <div className="mk-tblwrap"><table className="tbl mk-edit"><thead><tr><th>Code</th><th>Name</th><th className="r">Tax %</th><th className="r">Reduced tax %</th><th className="r">Extra markup %</th><th>Active</th><th /></tr></thead>
        <tbody>{rows.map((r, i) => r.delete ? null : <tr key={i}>
          <td><input value={r.code} onChange={(e) => up(i, 'code', e.target.value.toUpperCase())} disabled={!r.isNew} style={{ width: 70 }} /></td>
          <td><input value={r.name} onChange={(e) => up(i, 'name', e.target.value)} /></td>
          <td className="r"><input type="number" value={r.tax_rate ?? ''} placeholder={String(c.tax_rate)} onChange={(e) => up(i, 'tax_rate', e.target.value)} style={{ width: 80 }} /></td>
          <td className="r"><input type="number" value={r.tax_reduced ?? ''} placeholder="—" onChange={(e) => up(i, 'tax_reduced', e.target.value)} style={{ width: 80 }} /></td>
          <td className="r"><input type="number" value={r.price_adjust ?? 0} onChange={(e) => up(i, 'price_adjust', e.target.value)} style={{ width: 80 }} /></td>
          <td><Toggle on={r.active !== 0 && r.active !== false} onChange={(v) => up(i, 'active', v ? 1 : 0)} label="Active" /></td>
          <td><button type="button" className="btn ghost sm" onClick={() => (r.isNew ? setRows(rows.filter((_, j) => j !== i)) : up(i, 'delete', true))}>Remove</button></td></tr>)}
          {!rows.length ? <tr><td colSpan="7" className="muted">No states yet – add the ones with a different tax or price.</td></tr> : null}</tbody></table></div>
      <div className="mk-save"><button type="button" className="btn" onClick={() => setRows([...rows, { code: '', name: '', tax_rate: '', tax_reduced: '', price_adjust: 0, active: 1, isNew: true }])}>+ Add state</button><button type="button" className="btn primary" onClick={save}>Save states</button></div>
    </div>
  );
}

function MethodTable({ rows, base, onSave, onDelete, country }) {
  const [edit, setEdit] = useState(null);
  return (
    <>
      <div className="mk-tblwrap"><table className="tbl"><thead><tr><th>Method</th><th>Countries</th><th className="r">Price ({base})</th><th className="r">Per kg</th><th className="r">Free from</th><th>Days</th><th>Status</th><th /></tr></thead>
        <tbody>{rows.map((m) => <tr key={m.id}><td><b>{m.name}</b><br /><small className="muted">{m.description}</small></td><td>{String(m.countries || '*') === '*' ? 'All markets' : m.countries}</td><td className="r">{fmt(m.price)}</td><td className="r">{Number(m.per_kg) ? fmt(m.per_kg) : '—'}</td><td className="r">{Number(m.free_over) ? fmt(m.free_over) : '—'}</td><td>{m.max_days ? `${m.min_days || m.max_days}–${m.max_days}` : '—'}</td><td><span className={`mk-pill ${m.active ? 'ok' : 'off'}`}>{m.active ? 'Active' : 'Off'}</span></td>
          <td className="r nowrap"><button type="button" className="btn ghost sm" onClick={() => setEdit({ ...m })}>Edit</button><button type="button" className="btn ghost sm" onClick={() => onDelete(m)}>Delete</button></td></tr>)}
          {!rows.length ? <tr><td colSpan="8" className="muted">No delivery methods yet – the country's flat shipping fee is used.</td></tr> : null}</tbody></table></div>
      <div className="mk-save"><button type="button" className="btn mk-orange" onClick={() => setEdit({ name: '', description: '', countries: country || '*', price: 0, per_kg: 0, free_over: 0, min_days: 0, max_days: 0, active: 1 })}>+ Add delivery method</button></div>
      {edit ? <div className="mk-modal" onClick={(e) => e.target === e.currentTarget && setEdit(null)}><div className="card mk-modal-box"><div className="card-h"><h3>{edit.id ? 'Edit' : 'New'} delivery method</h3></div>
        <div className="row"><Input label="Name" value={edit.name} onChange={(v) => setEdit({ ...edit, name: v })} placeholder="Standard" /><Input label="Countries (codes, * = all)" value={edit.countries} onChange={(v) => setEdit({ ...edit, countries: v })} placeholder="US, CA" /></div>
        <Input label="Description (shown at checkout)" value={edit.description || ''} onChange={(v) => setEdit({ ...edit, description: v })} placeholder="Tracked, ShipGlobal Direct" />
        <div className="row"><Input label={`Price (${base})`} type="number" value={edit.price} onChange={(v) => setEdit({ ...edit, price: v })} /><Input label={`Extra per kg (${base})`} type="number" value={edit.per_kg} onChange={(v) => setEdit({ ...edit, per_kg: v })} /><Input label={`Free from (${base}, 0 = never)`} type="number" value={edit.free_over} onChange={(v) => setEdit({ ...edit, free_over: v })} /></div>
        <div className="row"><Input label="Days from" type="number" value={edit.min_days} onChange={(v) => setEdit({ ...edit, min_days: v })} /><Input label="Days to" type="number" value={edit.max_days} onChange={(v) => setEdit({ ...edit, max_days: v })} /><Check label="Active" value={!!edit.active} onChange={(v) => setEdit({ ...edit, active: v ? 1 : 0 })} /></div>
        <div className="mk-save"><button type="button" className="btn" onClick={() => setEdit(null)}>Cancel</button><button type="button" className="btn primary" onClick={async () => { if (await onSave(edit)) setEdit(null); }}>Save</button></div></div></div> : null}
    </>
  );
}
function useMethods(reload) {
  const toast = useToast();
  return {
    onSave: async (m) => { try { await call('/markets/method', m); toast('Delivery saved'); reload(); return true; } catch (e) { toast(e.message, true); return false; } },
    onDelete: async (m) => { if (!confirm(`Delete "${m.name}"?`)) return; try { await call('/markets/method', { id: m.id, action: 'delete' }); toast('Deleted'); reload(); } catch (e) { toast(e.message, true); } },
  };
}
function CountryDelivery({ c, data, reload }) {
  const ops = useMethods(reload);
  const save = useSaveCountry(reload);
  const [f, setF] = useState({ shipping_fee: c.shipping_fee, free_over: c.free_over });
  const rows = data.methods.filter((m) => forCountry(m, c.code));
  return (
    <div>
      <p className="muted small">At checkout the customer chooses one of these. Price = price + per kg × parcel weight; free above the “free from” amount.</p>
      <MethodTable rows={rows} base={data.base} country={c.code} {...ops} />
      <div className="mk-box"><b>Fallback when no method fits</b><div className="row"><Input label={`Flat shipping (${data.base})`} type="number" value={f.shipping_fee} onChange={(v) => setF({ ...f, shipping_fee: v })} /><Input label={`Free from (${data.base})`} type="number" value={f.free_over} onChange={(v) => setF({ ...f, free_over: v })} /><div className="mk-save"><button type="button" className="btn" onClick={() => save({ ...c, ...f })}>Save</button></div></div></div>
    </div>
  );
}
function Methods({ data, reload }) {
  const ops = useMethods(reload);
  return <div className="card"><div className="card-h"><div><h3>Delivery Zones &amp; Methods</h3><small className="muted">One method can serve several countries (US, CA) or all markets (*). Shipping partner (ShipGlobal or another) is chosen per order in Orders → Ship.</small></div></div><MethodTable rows={data.methods} base={data.base} {...ops} /></div>;
}

function Rules({ c, data, reload }) {
  const toast = useToast();
  const [rows, setRows] = useState(data.rules.filter((r) => r.country === c.code).map((r) => ({ ...r })));
  const cats = data.categories, brands = data.brands;
  const catName = (cat) => `${'— '.repeat(Math.max(0, (cat.level || 1) - 1))}${cat.title}`;
  const up = (i, k, v) => setRows(rows.map((r, j) => (j === i ? { ...r, [k]: v, ...(k === 'kind' ? { target_id: '' } : {}) } : r)));
  const save = async () => { try { const r = await call('/markets/rules', { country: c.code, rules: rows }); toast(`${r.count} rule(s) saved`); reload(); } catch (e) { toast(e.message, true); } };
  return (
    <div>
      <p className="muted small">Final price = base price × country markup ({pct(c.price_adjust)}) × state markup × rule. A <b>brand</b> rule wins over a <b>category</b> rule; a category rule also covers its sub-categories.</p>
      <div className="mk-tblwrap"><table className="tbl mk-edit"><thead><tr><th>Type</th><th>Category / Brand</th><th className="r">Extra markup %</th><th>Active</th><th /></tr></thead>
        <tbody>
          <tr className="mk-fixed"><td>Default markup</td><td>Every product in {c.name}</td><td className="r"><b>{pct(c.price_adjust)}</b></td><td>—</td><td className="muted small">General tab</td></tr>
          {rows.map((r, i) => <tr key={i}>
            <td><select value={r.kind} onChange={(e) => up(i, 'kind', e.target.value)}><option value="category">Category</option><option value="brand">Brand</option></select></td>
            <td><select value={r.target_id} onChange={(e) => up(i, 'target_id', e.target.value)}><option value="">Choose…</option>{(r.kind === 'brand' ? brands.map((b) => [b.id, b.name]) : cats.map((x) => [x.id, catName(x)])).map(([id, n]) => <option key={id} value={id}>{n}</option>)}</select></td>
            <td className="r"><input type="number" value={r.pct} onChange={(e) => up(i, 'pct', e.target.value)} style={{ width: 90 }} /></td>
            <td><Toggle on={r.active !== 0 && r.active !== false} onChange={(v) => up(i, 'active', v)} label="Active" /></td>
            <td><button type="button" className="btn ghost sm" onClick={() => setRows(rows.filter((_, j) => j !== i))}>Remove</button></td></tr>)}
        </tbody></table></div>
      <div className="mk-save"><button type="button" className="btn" onClick={() => setRows([...rows, { kind: 'category', target_id: '', pct: 0, active: 1 }])}>+ Add Rule</button><button type="button" className="btn primary" onClick={save}>Save rules</button></div>
    </div>
  );
}

function CountryTaxes({ c, reload, onRegions }) {
  const [f, setF] = useState(c);
  const save = useSaveCountry(reload);
  return (
    <div className="mk-form">
      <div className="row"><Input label="Tax name" value={f.tax_label} onChange={(v) => setF({ ...f, tax_label: v })} placeholder="VAT / GST / Sales tax" /><Input label="Standard rate %" type="number" value={f.tax_rate} onChange={(v) => setF({ ...f, tax_rate: v })} /><Input label="Reduced rate % (most food)" type="number" value={f.tax_reduced} onChange={(v) => setF({ ...f, tax_reduced: v })} /></div>
      <Check label="Prices include tax (VAT / GST countries – the shown price is the final price)" value={!!f.tax_included} onChange={(v) => setF({ ...f, tax_included: v ? 1 : 0 })} />
      <p className="muted small">Different tax per state / province (e.g. Canada HST/GST, US sales tax)? <button type="button" className="lnk" onClick={onRegions}>Set it in States / Provinces →</button></p>
      <div className="mk-save"><button type="button" className="btn primary" onClick={() => save(f)}>Save taxes</button></div>
    </div>
  );
}

function CountryPayments({ c, reload }) {
  const toast = useToast();
  const set = async (id, on) => { try { await call('/markets/payment', { country: c.code, method: id, on }); toast('Saved'); reload(); } catch (e) { toast(e.message, true); } };
  return (
    <div>
      <p className="muted small">Customers who deliver to {c.name} see only the methods switched on here.</p>
      {c.pay.map((p) => <div key={p.id} className="mk-pay"><Toggle on={p.on} onChange={(v) => set(p.id, v)} label={p.name} /><span><b>{p.name}</b><small>{p.ready ? (p.on ? 'Shown at checkout' : 'Hidden in this country') : 'Not set up yet – Settings → Payments'}</small></span></div>)}
    </div>
  );
}

// ---------- all-market tables ----------
function PricingAll({ data, reload, pick }) {
  const save = useSaveCountry(reload);
  const [v, setV] = useState(Object.fromEntries(data.countries.map((c) => [c.code, c.price_adjust])));
  return (
    <div className="card flush"><div className="card-h"><div><h3>Country Markup</h3><small className="muted">Base price × (1 + markup %). States and category / brand rules are set per country.</small></div></div>
      <table className="tbl"><thead><tr><th>Country</th><th className="r">Default markup %</th><th>States with extra %</th><th>Category / brand rules</th><th>Status</th><th /></tr></thead>
        <tbody>{data.countries.map((c) => <tr key={c.code}><td><span className="mk-cn"><Flag code={c.code} s={22} />{c.name}</span></td>
          <td className="r"><input type="number" value={v[c.code]} onChange={(e) => setV({ ...v, [c.code]: e.target.value })} style={{ width: 80 }} /></td>
          <td>{c.regions || '—'}</td><td>{data.rules.filter((r) => r.country === c.code).map((r) => `${r.name} ${pct(r.pct)}`).join(', ') || '—'}</td>
          <td><span className={`mk-pill ${c.active ? 'ok' : 'off'}`}>{c.active ? 'Active' : 'Off'}</span></td>
          <td className="r nowrap">{Number(v[c.code]) !== Number(c.price_adjust) ? <button type="button" className="btn primary sm" onClick={() => save({ ...c, price_adjust: v[c.code] })}>Save</button> : null}<button type="button" className="btn ghost sm" onClick={() => pick('markets', c.code)}>Rules →</button></td></tr>)}</tbody></table></div>
  );
}
function TaxesAll({ data, pick }) {
  return (
    <div className="card flush"><div className="card-h"><h3>Taxes (VAT / GST / Sales tax)</h3></div>
      <table className="tbl"><thead><tr><th>Country</th><th>Tax type</th><th className="r">Rate</th><th className="r">Reduced</th><th>Prices</th><th>States</th><th>Status</th><th /></tr></thead>
        <tbody>{data.countries.map((c) => <tr key={c.code}><td><span className="mk-cn"><Flag code={c.code} s={22} />{c.name}</span></td><td>{c.tax_label}</td><td className="r">{Number(c.tax_rate)}%</td><td className="r">{Number(c.tax_reduced)}%</td><td>{c.tax_included ? 'Tax included' : 'Tax added at checkout'}</td><td>{c.regions ? `${c.regions} with own rate` : '—'}</td>
          <td><span className={`mk-pill ${c.active ? 'ok' : 'off'}`}>{c.active ? 'Active' : 'Off'}</span></td><td className="r"><button type="button" className="btn ghost sm" onClick={() => pick('markets', c.code)}>Edit →</button></td></tr>)}</tbody></table></div>
  );
}
function Currencies({ data, reload }) {
  const toast = useToast();
  const [rows, setRows] = useState(data.currencies.map((c) => ({ ...c })));
  const up = (i, k, v) => setRows(rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  const save = async () => { try { await call('/countries', { countries: [], currencies: rows }); toast('Currencies saved'); reload(); } catch (e) { toast(e.message, true); } };
  const [fx, setFx] = useState(null);
  useEffect(() => { call('/fx/status').then(setFx).catch(() => {}); }, []);
  const [busy, setBusy] = useState(false);
  const rates = async () => { setBusy(true); try { const r = await call('/currencies/update-rates', {}); toast(`${r.updated} rates updated from ${r.source}`); setFx(r.status); reload(); } catch (e) { toast(e.message, true); call('/fx/status').then(setFx).catch(() => {}); } finally { setBusy(false); } };
  const when = (t) => (t ? new Date(String(t).replace(' ', 'T') + (String(t).includes('Z') ? '' : 'Z')).toLocaleString() : '—');
  return (
    <div className="card flush"><div className="card-h"><div><h3>Currency</h3><small className="muted">Base currency is always USD. Rates update automatically every {fx?.everyHours || 12} hours – no manual entry needed.</small></div><button type="button" className="btn" disabled={busy} onClick={rates}>{busy ? 'Updating…' : 'Update rates now'}</button></div>
      <div className="pad fx-status">
        <span className={`mk-pill ${fx?.lastSuccess ? 'ok' : ''}`}>{fx?.lastSuccess ? 'Automatic rates on' : 'Waiting for the first update'}</span>
        <small> Last update: <b>{when(fx?.lastSuccess)}</b>{fx?.source ? <> from <b>{fx.source}</b>{fx.sourceDate ? ` (rates of ${fx.sourceDate})` : ''}</> : null} · Next: <b>{when(fx?.next)}</b></small>
        {fx?.error ? <p className="err small">{fx.error}</p> : null}
      </div>
      <table className="tbl mk-edit"><thead><tr><th>Code</th><th>Symbol</th><th className="r">Rate (1 {data.base} =)</th><th className="r">Decimals</th><th>Rounding</th><th>Used by</th></tr></thead>
        <tbody>{rows.map((c, i) => <tr key={c.code}><td><b>{c.code}</b></td><td><input value={c.symbol} onChange={(e) => up(i, 'symbol', e.target.value)} style={{ width: 70 }} /></td><td className="r" title="Updated automatically"><b>{Number(c.rate).toLocaleString('en', { maximumFractionDigits: 6 })}</b></td><td className="r"><input type="number" value={c.decimals} onChange={(e) => up(i, 'decimals', e.target.value)} style={{ width: 60 }} /></td>
          <td><select value={c.rounding} onChange={(e) => up(i, 'rounding', e.target.value)}><option value="none">Exact</option><option value="0.99">End in .99</option><option value="whole">Whole number</option></select></td><td>{data.countries.filter((x) => x.currency === c.code).map((x) => x.code).join(', ') || '—'}</td></tr>)}
          <tr><td colSpan="6"><button type="button" className="btn sm" onClick={() => { const code = (prompt('Currency code (3 letters, e.g. EUR)') || '').toUpperCase(); if (/^[A-Z]{3}$/.test(code) && !rows.some((r) => r.code === code)) setRows([...rows, { code, symbol: code, rate: 1, decimals: 2, rounding: 'none' }]); }}>+ Add currency</button> <small className="muted">Its rate is fetched when you save.</small></td></tr></tbody></table>
      <div className="mk-save pad"><button type="button" className="btn primary" onClick={save}>Save currencies</button></div></div>
  );
}
function PaymentsAll({ data, reload }) {
  const toast = useToast();
  const set = async (code, id, on) => { try { await call('/markets/payment', { country: code, method: id, on }); reload(); } catch (e) { toast(e.message, true); } };
  const methods = data.countries[0]?.pay || [];
  return (
    <div className="card flush"><div className="card-h"><div><h3>Payment Gateways per Country</h3><small className="muted">Keys and accounts are in Settings → Payments. Here you choose where each one is shown.</small></div></div>
      <table className="tbl"><thead><tr><th>Country</th><th>Currency</th>{methods.map((m) => <th key={m.id}>{m.name}{m.ready ? '' : <><br /><small className="muted">not set up</small></>}</th>)}</tr></thead>
        <tbody>{data.countries.filter((c) => c.active).map((c) => <tr key={c.code}><td><span className="mk-cn"><Flag code={c.code} s={22} />{c.name}</span></td><td>{c.currency}</td>{c.pay.map((p) => <td key={p.id}><Toggle on={p.on} disabled={!p.ready} onChange={(v) => set(c.code, p.id, v)} label={`${p.name} in ${c.name}`} /></td>)}</tr>)}</tbody></table></div>
  );
}

// ---------- Preview & Test ----------
function Preview({ data }) {
  const toast = useToast();
  const act = data.countries.filter((c) => c.active);
  const [country, setCountry] = useState(act[0]?.code || '');
  const [region, setRegion] = useState('');
  const [regs, setRegs] = useState([]);
  const [q, setQ] = useState('');
  const [list, setList] = useState([]);
  const [prod, setProd] = useState(null);
  const [qty, setQty] = useState(1);
  const [method, setMethod] = useState('');
  const [r, setR] = useState(null);
  useEffect(() => { call(`/regions?country=${country}`).then((x) => setRegs(x.regions.filter((y) => y.active))); setRegion(''); setMethod(''); }, [country]);
  useEffect(() => { const t = setTimeout(() => call(`/markets/products?q=${encodeURIComponent(q)}`).then((x) => { setList(x.rows); if (!prod && x.rows[0]) setProd(x.rows[0]); }), 250); return () => clearTimeout(t); }, [q]);
  useEffect(() => { if (prod && country) call('/markets/preview', { country, region, product: prod.id, qty, method }).then(setR).catch((e) => toast(e.message, true)); }, [country, region, prod?.id, qty, method]);
  return (
    <div className="mk-prev">
      <div className="card"><div className="card-h"><div><h3>Preview &amp; Test</h3><small className="muted">The same maths as the store, cart and checkout – check a market before customers see it.</small></div></div>
        <div className="row"><Select label="Country" value={country} onChange={setCountry} options={act.map((c) => [c.code, c.name])} /><Select label="State / Province" value={region} onChange={setRegion} options={[['', regs.length ? 'Any (country rate)' : '—'], ...regs.map((x) => [x.code, x.name])]} /></div>
        <div className="field"><span>Product</span><div className="mk-search wide"><Ico n="search" s={16} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={prod ? prod.title : 'Search product (name or SKU)…'} />{q && list.length ? <div className="mk-sugg">{list.map((p) => <button key={p.id} type="button" onClick={() => { setProd(p); setQ(''); }}>{p.title}<small>{p.sku}</small></button>)}</div> : null}</div></div>
        <div className="row"><Input label="Quantity" type="number" value={qty} onChange={(v) => setQty(Math.max(1, Number(v) || 1))} />{r?.cart.methods?.length ? <Select label="Delivery" value={method || r.cart.method || ''} onChange={(v) => setMethod(v)} options={r.cart.methods.map((m) => [m.id, `${m.name} – ${m.price ? m.price.toFixed(2) : 'Free'}`])} /> : <span />}</div>
      </div>
      <div className="card mk-result">{!r ? <div className="skeleton" style={{ height: 260 }} /> : <>
        <div className="mk-rh">{r.product.image ? <img src={r.product.image} alt="" /> : null}<div><b>{r.product.title}</b><small>{r.product.sku} · {r.country}{r.region ? ` → ${r.region}` : ''}</small></div></div>
        <dl className="mk-steps">
          {r.steps.map((s, i) => <div key={i}><dt>{s.label}{s.name ? ` (${s.name})` : ''}</dt><dd>{s.raw != null ? money(s.raw, data.base) : pct(s.pct)}</dd></div>)}
          <div><dt>After markup ({data.base})</dt><dd>{money(r.markedBase, data.base)}</dd></div>
          {r.currency !== data.base ? <div><dt>Currency {data.base} → {r.currency}</dt><dd>× {Number(r.fx).toFixed(4)}</dd></div> : null}
          <div><dt>{r.taxLabel} {r.taxRate}%</dt><dd>{r.taxIncluded ? 'included in price' : 'added at checkout'}</dd></div>
          <div className="mk-final"><dt>Final price</dt><dd>{r.unitText}</dd></div>
        </dl>
        <dl className="mk-steps cart">
          <div><dt>Items ({qty})</dt><dd>{r.fmt.subtotal}</dd></div>
          <div><dt>Delivery</dt><dd>{r.fmt.shipping}</dd></div>
          <div><dt>{r.taxLabel}</dt><dd>{r.taxIncluded ? `${r.fmt.tax} incl.` : r.fmt.tax}</dd></div>
          <div className="mk-final"><dt>Cart total</dt><dd>{r.fmt.total}</dd></div>
        </dl>
        {r.cart.errors?.length ? <p className="small red">{r.cart.errors.join(' ')}</p> : null}
        <p className="small"><b>Payment:</b> {r.payments.join(', ') || 'none switched on for this country'} · <b>Currency:</b> {r.currency}</p>
      </>}</div>
    </div>
  );
}

// ---------- detection settings ----------
function SetRow({ title, help, children }) { return <div className="mk-setrow"><span><b>{title}</b>{help ? <small>{help}</small> : null}</span><div>{children}</div></div>; }
function DetectSettings({ data, reload, pick, onImport, onExport }) {
  const toast = useToast();
  const { data: st } = useLoad(() => call('/settings'), []);
  const [f, setF] = useState(null);
  useEffect(() => { if (st) setF({ geo_detect: data.detect.mode, geo_language: data.detect.language ? '1' : '0', geo_locate_button: data.detect.locate ? '1' : '0', geo_google: data.detect.google ? '1' : '0', default_country: data.primary, google_places_key: st.settings?.google_places_key || '' }); }, [st]);
  if (!f) return <div className="card skeleton" style={{ height: 300 }} />;
  const on = (k) => f[k] === '1';
  const flip = (k) => (v) => setF({ ...f, [k]: v ? '1' : '0' });
  const save = async () => { try { await call('/settings', { settings: { ...f, google_places_key: f.google_places_key.trim() } }); toast('Saved'); reload(); } catch (e) { toast(e.message, true); } };
  const prim = data.countries.find((c) => c.code === f.default_country) || {};
  const active = data.countries.filter((c) => c.active);
  return (
    <div className="mk-set">
      <div className="card"><div className="card-h"><h3>Customer country &amp; redirection</h3><button type="button" className="btn primary sm" onClick={save}>Save settings</button></div>
        <SetRow title="Primary market" help="Shown first when the country is not known. Its currency is your base for reports."><select value={f.default_country} onChange={(e) => setF({ ...f, default_country: e.target.value })}>{active.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}</select></SetRow>
        <SetRow title="Choose the market automatically" help="From the browser time zone – no permission pop-up. A country the customer picks is always kept."><Toggle on={f.geo_detect !== 'default'} onChange={(v) => setF({ ...f, geo_detect: v ? 'auto' : 'default' })} label="Automatic market" /></SetRow>
        <SetRow title="Google location detection" help="Google Geolocation API finds the visitor's country from their connection (no pop-up), then their currency is applied. Needs the Google key below with Geolocation API + Geocoding API enabled. Time zone is used if Google gives no answer."><Toggle on={on('geo_google')} onChange={flip('geo_google')} label="Google geolocation" /></SetRow>
        <SetRow title="Also use the browser language" help="en-GB → United Kingdom. Off is safer: many Indian browsers say en-GB."><Toggle on={on('geo_language')} onChange={flip('geo_language')} label="Browser language" /></SetRow>
        <SetRow title="“Use my location” button" help="Exact country and state from the phone GPS (Google Geocoding API)."><Toggle on={on('geo_locate_button')} onChange={flip('geo_locate_button')} label="Use my location" /></SetRow>
        <p className="muted small">Turn redirection off for one country in Countries &amp; Regions → General.</p>
      </div>
      <div className="card mk-sum"><div className="card-h"><h3>Markets summary</h3><span className="mk-pill ok">{active.length} active</span></div>
        <div className="mk-sum-prim"><Flag code={prim.code} s={40} /><div><b>{prim.name || '—'}</b><small>Primary market · {prim.currency || data.base} · {pct(prim.price_adjust)} markup</small></div></div>
        <div className="mk-sum-flags">{active.slice(0, 16).map((c) => <button key={c.code} type="button" title={c.name} onClick={() => pick('markets', c.code)}><Flag code={c.code} s={26} /></button>)}{active.length > 16 ? <span>+{active.length - 16}</span> : null}</div>
        <div className="mk-sum-links">{[['markets', 'globe', 'Countries & Regions'], ['pricing', 'percent', 'Pricing & Markup'], ['delivery', 'truck', 'Delivery Zones'], ['taxes', 'page', 'Taxes (VAT/GST)'], ['currency', 'card', 'Currency'], ['payments', 'lock', 'Payments']].map(([t, ic, l]) => <button key={t} type="button" onClick={() => pick(t)}><Ico n={ic} s={16} /><span>{l}</span><i>›</i></button>)}</div>
      </div>
      <div className="card"><div className="card-h"><h3>Google Maps (address suggestions &amp; location)</h3><span className={`mk-pill ${f.google_places_key ? 'ok' : 'off'}`}>{f.google_places_key ? 'Connected' : 'Not set'}</span></div>
        <Input label="Browser API key" value={f.google_places_key} onChange={(v) => setF({ ...f, google_places_key: v })} placeholder="AIza…" autoComplete="off" help="Google Cloud → APIs: turn on Places API (New), Maps JavaScript API and Geocoding API. Restrict the key to your website address." />
      </div>
      <div className="card"><div className="card-h"><h3>Import / Export</h3></div>
        <p className="muted small">One file with countries, states, pricing rules, delivery methods and currencies – a backup, or to copy the setup to another store.</p>
        <div className="mk-ie"><button type="button" className="btn" onClick={onExport}><Ico n="download" s={16} /> Export markets</button><button type="button" className="btn" onClick={onImport}><Ico n="upload" s={16} /> Import file</button></div>
      </div>
      <div className="mk-savebar"><button type="button" className="btn primary" onClick={save}>Save settings</button></div>
    </div>
  );
}
