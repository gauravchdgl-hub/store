import { db, now } from './db.js';
import { parseCookies, setCookie, randomId, sign, unsign } from './util.js';

const DAY = 86400000;
export async function startSession(res, kind, userId, days = 30) {
  const id = randomId(40);
  await db.insert('sessions', { id, kind, user_id: userId, expires_at: new Date(Date.now() + days * DAY).toISOString().slice(0, 19).replace('T', ' ') });
  setCookie(res, kind === 'admin' ? 'asid' : 'sid', sign(id), { days });
}
export async function endSession(req, res, kind) {
  const name = kind === 'admin' ? 'asid' : 'sid';
  const id = unsign(parseCookies(req)[name]);
  if (id) await db.run('DELETE FROM sessions WHERE id = ?', [id]);
  setCookie(res, name, '', { days: 0 });
}
async function sessionUser(req, kind) {
  const id = unsign(parseCookies(req)[kind === 'admin' ? 'asid' : 'sid']);
  if (!id) return null;
  const s = await db.get('SELECT * FROM sessions WHERE id = ? AND kind = ? AND expires_at > ?', [id, kind, now()]);
  if (!s) return null;
  return kind === 'admin' ? db.get('SELECT id, email, name, role FROM admins WHERE id = ?', [s.user_id]) : db.get('SELECT * FROM customers WHERE id = ?', [s.user_id]);
}
export const getCustomer = (req) => sessionUser(req, 'customer');
export const getAdmin = (req) => sessionUser(req, 'admin');
export async function cleanupSessions() { await db.run('DELETE FROM sessions WHERE expires_at < ?', [now()]); }
