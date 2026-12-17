// The store's domain. Used by Admin → Settings → General → "Change domain" and by the one-time move to desistore.eu.
// Saves the new address, rewrites links to the old domain in pages, theme, menus, e-mails, products…,
// and keeps the old domain as a 301 redirect to the new one (SEO + old links keep working).
import { db } from './db.js';
import { invalidate, setting, siteBase, isTempHost } from './store.js';
import { SECRET_KEYS } from './secrets.js';
import { fail } from './util.js';

export const DEFAULT_DOMAIN = 'https://desistore.eu';
const COLS = { settings: ['v'], templates: ['data'], drafts: ['data'], pages: ['title', 'body', 'sections', 'seo_title', 'seo_description'], menus: ['items'],
  notify_templates: ['subject', 'body'], products: ['body_html', 'seo_description', 'info'], brands: ['description', 'data'], categories: ['description'] };
const bare = (h) => h.replace(/^www\./, '');

export async function changeDomain(url, { emails = false, from = null } = {}) {
  let next;
  const raw = String(url || '').trim();
  try { next = new URL(/^https?:\/\//.test(raw) ? raw : `https://${raw}`); } catch { fail(400, 'Enter the address, e.g. https://desistore.eu'); }
  if (!/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(next.hostname)) fail(400, 'Enter the address, e.g. https://desistore.eu');
  const newHost = next.host.toLowerCase();
  const newBase = `https://${newHost}`;
  const olds = new Set();
  for (const u of [siteBase(), ...(from || [])]) { try { if (u) olds.add(new URL(/^https?:/.test(u) ? u : `https://${u}`).host.toLowerCase()); } catch { /* */ } }
  let changed = 0;
  const keep = [...SECRET_KEYS, 'old_domains', 'public_url', 'fx_source', 'fx_last_error'];
  const old = new Set(String(setting('old_domains') || '').split(',').map((d) => d.trim()).filter(Boolean));
  for (const oldHost of olds) {
    if (!oldHost || bare(oldHost) === bare(newHost)) continue;
    const swaps = [];
    for (const h of [...new Set([oldHost, bare(oldHost), `www.${bare(oldHost)}`])]) swaps.push([`https://${h}`, newBase], [`http://${h}`, newBase]);
    if (emails && !isTempHost(oldHost)) swaps.push([`@${bare(oldHost)}`, `@${bare(newHost)}`]);
    for (const [t, list] of Object.entries(COLS)) for (const c of list) for (const [a, b] of swaps) {
      try {
        const extra = t === 'settings' ? ` AND k NOT IN (${keep.map(() => '?').join(',')})` : '';
        const r = await db.run(`UPDATE ${t} SET ${c} = REPLACE(${c}, ?, ?) WHERE ${c} LIKE ?${extra}`, [a, b, `%${a}%`, ...(t === 'settings' ? keep : [])]);
        changed += r?.changes || 0;
      } catch { /* column not in this table */ }
    }
    if (!isTempHost(oldHost)) old.add(bare(oldHost));   // temporary Hostinger addresses redirect anyway
  }
  old.delete(bare(newHost));
  await db.upsert('settings', { k: 'old_domains', v: [...old].join(',') }, ['k']);
  await db.upsert('settings', { k: 'public_url', v: newBase }, ['k']);
  await invalidate();
  return { ok: true, url: newBase, old: [...olds].join(', ') || null, changed, envDiffers: !!process.env.PUBLIC_URL && process.env.PUBLIC_URL.replace(/\/$/, '') !== newBase };
}

/** one time: stores still on desistore.eu / a Hostinger preview address / no address → desistore.eu */
export async function moveToDefaultDomain() {
  if (setting('domain_v2')) return;
  const cur = String(setting('public_url') || process.env.PUBLIC_URL || '');
  let host = ''; try { host = cur ? new URL(/^https?:/.test(cur) ? cur : `https://${cur}`).host : ''; } catch { /* */ }
  const env = String(process.env.PUBLIC_URL || '');
  const envIsCustom = env && !/desistoreeurope\.store|example\.com/.test(env) && !isTempHost(new URL(/^https?:/.test(env) ? env : `https://${env}`).host) && !/desistore\.eu/.test(env);
  if (!envIsCustom && (!host || /(^|\.)desistoreeurope\.store$/.test(host) || isTempHost(host))) {
    const r = await changeDomain(DEFAULT_DOMAIN, { from: ['https://desistoreeurope.store'] });
    console.log(`[domain] store address is now ${r.url} (${r.changed} saved links updated; old domain redirects)`);
  }
  await db.upsert('settings', { k: 'domain_v2', v: '1' }, ['k']);
  await invalidate();
}
