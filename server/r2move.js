// Move the pictures that are still inside the database to Cloudflare R2 (runs in the background, can be stopped),
// and remove pictures from R2 when their records are deleted.
import { db, driver, now } from './db.js';
import { r2Enabled, r2Key, r2Put, r2Get, r2Delete, r2Test, r2AllKeys } from './r2.js';
import { EXT_OF, makeSizes } from './files.js';
import { setting } from './store.js';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './config.js';

/** public CDN address for pictures (R2 custom domain, e.g. https://cdn.desistore.eu) – only once switched on in the admin */
export const cdnUrl = () => String(process.env.R2_PUBLIC_URL || '').trim().replace(/\/+$/, '').replace(/^(?!https?:\/\/)(?=.)/, 'https://');
export const cdnBase = () => (r2Enabled() && cdnUrl() && setting('r2_cdn') === '1' ? cdnUrl() : '');
const TODO = "(storage IS NULL OR storage <> 'r2' OR COALESCE(sizes, 0) = 0)";

let running = false; let stopNow = false;
const job = (patch) => db.upsert('jobs', { k: 'r2move', updated_at: now(), ...patch }, ['k']);

export async function r2Status() {
  const inDb = await db.get("SELECT COUNT(*) AS n, COALESCE(SUM(size), 0) AS b FROM files WHERE storage IS NULL OR storage <> 'r2'");
  const inR2 = await db.get("SELECT COUNT(*) AS n, COALESCE(SUM(size), 0) AS b FROM files WHERE storage = 'r2'");
  const noSizes = Number(await db.val("SELECT COUNT(*) FROM files WHERE storage = 'r2' AND COALESCE(sizes, 0) = 0"));
  return { enabled: r2Enabled(), inDb: Number(inDb.n), dbMB: Math.round(Number(inDb.b) / 1048576), inR2: Number(inR2.n), r2MB: Math.round(Number(inR2.b) / 1048576),
    noSizes, cdnUrl: cdnUrl(), cdnOn: !!cdnBase(),
    job: await db.get("SELECT status, done, total, message, updated_at FROM jobs WHERE k = 'r2move'") };
}

export function moveToR2() {
  if (!r2Enabled()) throw Object.assign(new Error('Cloudflare R2 is not set up – add R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY and R2_BUCKET to the server environment and restart.'), { status: 400 });
  if (running) return false;
  running = true; stopNow = false;
  (async () => {
    if (!(await r2Test())) throw new Error('R2 test write/read failed – check the bucket name and the API token permissions (Object Read & Write).');
    const total = Number(await db.val(`SELECT COUNT(*) FROM files WHERE ${TODO}`));
    await job({ status: 'running', done: 0, total, message: '' });
    let done = 0, failed = 0; const bad = []; const skip = new Set();   // failed pictures stay in the database, not retried in this run
    for (;;) {
      if (stopNow || (await db.val("SELECT status FROM jobs WHERE k = 'r2move'")) === 'stopping') { stopNow = true; break; }
      if (skip.size > 500) throw new Error(`Too many pictures failed (${bad.join('; ')}) – stopped. Check R2 and try again.`);
      const ex = [...skip];
      const rows = await db.all(`SELECT id, mime, storage, data FROM files WHERE ${TODO}${ex.length ? ` AND id NOT IN (${ex.map(() => '?').join(',')})` : ''} ORDER BY id LIMIT 25`, ex);
      if (!rows.length) break;
      await Promise.all(rows.map(async (r) => {
        try {
          const inR2 = r.storage === 'r2';
          const data = inR2 ? await r2Get(r2Key(r.id, EXT_OF(r.mime))) : Buffer.from(r.data || []);
          if (!data || !data.length) throw new Error(inR2 ? 'missing in R2' : 'empty');
          if (!inR2) await r2Put(r2Key(r.id, EXT_OF(r.mime)), data, r.mime);
          const sizes = await makeSizes(r.id, data, r.mime);
          if (!sizes) throw new Error('smaller copies need the sharp package on the server');
          // only after the upload worked: empty the database copy
          await db.run("UPDATE files SET storage = 'r2', sizes = 1, data = ? WHERE id = ?", [Buffer.alloc(0), r.id]);
        } catch (e) {
          failed++; skip.add(r.id); if (bad.length < 5) bad.push(`${r.id}: ${e.message}`);
        }
        done++;
      }));
      await db.run('UPDATE jobs SET done = ?, message = ?, updated_at = ? WHERE k = ?', [done, `${failed} failed`, now(), 'r2move']);
    }
    // give the freed space back to the server
    try { if (driver === 'mysql') await db.run('OPTIMIZE TABLE files'); else await db.exec('VACUUM'); } catch { /* not allowed on every host */ }
    await job({ status: stopNow ? 'stopped' : 'done', done, total,
      message: `${done - failed} pictures in R2 with all sizes${failed ? `, ${failed} failed (${bad.join('; ')})` : ''}${stopNow ? ' – stopped by you, press Move again to continue' : ''}` });
  })().catch(async (e) => { console.error('[r2move]', e.message); await job({ status: 'error', message: e.message }); }).finally(() => { running = false; });
  return true;
}
export async function stopR2Move() {
  stopNow = true;
  return (await db.run("UPDATE jobs SET status = 'stopping', updated_at = ? WHERE k = 'r2move' AND status = 'running'", [now()])).changes > 0;
}

/** call BEFORE deleting file records: removes their pictures from R2 too */
export async function deleteFromR2(where, params = []) {
  if (!r2Enabled()) return 0;
  const rows = await db.all(`SELECT id, mime FROM files WHERE storage = 'r2' AND (${where})`, params);
  if (!rows.length) return 0;
  try { await r2Delete(rows.flatMap((r) => r2AllKeys(r.id, EXT_OF(r.mime)))); } catch (e) { console.error('[r2] delete', e.message); }
  return rows.length;
}

// ---------- theme pictures (public/t) → R2 under t/, so they can load from the CDN address too ----------
const T_DIR = path.join(ROOT, 'public', 't');
const T_MIME = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', svg: 'image/svg+xml', gif: 'image/gif', ico: 'image/x-icon', avif: 'image/avif' };
let T_SIG = ''; let tReady = false;
function themeFiles() {
  try { return fs.readdirSync(T_DIR).filter((f) => T_MIME[f.split('.').pop().toLowerCase()]).sort(); } catch { return []; }
}
const themeSig = (files) => files.map((f) => { try { const st = fs.statSync(path.join(T_DIR, f)); return `${f}:${st.size}`; } catch { return f; } }).join('|');
/** true when the theme pictures of this deploy are in R2 (asset() may then use the CDN address) */
export const themeOnCdn = () => tReady;
/** runs at start-up: uploads the theme pictures once per deploy (only when R2 and R2_PUBLIC_URL are set) */
export async function syncThemeToR2() {
  if (!r2Enabled() || !cdnUrl()) return;
  const files = themeFiles(); T_SIG = String(files.length) + ':' + require_hash(themeSig(files));
  if (setting('r2_theme_sig') === T_SIG) { tReady = true; return; }
  let n = 0;
  for (const f of files) { await r2Put(`t/${f}`, fs.readFileSync(path.join(T_DIR, f)), T_MIME[f.split('.').pop().toLowerCase()]); n++; }
  await db.upsert('settings', { k: 'r2_theme_sig', v: T_SIG }, ['k']);
  tReady = true;
  console.log(`[r2] ${n} theme pictures uploaded for the CDN`);
}
import crypto from 'node:crypto';
function require_hash(s) { return crypto.createHash('sha1').update(s).digest('hex').slice(0, 16); }
