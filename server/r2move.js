// Move the pictures that are still inside the database to Cloudflare R2 (runs in the background, can be stopped),
// and remove pictures from R2 when their records are deleted.
import { db, driver, now } from './db.js';
import { r2Enabled, r2Key, r2Put, r2Delete, r2Test } from './r2.js';
import { EXT_OF } from './files.js';

let running = false; let stopNow = false;
const job = (patch) => db.upsert('jobs', { k: 'r2move', updated_at: now(), ...patch }, ['k']);

export async function r2Status() {
  const inDb = await db.get("SELECT COUNT(*) AS n, COALESCE(SUM(size), 0) AS b FROM files WHERE storage IS NULL OR storage <> 'r2'");
  const inR2 = await db.get("SELECT COUNT(*) AS n, COALESCE(SUM(size), 0) AS b FROM files WHERE storage = 'r2'");
  return { enabled: r2Enabled(), inDb: Number(inDb.n), dbMB: Math.round(Number(inDb.b) / 1048576), inR2: Number(inR2.n), r2MB: Math.round(Number(inR2.b) / 1048576),
    job: await db.get("SELECT status, done, total, message, updated_at FROM jobs WHERE k = 'r2move'") };
}

export function moveToR2() {
  if (!r2Enabled()) throw Object.assign(new Error('Cloudflare R2 is not set up – add R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY and R2_BUCKET to the server environment and restart.'), { status: 400 });
  if (running) return false;
  running = true; stopNow = false;
  (async () => {
    if (!(await r2Test())) throw new Error('R2 test write/read failed – check the bucket name and the API token permissions (Object Read & Write).');
    const total = Number(await db.val("SELECT COUNT(*) FROM files WHERE storage IS NULL OR storage <> 'r2'"));
    await job({ status: 'running', done: 0, total, message: '' });
    let done = 0, failed = 0; const bad = []; const skip = new Set();   // failed pictures stay in the database, not retried in this run
    for (;;) {
      if (stopNow || (await db.val("SELECT status FROM jobs WHERE k = 'r2move'")) === 'stopping') { stopNow = true; break; }
      if (skip.size > 500) throw new Error(`Too many pictures failed (${bad.join('; ')}) – stopped. Check R2 and try again.`);
      const ex = [...skip];
      const rows = await db.all(`SELECT id, mime, data FROM files WHERE (storage IS NULL OR storage <> 'r2')${ex.length ? ` AND id NOT IN (${ex.map(() => '?').join(',')})` : ''} ORDER BY id LIMIT 25`, ex);
      if (!rows.length) break;
      await Promise.all(rows.map(async (r) => {
        try {
          const data = Buffer.from(r.data || []);
          if (!data.length) throw new Error('empty');
          await r2Put(r2Key(r.id, EXT_OF(r.mime)), data, r.mime);
          // only after the upload worked: empty the database copy
          await db.run("UPDATE files SET storage = 'r2', data = ? WHERE id = ?", [Buffer.alloc(0), r.id]);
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
      message: `${done - failed} pictures moved to R2${failed ? `, ${failed} failed (${bad.join('; ')})` : ''}${stopNow ? ' – stopped by you, press Move again to continue' : ''}` });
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
  try { await r2Delete(rows.map((r) => r2Key(r.id, EXT_OF(r.mime)))); } catch (e) { console.error('[r2] delete', e.message); }
  return rows.length;
}
