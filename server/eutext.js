// One-time text update: the shop sells in the UK & Europe only, so old "worldwide" / "USA & Canada" wording
// in saved settings, theme sections, pages and e-mails is replaced (also in drafts). Runs once (setting eu_text_v1).
import { db } from './db.js';
import { setting, invalidate } from './store.js';

export const SEO_TITLE = 'Desi Store – Indian Grocery Store Online in UK & Europe';
export const SEO_DESC = 'Authentic Indian groceries delivered across the UK & Europe – atta, rice, dals, spices, snacks, tea & home essentials from brands you trust.';
// longest first; [old, new]
export const EU_SWAPS = [
  ['Desi Store – Indian Groceries, Ayurveda & Beauty Delivered Worldwide', SEO_TITLE],
  ['Shop 100% genuine Indian groceries, spices, snacks, Ayurvedic and beauty products from trusted brands, shipped worldwide.', SEO_DESC],
  ['🇺🇸 United States (USA)\\n🇨🇦 Canada', '🇬🇧 United Kingdom\\n🇪🇺 All EU countries\\n🇨🇭 Switzerland & 🇳🇴 Norway'],
  ['🇺🇸 United States (USA)\n🇨🇦 Canada', '🇬🇧 United Kingdom\n🇪🇺 All EU countries\n🇨🇭 Switzerland & 🇳🇴 Norway'],
  ['Authentic Indian Products, Delivered to the USA & Canada', 'Authentic Indian Products, Delivered Across the UK & Europe'],
  ['to your doorstep worldwide', 'to your doorstep across the UK & Europe'],
  ['the USA, Canada & UK', 'the UK & Europe'], ['USA, Canada & UK', 'UK & Europe'],
  ['the USA &amp; Canada', 'the UK &amp; Europe'], ['USA &amp; Canada', 'UK &amp; Europe'],
  ['the USA and Canada', 'the UK and Europe'], ['USA and Canada', 'UK and Europe'],
  ['across the USA & Canada', 'across the UK & Europe'], ['to USA & Canada', 'across UK & Europe'], ['USA & Canada', 'UK & Europe'],
  ['Bestsellers in the USA', 'Bestsellers in Europe'], ['Delivered to the USA', 'Delivered Across Europe'],
  ['"title":"USA Shipping"', '"title":"UK Shipping"'], ['"dl_usa_title":"USA Shipping"', '"dl_usa_title":"UK Shipping"'], ['"dl_ca_title":"Canada Shipping"', '"dl_ca_title":"EU Shipping"'],
  ['Properly Packed for International Shipping', 'Properly Packed for Delivery Across Europe'],
  ['International Shipping Worldwide', 'Delivery Across UK & Europe'], ['Delivery Across Europe Worldwide', 'Delivery Across UK & Europe'],
  ['authentic Indian products worldwide', 'authentic Indian products in the UK & Europe'],
  ['Reliable International Shipping', 'Reliable Delivery Across UK & Europe'], ['International Shipping', 'Delivery Across Europe'],
  ['Authentic Indian products, delivered worldwide', 'Authentic Indian products, delivered across the UK & Europe'],
  ['We ship worldwide.', 'We deliver across the UK and Europe.'],
  ['"ship_note":"Worldwide"', '"ship_note":"UK & Europe"'], ['Ships Worldwide', 'Ships across UK & Europe'],
  ['shipped worldwide', 'delivered across the UK & Europe'], ['delivered worldwide', 'delivered across the UK & Europe'], ['Delivered Worldwide', 'Delivered Across the UK & Europe'],
];
// plain text columns (JSON columns are handled value by value below, so quotes and spacing never matter)
const COLS = { settings: ['v'], pages: ['title', 'body', 'seo_title', 'seo_description'], notify_templates: ['subject', 'body'],
  brands: ['tagline', 'description', 'data'], categories: ['description'], products: ['body_html', 'seo_description'] };
const JSON_COLS = [['templates', 'k', 'data'], ['drafts', 'k', 'data'], ['pages', 'id', 'sections']];
/** one text value → UK & Europe wording */
export function euText(v) {
  if (typeof v !== 'string') return v;
  if (v.trim() === 'Worldwide') return 'UK & Europe';
  let out = v;
  for (const [a, b] of EU_SWAPS) if (!a.startsWith('"') && out.includes(a)) out = out.split(a).join(b);
  // leftovers in theme texts (not used for brand descriptions, where "loved worldwide" is about the brand)
  return out.replace(/\bdelivery worldwide\b/g, 'delivery across the UK & Europe').replace(/\bcustomers worldwide\b/g, 'customers across the UK & Europe')
    .replace(/\nWorldwide\b/g, '\nAcross Europe').replace(/\bShip\s+Worldwide\b/g, 'Ship Across Europe').replace(/\bworldwide\b/g, 'across the UK & Europe').replace(/\bWorldwide\b/g, 'Across Europe');
}
export const euDeep = (x) => (Array.isArray(x) ? x.map(euDeep) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, euDeep(v)])) : euText(x));

export async function applyEuText() {
  if (setting('eu_text_v3') === '1') return 0;
  let n = 0;
  for (const [t, cols] of Object.entries(COLS)) for (const c of cols) for (const [a, b] of EU_SWAPS) {
    try { n += (await db.run(`UPDATE ${t} SET ${c} = REPLACE(${c}, ?, ?) WHERE ${c} LIKE ?`, [a, b, `%${a}%`]))?.changes || 0; } catch { /* column not in this table */ }
  }
  for (const [t, key, col] of JSON_COLS) {
    let rows = []; try { rows = await db.all(`SELECT ${key} AS id, ${col} AS v FROM ${t}`); } catch { continue; }
    for (const r of rows) {
      let j; try { j = JSON.parse(r.v); } catch { continue; }
      const nv = JSON.stringify(euDeep(j));
      if (nv !== JSON.stringify(j)) { await db.run(`UPDATE ${t} SET ${col} = ? WHERE ${key} = ?`, [nv, r.id]); n++; }
    }
  }
  if (!setting('email_areas') || /United States|Canada/.test(setting('email_areas'))) await db.upsert('settings', { k: 'email_areas', v: 'United Kingdom, Europe' }, ['k']);
  await db.upsert('settings', { k: 'eu_text_v3', v: '1' }, ['k']);
  await invalidate();
  console.log(`[eu-text] ${n} texts changed to UK & Europe wording`);
  return n;
}
