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
  const viaTpl = await notify('otp', { to: { email }, vars: { otp: code, first_name: 'there' }, only: ['email'] }).catch(() => []);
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
  if (certs && Date.now() < certsUntil) return certs;
  const r = await fetch('https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com');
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
  return { uid: pay.sub, phone: pay.phone_number || '', email: pay.email_verified ? String(pay.email || '').toLowerCase() : '', name: pay.name || '' };
}

/** find or create the customer for a verified email and/or phone */
export async function customerFor({ email, phone, name, first_name, last_name, country }) {
  let c = null;
  if (phone) c = await db.get('SELECT * FROM customers WHERE phone = ?', [phone]);
  if (!c && email) c = await db.get('SELECT * FROM customers WHERE email = ?', [email]);
  const [fn, ...ln] = String(name || '').split(' ');
  if (c) {
    const upd = {};
    if (phone && c.phone !== phone) upd.phone = phone;
    if (!c.first_name && (first_name || fn)) upd.first_name = first_name || fn;
    if (!c.last_name && (last_name || ln.length)) upd.last_name = last_name || ln.join(' ');
    if (email && c.email.endsWith('@phone.local')) upd.email = email;
    if (Object.keys(upd).length) await db.update('customers', upd, 'id = ?', [c.id]);
    return c.id;
  }
  const id = await db.insert('customers', { email: email || `${phone.replace(/\D/g, '')}@phone.local`, phone: phone || null, first_name: first_name || fn || '', last_name: last_name || ln.join(' '), country: country || null, created_at: now() });
  if (email) await db.run('UPDATE orders SET customer_id = ? WHERE email = ? AND customer_id IS NULL', [id, email]);
  notifyLater('account_registered', { to: { email: email || '', phone: phone || '', country, name: [first_name || fn, last_name || ln.join(' ')].filter(Boolean).join(' ') || 'there' } });
  return id;
}
