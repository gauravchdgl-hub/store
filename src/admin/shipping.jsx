// Settings → Shipping methods (Standard, Express …) with country lists, flat + per-kg price, free-over and delivery days.
import React, { useState } from 'react';
import { call, useLoad, Card, Input, Check, Empty, useToast } from './kit.jsx';

const blank = { name: '', description: '', countries: '*', price: '', per_kg: '', free_over: '', min_days: '', max_days: '', active: 1, sort: 0 };
export function ShippingMethods() {
  const toast = useToast();
  const { data, reload } = useLoad(() => call('/shipping-methods'), []);
  const [ed, setEd] = useState(null);
  if (!data) return <Empty>Loading…</Empty>;
  const save = async (body) => { try { await call('/shipping-methods', body); toast(body.action === 'delete' ? 'Deleted' : 'Saved'); setEd(null); reload(); } catch (e) { toast(e.message, true); } };
  const up = (k) => (v) => setEd({ ...ed, [k]: v });
  return (
    <>
      <div className="pagehead"><h1>Shipping methods</h1><button className="btn primary" onClick={() => setEd({ ...blank })}>Add method</button></div>
      <p className="muted">With no method, each country's own shipping fee is used (Countries, tax & currency). Add methods to let customers choose, e.g. <b>Standard</b> and <b>Express</b>. Prices are in {data.base}, without tax; customers see their own currency.</p>
      <div className="cols wide">
        <Card pad={false}>
          <table className="tbl"><thead><tr><th>Method</th><th>Countries</th><th className="r">Price</th><th className="r">Per kg</th><th className="r">Free over</th><th>Days</th><th /></tr></thead>
            <tbody>{data.rows.map((m) => <tr key={m.id} className="click" onClick={() => setEd({ ...m })}><td><b>{m.name}</b>{m.active ? '' : <small className="muted"> (off)</small>}<br /><small className="muted">{m.description}</small></td><td><small>{m.countries === '*' ? 'All countries' : m.countries}</small></td><td className="r">{Number(m.price).toFixed(2)}</td><td className="r">{Number(m.per_kg) ? Number(m.per_kg).toFixed(2) : '—'}</td><td className="r">{Number(m.free_over) ? Number(m.free_over).toFixed(0) : '—'}</td><td>{m.max_days ? `${m.min_days}–${m.max_days}` : '—'}</td><td /></tr>)}</tbody></table>
          {!data.rows.length ? <Empty>No shipping methods yet.</Empty> : null}
        </Card>
        {ed ? (
          <Card title={ed.id ? 'Edit method' : 'New method'}>
            <Input label="Name (customers see it)" value={ed.name} onChange={up('name')} placeholder="Express (DHL)" />
            <Input label="Short description" value={ed.description} onChange={up('description')} placeholder="Tracked, door-to-door" />
            <Input label="Countries" value={ed.countries} onChange={up('countries')} help="* = all countries, or a list of country codes: US, CA, GB" />
            <div className="row"><Input label="Price" type="number" value={ed.price} onChange={up('price')} /><Input label="Extra per kg" type="number" value={ed.per_kg} onChange={up('per_kg')} help="Uses the variant weights" /></div>
            <div className="row"><Input label="Free when the order is over" type="number" value={ed.free_over} onChange={up('free_over')} help="0 = never free" /><Input label="Sort" type="number" value={ed.sort} onChange={up('sort')} /></div>
            <div className="row"><Input label="Delivery from (days)" type="number" value={ed.min_days} onChange={up('min_days')} /><Input label="to (days)" type="number" value={ed.max_days} onChange={up('max_days')} /></div>
            <Check label="Active" value={ed.active} onChange={(v) => setEd({ ...ed, active: v ? 1 : 0 })} />
            <div className="row"><button className="btn primary" onClick={() => save(ed)}>Save</button><button className="btn ghost" onClick={() => setEd(null)}>Cancel</button>{ed.id ? <button className="btn danger" onClick={() => confirm('Delete this method?') && save({ id: ed.id, action: 'delete' })}>Delete</button> : null}</div>
          </Card>
        ) : <Card><p className="muted">Click a method to edit it.</p></Card>}
      </div>
    </>
  );
}
