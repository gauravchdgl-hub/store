import { db, now } from './db.js';
import { parseCookies, setCookie, randomId, sign, unsign } from './util.js';

const DAY = 86400000;
export const BLOCKED_MSG = 'This account is not active. Please contact our support team.';
export async function startSession(res, kind, userId, days = 30) {
  if (kind === 'customer') {
    const st = await db.get('SELECT status FROM customers WHERE id = ?', [userId]);
    if (st && st.status && st.status !== 'active') throw Object.assign(new Error(BLOCKED_MSG), { status: 403 });
  }
  const id = randomId(40);
  await db.insert('sessions', { id, kind, user_id: userId, expires_at: new Date(Date.now() + days * DAY).toISOString().slice(0, 19).replace('T', ' ') });
  setCookie(res, kind === 'admin' ? 'asid' : 'sid', sign(id), { days });
  return sign(id); // apps send this back as  Authorization: Bearer <token>
}
export async function endSession(req, res, kind) {
  const name = kind === 'admin' ? 'asid' : 'sid';
  const id = unsign(parseCookies(req)[name]) || unsign(bearer(req));
  if (id) await db.run('DELETE FROM sessions WHERE id = ?', [id]);
  setCookie(res, name, '', { days: 0 });
}
const bearer = (req) => (/^Bearer\s+(\S+)$/i.exec(req.headers.authorization || '') || [])[1] || '';
/** apps (Android / iOS) are recognised by this header and get their token in the JSON answer */
export const isApp = (req) => /^(app|android|ios)$/i.test(String(req.headers['x-client'] || ''));
async function sessionUser(req, kind) {
  const id = unsign(parseCookies(req)[kind === 'admin' ? 'asid' : 'sid']) || unsign(bearer(req));
  if (!id) return null;
  const s = await db.get('SELECT * FROM sessions WHERE id = ? AND kind = ? AND expires_at > ?', [id, kind, now()]);
  if (!s) return null;
  if (kind === 'admin') return db.get('SELECT id, email, name, role FROM admins WHERE id = ?', [s.user_id]);
  const c = await db.get('SELECT * FROM customers WHERE id = ?', [s.user_id]);
  // blocked or disabled: every session ends at once, the API treats them as signed out
  if (c && c.status && c.status !== 'active') { db.run("DELETE FROM sessions WHERE kind = 'customer' AND user_id = ?", [c.id]).catch(() => {}); return null; }
  // "last activity" for the admin (written at most every 10 minutes)
  if (c && (!c.last_seen_at || Date.now() - new Date(String(c.last_seen_at).replace(' ', 'T') + 'Z').getTime() > 600000)) db.run('UPDATE customers SET last_seen_at = ? WHERE id = ?', [now(), c.id]).catch(() => {});
  return c;
}
export const getCustomer = (req) => sessionUser(req, 'customer');
export const getAdmin = (req) => sessionUser(req, 'admin');
export async function cleanupSessions() { await db.run('DELETE FROM sessions WHERE expires_at < ?', [now()]); }
