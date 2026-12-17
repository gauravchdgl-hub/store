// Automatic exchange rates.
// - USD is the permanent base currency: every price in the admin is USD, every rate is "1 USD = x".
// - Rates come from an online API every 12 hours (scheduler below, or `npm run fx` from a system cron).
// - A rate is only replaced by a fresh, sane value. If the API fails, the last good rate stays in use.
// - Website, checkout, feeds and the mobile app all read the same `currencies` table (via store.js / ctxFor).
import { db, now } from './db.js';
import { invalidate } from './store.js';

export const BASE = 'USD';
const EVERY_MS = 12 * 3600e3;   // full refresh
const RETRY_MS = 60 * 60e3;     // after a failed run, try again in an hour
const TICK_MS = 15 * 60e3;      // how often the scheduler checks whether a run is due
const MAX_JUMP = 0.25;          // a currency moving more than 25 % in one step is treated as a bad value (kept old)

// ---------- country → currency for all of Europe ----------
// [code, name, currency, VAT %, reduced VAT %, VAT included in price, tax label]
// VAT is only used when a country is added for the first time; existing countries keep the owner's settings.
export const EUROPE = [
  // euro area (Bulgaria joined on 1 Jan 2026, Croatia 2023)
  ['AT', 'Austria', 'EUR', 20, 10, 1, 'VAT'], ['BE', 'Belgium', 'EUR', 21, 6, 1, 'VAT'], ['BG', 'Bulgaria', 'EUR', 20, 9, 1, 'VAT'],
  ['HR', 'Croatia', 'EUR', 25, 5, 1, 'VAT'], ['CY', 'Cyprus', 'EUR', 19, 5, 1, 'VAT'], ['EE', 'Estonia', 'EUR', 24, 9, 1, 'VAT'],
  ['FI', 'Finland', 'EUR', 25.5, 13.5, 1, 'VAT'], ['FR', 'France', 'EUR', 20, 5.5, 1, 'VAT'], ['DE', 'Germany', 'EUR', 19, 7, 1, 'VAT'],
  ['GR', 'Greece', 'EUR', 24, 13, 1, 'VAT'], ['IE', 'Ireland', 'EUR', 23, 13.5, 1, 'VAT'], ['IT', 'Italy', 'EUR', 22, 10, 1, 'VAT'],
  ['LV', 'Latvia', 'EUR', 21, 12, 1, 'VAT'], ['LT', 'Lithuania', 'EUR', 21, 12, 1, 'VAT'], ['LU', 'Luxembourg', 'EUR', 17, 8, 1, 'VAT'],
  ['MT', 'Malta', 'EUR', 18, 7, 1, 'VAT'], ['NL', 'Netherlands', 'EUR', 21, 9, 1, 'VAT'], ['PT', 'Portugal', 'EUR', 23, 6, 1, 'VAT'],
  ['SK', 'Slovakia', 'EUR', 23, 5, 1, 'VAT'], ['SI', 'Slovenia', 'EUR', 22, 9.5, 1, 'VAT'], ['ES', 'Spain', 'EUR', 21, 10, 1, 'VAT'],
  // EU, own currency
  ['CZ', 'Czechia', 'CZK', 21, 12, 1, 'VAT'], ['DK', 'Denmark', 'DKK', 25, 25, 1, 'VAT'], ['HU', 'Hungary', 'HUF', 27, 18, 1, 'VAT'],
  ['PL', 'Poland', 'PLN', 23, 8, 1, 'VAT'], ['RO', 'Romania', 'RON', 21, 11, 1, 'VAT'], ['SE', 'Sweden', 'SEK', 25, 12, 1, 'VAT'],
  // rest of Europe
  ['GB', 'United Kingdom', 'GBP', 20, 0, 1, 'VAT'], ['CH', 'Switzerland', 'CHF', 8.1, 2.6, 1, 'VAT'], ['LI', 'Liechtenstein', 'CHF', 8.1, 2.6, 1, 'VAT'],
  ['NO', 'Norway', 'NOK', 25, 15, 1, 'VAT'], ['IS', 'Iceland', 'ISK', 0, 0, 0, 'Tax'], ['MC', 'Monaco', 'EUR', 20, 5.5, 1, 'VAT'],
  ['AD', 'Andorra', 'EUR', 0, 0, 0, 'Tax'], ['SM', 'San Marino', 'EUR', 0, 0, 0, 'Tax'], ['VA', 'Vatican City', 'EUR', 0, 0, 0, 'Tax'],
  ['ME', 'Montenegro', 'EUR', 0, 0, 0, 'Tax'], ['XK', 'Kosovo', 'EUR', 0, 0, 0, 'Tax'], ['AL', 'Albania', 'ALL', 0, 0, 0, 'Tax'],
  ['BA', 'Bosnia and Herzegovina', 'BAM', 0, 0, 0, 'Tax'], ['MK', 'North Macedonia', 'MKD', 0, 0, 0, 'Tax'], ['RS', 'Serbia', 'RSD', 0, 0, 0, 'Tax'],
  ['MD', 'Moldova', 'MDL', 0, 0, 0, 'Tax'], ['UA', 'Ukraine', 'UAH', 0, 0, 0, 'Tax'], ['TR', 'Türkiye', 'TRY', 0, 0, 0, 'Tax'],
  ['GI', 'Gibraltar', 'GBP', 0, 0, 0, 'Tax'], ['JE', 'Jersey', 'GBP', 0, 0, 0, 'Tax'], ['GG', 'Guernsey', 'GBP', 0, 0, 0, 'Tax'],
  ['IM', 'Isle of Man', 'GBP', 20, 5, 1, 'VAT'], ['FO', 'Faroe Islands', 'DKK', 0, 0, 0, 'Tax'], ['AX', 'Åland Islands', 'EUR', 0, 0, 0, 'Tax'],
];
// symbol, decimals shown, rough rate per 1 USD (only used until the first successful update)
export const CURRENCY_META = {
  USD: ['$', 2, 1], EUR: ['€', 2, 0.86], GBP: ['£', 2, 0.75], CHF: ['CHF ', 2, 0.8], SEK: ['kr ', 2, 9.5], NOK: ['kr ', 2, 10.2],
  DKK: ['kr ', 2, 6.4], PLN: ['zł ', 2, 3.65], CZK: ['Kč ', 0, 21], HUF: ['Ft ', 0, 335], RON: ['lei ', 2, 4.4], ISK: ['kr ', 0, 125],
  ALL: ['L ', 0, 85], BAM: ['KM ', 2, 1.68], MKD: ['ден ', 0, 53], RSD: ['RSD ', 0, 101], MDL: ['L ', 2, 17], UAH: ['₴', 2, 41.5], TRY: ['₺', 2, 42],
};

/** first boot (and after an update of this file): make sure every European country and currency exists */
export async function ensureEurope() {
  const done = await db.val("SELECT v FROM settings WHERE k = 'fx_europe_version'");
  const VERSION = '1';
  for (const [code, [symbol, decimals, rate]] of Object.entries(CURRENCY_META)) {
    if (!(await db.get('SELECT code FROM currencies WHERE code = ?', [code]))) await db.insert('currencies', { code, symbol, rate, decimals, rounding: 'none', active: 1 });
  }
  await db.run('UPDATE currencies SET rate = 1 WHERE code = ?', [BASE]);
  if (done === VERSION) return;
  // one time only: the owner can switch a country off later and it stays off
  const tpl = await db.get("SELECT shipping_fee, free_over, delivery_days FROM countries WHERE code IN ('DE','FR','NL','IE','GB') AND active = 1 ORDER BY code LIMIT 1")
    || { shipping_fee: 14.99, free_over: 99, delivery_days: '7–12 business days' };
  for (const [code, name, currency, tax_rate, tax_reduced, tax_included, tax_label] of EUROPE) {
    const ex = await db.get('SELECT code FROM countries WHERE code = ?', [code]);
    if (ex) await db.run('UPDATE countries SET currency = ?, active = 1 WHERE code = ?', [currency, code]);
    else await db.insert('countries', { code, name, currency, tax_rate, tax_reduced, tax_included, tax_label, sort: 50, ...tpl, active: 1 });
  }
  await db.upsert('settings', { k: 'fx_europe_version', v: VERSION }, ['k']);
  await db.upsert('settings', { k: 'base_currency', v: BASE }, ['k']);
}

// ---------- rate providers (all return { rates: { EUR: 0.86, … }, source, date } with 1 USD = rate) ----------
const getJSON = async (url) => {
  const r = await fetch(url, { signal: AbortSignal.timeout(20000), headers: { Accept: 'application/json', 'User-Agent': 'DesiStore-FX/1.0' } });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
};
const PROVIDERS = [
  // 1. ExchangeRate-API with your own key (EXCHANGE_RATE_API_KEY) – no attribution needed
  async () => {
    const key = process.env.EXCHANGE_RATE_API_KEY;
    if (!key) return null;
    const j = await getJSON(`https://v6.exchangerate-api.com/v6/${encodeURIComponent(key)}/latest/${BASE}`);
    if (j.result !== 'success' || !j.conversion_rates) throw new Error(j['error-type'] || 'bad answer');
    return { rates: j.conversion_rates, source: 'exchangerate-api.com', date: j.time_last_update_utc };
  },
  // 2. ExchangeRate-API open access – no key, 160+ currencies, daily; attribution link shown in the footer
  async () => {
    const j = await getJSON(`https://open.er-api.com/v6/latest/${BASE}`);
    if (j.result !== 'success' || !j.rates) throw new Error(j['error-type'] || 'bad answer');
    return { rates: j.rates, source: 'open.er-api.com', date: j.time_last_update_utc, attribution: true };
  },
  // 3. Frankfurter (European Central Bank reference rates) – no key; fewer currencies, the rest keep their last rate
  async () => {
    const j = await getJSON(`https://api.frankfurter.dev/v1/latest?base=${BASE}`);
    if (!j.rates) throw new Error('bad answer');
    return { rates: { ...j.rates, [BASE]: 1 }, source: 'frankfurter.dev (ECB)', date: j.date };
  },
];

const setS = (k, v) => db.upsert('settings', { k, v: String(v ?? '') }, ['k']);
const getS = (k) => db.val('SELECT v FROM settings WHERE k = ?', [k]);
const ts = (s) => (s ? Date.parse(String(s).replace(' ', 'T') + 'Z') || 0 : 0);

/**
 * Fetch and save rates. Safe to call any time; never throws.
 * Returns { ok, source, updated, kept, failed:[codes], error }
 */
export async function updateRates({ reason = 'schedule' } = {}) {
  const errors = [];
  let got = null;
  for (const p of PROVIDERS) {
    try { got = await p(); if (got) break; } catch (e) { errors.push(e.message); }
  }
  await setS('fx_last_attempt', now());
  if (!got) {
    const error = `All exchange-rate services failed (${errors.join('; ') || 'no answer'}) – the last saved rates stay in use.`;
    await setS('fx_last_error', error);
    console.warn('[fx]', error);
    return { ok: false, error };
  }
  const rows = await db.all('SELECT code, rate FROM currencies');
  let updated = 0; const kept = []; const missing = [];
  const placeholder = !(await getS('fx_last_success'));  // first ever update: seed rates are only rough
  for (const c of rows) {
    if (c.code === BASE) { await db.run('UPDATE currencies SET rate = 1 WHERE code = ?', [BASE]); continue; }
    const fresh = Number(got.rates[c.code]);
    if (!(fresh > 0) || !Number.isFinite(fresh)) { missing.push(c.code); continue; }
    const old = Number(c.rate);
    // a huge one-step jump is almost always a bad feed value: keep the old rate unless the old one was a placeholder
    if (old > 0 && !placeholder && Math.abs(fresh / old - 1) > MAX_JUMP) { kept.push(`${c.code} ${old}→${fresh}`); continue; }
    await db.run('UPDATE currencies SET rate = ? WHERE code = ?', [Number(fresh.toPrecision(10)), c.code]);
    updated++;
  }
  await setS('fx_last_success', now());
  await setS('fx_source', got.source);
  await setS('fx_source_date', got.date || '');
  await setS('fx_attribution', got.attribution ? '1' : '0');
  await setS('fx_last_error', kept.length ? `Unusual jump – kept the old rate for: ${kept.join(', ')}` : missing.length ? `Not in ${got.source}: ${missing.join(', ')} (last saved rate kept)` : '');
  await invalidate();
  console.log(`[fx] ${updated} rates from ${got.source} (${reason})${kept.length ? `, kept ${kept.length}` : ''}${missing.length ? `, missing ${missing.join(',')}` : ''}`);
  return { ok: true, source: got.source, date: got.date, updated, kept, missing };
}

/** status for the admin */
export async function fxStatus() {
  const [success, attempt, error, source, date] = await Promise.all(['fx_last_success', 'fx_last_attempt', 'fx_last_error', 'fx_source', 'fx_source_date'].map(getS));
  const next = ts(success) ? new Date(ts(success) + EVERY_MS).toISOString() : null;
  return { base: BASE, lastSuccess: success || null, lastAttempt: attempt || null, error: error || '', source: source || '', sourceDate: date || '', next, everyHours: EVERY_MS / 3600e3, keyed: !!process.env.EXCHANGE_RATE_API_KEY };
}

// ---------- scheduler (runs inside the app; several app processes never update at the same time) ----------
let seen = 0;
async function tick() {
  const success = ts(await getS('fx_last_success'));
  const attempt = ts(await getS('fx_last_attempt'));
  // another process (or `npm run fx`) updated the rates → just reload them here
  if (success > seen) { if (seen) await invalidate(); seen = success; }
  const due = Date.now() - success >= EVERY_MS && Date.now() - attempt >= (success >= attempt ? 0 : RETRY_MS);
  if (!due) return;
  // claim the run: only the process that moves fx_last_attempt forward does the update
  const claim = now();
  const r = await db.run("UPDATE settings SET v = ? WHERE k = 'fx_last_attempt' AND (v IS NULL OR v = '' OR v < ?)", [claim, new Date(Date.now() - 10 * 60e3).toISOString().slice(0, 19).replace('T', ' ')]);
  const exists = await getS('fx_last_attempt');
  if (exists && !(r && r.changes)) return;
  const out = await updateRates({ reason: 'every 12 hours' });
  if (out.ok) seen = ts(await getS('fx_last_success'));
}
export function startFxJobs() {
  if (process.env.FX_AUTO === '0') return;  // e.g. when a system cron runs `npm run fx` instead
  setTimeout(() => tick().catch((e) => console.error('[fx]', e.message)), 20e3).unref();
  setInterval(() => tick().catch((e) => console.error('[fx]', e.message)), TICK_MS).unref();
}
