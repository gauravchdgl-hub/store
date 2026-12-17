// Product options (Weight, Size, Pack, Colour…) and the variant for every combination.
import React, { useState } from 'react';

const PRESETS = [
  ['Weight', '100 g, 250 g, 500 g, 1 kg'],
  ['Pack', 'Single, Pack of 2, Pack of 3'],
  ['Size', 'S, M, L, XL'],
  ['Volume', '100 ml, 250 ml, 500 ml, 1 L'],
  ['Colour', 'Red, Blue, Green'],
  ['Flavour', 'Original, Masala, Mint'],
];
const split = (t) => [...new Set(String(t || '').split(',').map((x) => x.trim()).filter(Boolean))];

/** every combination of the option values, e.g. [["500 g","Single"],["500 g","Pack of 2"],…] */
export function combos(opts) {
  let out = [[]];
  for (const o of opts) { const vals = split(o.values); if (!vals.length) continue; out = out.flatMap((c) => vals.map((v) => [...c, v])); }
  return out.filter((c) => c.length);
}

/** options from the saved product: names + the values used by its variants */
export function optionsFrom(names, variants) {
  return (names || []).map((n, i) => ({ name: n, values: [...new Set(variants.map((v) => v[`option${i + 1}`]).filter(Boolean))].join(', ') }));
}

export function OptionsBuilder({ names, variants, onChange }) {
  const [opts, setOpts] = useState(() => (names?.length ? optionsFrom(names, variants) : []));
  const used = opts.map((o) => o.name.trim().toLowerCase());
  const upd = (n) => setOpts(n);
  const add = (name = '', values = '') => { if (opts.length < 3) upd([...opts, { name, values }]); };
  const list = combos(opts.filter((o) => o.name.trim()));
  const named = opts.filter((o) => o.name.trim() && split(o.values).length);
  const generate = () => {
    if (!named.length) return;
    const key = (arr) => arr.map((x) => String(x || '').toLowerCase()).join('|');
    const old = new Map(variants.map((v) => [key([v.option1, v.option2, v.option3].slice(0, named.length)), v]));
    const base = variants[0] || {};
    const next = combos(named).map((c) => {
      const hit = old.get(key(c));
      const o = { option1: c[0] || null, option2: c[1] || null, option3: c[2] || null, title: c.join(' / ') };
      return hit ? { ...hit, ...o } : { ...o, price: base.price ?? '', compare_at: base.compare_at ?? '', sku: '', barcode: '', stock: 0, track: base.track ?? 1, continue_selling: base.continue_selling ?? 0, weight_g: base.weight_g ?? 0 };
    });
    const lost = variants.filter((v) => v.id && !next.some((n) => n.id === v.id)).length;
    if (lost && !window.confirm(`${lost} existing variant(s) do not match these options and will be removed when you save. Continue?`)) return;
    onChange(named.map((o) => o.name.trim()), next);
  };
  return (
    <div className="optb">
      {opts.length ? opts.map((o, i) => (
        <div className="optb-row" key={i}>
          <label className="field"><span>Option {i + 1}</span>
            <input list="optb-names" value={o.name} placeholder="Weight" onChange={(e) => { const n = [...opts]; n[i] = { ...o, name: e.target.value }; upd(n); }} />
          </label>
          <label className="field optb-vals"><span>Values (comma separated)</span>
            <input value={o.values} placeholder="500 g, 1 kg, 5 kg" onChange={(e) => { const n = [...opts]; n[i] = { ...o, values: e.target.value }; upd(n); }} />
            <span className="optb-chips">{split(o.values).map((v) => <em key={v}>{v}</em>)}</span>
          </label>
          <button type="button" className="x" title="Remove option" onClick={() => upd(opts.filter((_, k) => k !== i))}>✕</button>
        </div>
      )) : <p className="muted small">No options yet – the product has one price. Add an option if it comes in different weights, sizes, packs, colours or flavours.</p>}
      <datalist id="optb-names">{PRESETS.map(([n]) => <option key={n} value={n} />)}</datalist>
      {opts.length < 3 ? <div className="optb-presets">
        <span className="muted small">Quick add:</span>
        {PRESETS.filter(([n]) => !used.includes(n.toLowerCase())).map(([n, v]) => <button type="button" key={n} className="chip" onClick={() => add(n, v)}>+ {n}</button>)}
        <button type="button" className="chip" onClick={() => add()}>+ Other option</button>
      </div> : null}
      {named.length ? <div className="optb-go">
        <span className="small">{list.length} variant{list.length === 1 ? '' : 's'} ({named.map((o) => `${split(o.values).length} ${o.name.trim()}`).join(' × ')})</span>
        <button type="button" className="btn" onClick={generate}>Create / update variants</button>
      </div> : null}
    </div>
  );
}
