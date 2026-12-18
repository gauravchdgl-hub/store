// Pack sizes: the catalogue came with "Pack of 1 / 4 / 6". The shop sells "Pack of 1 / 2 / 4":
// every "Pack of 6" becomes "Pack of 2" (price, compare price, weight and SKU worked out from the Pack of 1 next to it).
// Pictures, stock rules and everything else of the product stay as they are.
import { db } from './db.js';
import { refreshProduct } from './products.js';
import { setting } from './store.js';

const packN = (v) => { const m = /^\s*pack\s+of\s+(\d+)\s*$/i.exec(String(v || '')); return m ? Number(m[1]) : 0; };
const r2 = (x) => Math.round(x * 100) / 100;

/** ids = only these products (after an import); empty = the whole catalogue. Returns how many products changed. */
export async function packs124(ids = null) {
  const raw = setting('pack2_discount'); const off = Math.min(30, Math.max(0, raw === '' || raw == null || isNaN(Number(raw)) ? 3 : Number(raw))) / 100; // Pack of 2 is a little cheaper than 2 × Pack of 1
  const where = ids && ids.length ? `WHERE product_id IN (${ids.map(() => '?').join(',')})` : '';
  const pids = (await db.all(`SELECT DISTINCT product_id FROM variants ${where ? `${where} AND` : 'WHERE'} (LOWER(option1) = 'pack of 6' OR LOWER(option2) = 'pack of 6' OR LOWER(option3) = 'pack of 6')`, ids && ids.length ? ids : [])).map((r) => r.product_id);
  let changed = 0;
  for (const pid of pids) {
    const vs = await db.all('SELECT * FROM variants WHERE product_id = ? ORDER BY sort, id', [pid]);
    const col = ['option1', 'option2', 'option3'].find((c) => vs.some((v) => packN(v[c]) === 6));
    if (!col) continue;
    const others = (v) => ['option1', 'option2', 'option3'].filter((c) => c !== col).map((c) => v[c] || '').join('|');
    let did = false;
    for (const v6 of vs.filter((v) => packN(v[col]) === 6)) {
      const v1 = vs.find((v) => packN(v[col]) === 1 && others(v) === others(v6));
      if (vs.some((v) => packN(v[col]) === 2 && others(v) === others(v6))) continue; // already has a Pack of 2
      const p1 = v1 ? Number(v1.price) : Number(v6.price) / 6;
      const c1 = v1 && v1.compare_at ? Number(v1.compare_at) : (v6.compare_at ? Number(v6.compare_at) / 6 : 0);
      const g1 = v1 ? Number(v1.weight_g) : Math.round(Number(v6.weight_g) / 6);
      const opt = { option1: v6.option1, option2: v6.option2, option3: v6.option3, [col]: 'Pack of 2' };
      const title = [opt.option1, opt.option2, opt.option3].filter(Boolean).join(' / ');
      const sku = v6.sku ? String(v6.sku).replace(/-P6$/i, '-P2') : v6.sku;
      await db.update('variants', { ...opt, title, price: r2(p1 * 2 * (1 - off)), compare_at: c1 ? r2(c1 * 2) : null, weight_g: g1 * 2, sku }, 'id = ?', [v6.id]);
      did = true;
    }
    if (!did) continue;
    // order: Pack of 1, 2, 4 (other options keep their order)
    const now = await db.all('SELECT id, option1, option2, option3, sort FROM variants WHERE product_id = ? ORDER BY sort, id', [pid]);
    const groups = [...new Set(now.map(others))];
    const sorted = [...now].sort((a, b) => groups.indexOf(others(a)) - groups.indexOf(others(b)) || (packN(a[col]) || 99) - (packN(b[col]) || 99));
    for (let i = 0; i < sorted.length; i++) await db.run('UPDATE variants SET sort = ? WHERE id = ?', [i, sorted[i].id]);
    await refreshProduct(pid);
    changed++;
  }
  return changed;
}
