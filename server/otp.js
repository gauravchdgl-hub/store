// OTP sign-in: e-mail codes (sent by our SMTP) and Firebase (mobile SMS + Google) tokens checked on the server.
import crypto from 'node:crypto';
import { db, now } from './db.js';
import { setting } from './store.js';
import { sendMail } from './orders.js';
import { notify, notifyLater } from './notify.js';
import { fail, sha256 } from './util.js';

const later = (min) => new Date(Date.now() + min * 60000).toISOString().slice(0, 19).replace('T', ' ');

export async function startEmail(email) {
  if (setting('auth_email_otp', '1') !== '1') fail(400, 'Email sign-in is switched off.');
  const code = String(crypto.randomInt(0, 1000000)).padStart(6, '0');
  const k = `email:${email}`;
  await db.upsert('otp_codes', { k, code_hash: sha256(`${k}:${code}`), tries: 0, expires_at: later(10) }, ['k']);
  // the text comes from Admin → Notifications → Sign-in code (falls back to the built-in mail)
  const known = await db.get('SELECT * FROM customers WHERE email = ?', [email]);
  const viaTpl = await notify('otp', { customer: known || { email }, to: { email }, vars: { otp: code }, only: ['email'] }).catch(() => []);
  if (viaTpl[0]?.ok) return;
  if (viaTpl[0] && viaTpl[0].error !== 'SMTP is not set up') console.error('OTP template mail', viaTpl[0].error);
  const store = setting('store_name');
  const ok = await sendMail(email, `${code} is your ${store} sign-in code`, `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;text-align:center;color:#172033"><h2 style="color:${setting('color_navy')}">${store}</h2><p>Your one-time sign-in code:</p><p style="font-size:34px;font-weight:800;letter-spacing:8px;color:${setting('color_orange')}">${code}</p><p style="color:#666">It expires in 10 minutes. If you didn't ask for it, ignore this e-mail.</p></div>`).catch((e) => { console.error('OTP mail', e.message); return false; });
  if (!ok) fail(503, 'We could not send the e-mail right now. Please use mobile sign-in, or try again later.');
}

export async function checkEmail(email, code) {
  const k = `email:${email}`;
  const r = await db.get('SELECT * FROM otp_codes WHERE k = ?', [k]);
  if (!r || r.expires_at < now()) fail(400, 'The code has expired – please request a new one.');
  if (r.tries >= 5) fail(429, 'Too many wrong codes – please request a new one.');
  if (r.code_hash !== sha256(`${k}:${String(code).trim()}`)) { await db.run('UPDATE otp_codes SET tries = tries + 1 WHERE k = ?', [k]); fail(400, 'Wrong code – please check and try again.'); }
  await db.run('DELETE FROM otp_codes WHERE k = ?', [k]);
}

// ---------- Firebase ID token (RS256, Google public certificates) ----------
let certs = null, certsUntil = 0;
async function googleCerts() {
  // automated tests only (never in production): use local test keys instead of Google's
  if (process.env.FIREBASE_TEST_CERTS && process.env.NODE_ENV !== 'production') return JSON.parse((await import('node:fs')).readFileSync(process.env.FIREBASE_TEST_CERTS, 'utf8'));
  if (certs && Date.now() < certsUntil) return certs;
  const r = await fetch('https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com', { signal: AbortSignal.timeout(10000) }).catch(() => null);
  if (!r) fail(503, 'Could not reach Google to check the sign-in – please try again in a moment.');
  if (!r.ok) fail(502, 'Could not reach Google to check the sign-in.');
  const age = Number(/max-age=(\d+)/.exec(r.headers.get('cache-control') || '')?.[1] || 3600);
  certs = await r.json(); certsUntil = Date.now() + age * 1000;
  return certs;
}
const b64 = (s) => Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64');
export async function verifyFirebase(idToken) {
  const project = setting('firebase_project_id');
  if (!project) fail(400, 'Mobile sign-in is not set up yet.');
  const [h, p, sig] = String(idToken || '').split('.');
  if (!h || !p || !sig) fail(400, 'Invalid sign-in token.');
  let head, pay;
  try { head = JSON.parse(b64(h)); pay = JSON.parse(b64(p)); } catch { fail(400, 'Invalid sign-in token.'); }
  if (head.alg !== 'RS256') fail(400, 'Invalid sign-in token.');
  const cert = (await googleCerts())[head.kid];
  if (!cert) { certs = null; fail(400, 'Sign-in expired – please try again.'); }
  const ok = crypto.createVerify('RSA-SHA256').update(`${h}.${p}`).verify(cert, b64(sig));
  const t = Date.now() / 1000;
  if (!ok || pay.aud !== project || pay.iss !== `https://securetoken.google.com/${project}` || !pay.sub || pay.exp < t || pay.iat > t + 300 || (pay.auth_time && pay.auth_time > t + 300)) fail(401, 'Sign-in could not be verified – please try again.');
  const provider = pay.firebase?.sign_in_provider || '';
  return { uid: pay.sub, phone: pay.phone_number || '', email: pay.email_verified ? String(pay.email || '').toLowerCase() : '', name: pay.name || '', picture: pay.picture || '',
    method: provider === 'google.com' ? 'google' : provider === 'phone' ? 'phone' : provider || 'firebase', emailVerified: !!pay.email_verified, phoneVerified: !!pay.phone_number };
}

/** One customer per person: the same profile is found again whether they sign in with Google, an e-mail code or a
 *  mobile code. Matching uses only VERIFIED identifiers: Firebase user id → verified phone → verified e-mail. */
export async function customerFor({ email, phone, name, first_name, last_name, country, method = 'email', uid = '', emailVerified, phoneVerified }) {
  email = String(email || '').trim().toLowerCase();
  phone = String(phone || '').replace(/[^\d+]/g, '');
  let c = null;
  if (uid) c = await db.get('SELECT * FROM customers WHERE firebase_uid = ?', [uid]);
  if (!c && phone) c = await db.get('SELECT * FROM customers WHERE phone = ?', [phone]);
  if (!c && email) c = await db.get('SELECT * FROM customers WHERE email = ?', [email]);
  const [fn, ...ln] = String(name || '').trim().split(/\s+/);
  const methods = (old) => [...new Set([...String(old || '').split(',').filter(Boolean), method])].join(',');
  if (c) {
    const upd = { last_login_at: now(), last_login_method: method, login_methods: methods(c.login_methods) };
    if (phone && c.phone !== phone) upd.phone = phone;
    if (phone) upd.phone_verified = 1;
    if (email && (emailVerified !== false)) upd.email_verified = 1;
    if (uid && !c.firebase_uid) upd.firebase_uid = uid;
    if (!c.first_name && (first_name || fn)) upd.first_name = String(first_name || fn).slice(0, 100);
    if (!c.last_name && (last_name || ln.length)) upd.last_name = String(last_name || ln.join(' ')).slice(0, 100);
    if (!c.country && country) upd.country = country;
    if (email && c.email.endsWith('@phone.local') && !(await db.get('SELECT id FROM customers WHERE email = ? AND id <> ?', [email, c.id]))) upd.email = email;
    await db.update('customers', upd, 'id = ?', [c.id]);
    const em = upd.email || c.email;
    if (!/@phone\.local$/.test(em)) await db.run('UPDATE orders SET customer_id = ? WHERE email = ? AND customer_id IS NULL', [c.id, em]);
    return c.id;
  }
  const id = await db.insert('customers', { email: email || `${phone.replace(/\D/g, '')}@phone.local`, phone: phone || null, first_name: String(first_name || fn || '').slice(0, 100), last_name: String(last_name || ln.join(' ') || '').slice(0, 100), country: country || null,
    email_verified: email ? 1 : 0, phone_verified: phone ? 1 : 0, firebase_uid: uid || null, login_methods: method, last_login_method: method, last_login_at: now(), created_at: now() });
  if (email) await db.run('UPDATE orders SET customer_id = ? WHERE email = ? AND customer_id IS NULL', [id, email]);
  const fresh = await db.get('SELECT * FROM customers WHERE id = ?', [id]);
  notifyLater('account_registered', { customer: fresh, to: { email: email || '', phone: phone || '', country } });
  return id;
}
