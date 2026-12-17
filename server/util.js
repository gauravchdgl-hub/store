import crypto from 'node:crypto';
import { config } from './config.js';

export const slugify = (s) => String(s || '').normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/'/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 180) || 'item';
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const stripHtml = (s) => String(s || '').replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
export const truncate = (s, n) => (s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s);
export const parseJSON = (s, d = null) => { try { return s ? JSON.parse(s) : d; } catch { return d; } };
export const randomId = (n = 24) => crypto.randomBytes(n).toString('base64url').slice(0, n);
export const sha256 = (s) => crypto.createHash('sha256').update(String(s)).digest('hex');
export const sign = (v) => `${v}.${crypto.createHmac('sha256', config.secret).update(v).digest('base64url').slice(0, 22)}`;
export const unsign = (s) => { if (!s) return null; const i = s.lastIndexOf('.'); if (i < 1) return null; const v = s.slice(0, i); return sign(v) === s ? v : null; };

// ---------- passwords (scrypt, no extra package) ----------
export function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  const key = crypto.scryptSync(String(pw), salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt.toString('base64')}$${key.toString('base64')}`;
}
export function checkPassword(pw, stored) {
  if (!stored || !stored.startsWith('scrypt$')) return false;
  const [, s, k] = stored.split('$');
  const key = crypto.scryptSync(String(pw), Buffer.from(s, 'base64'), 64, { N: 16384, r: 8, p: 1 });
  const want = Buffer.from(k, 'base64');
  return want.length === key.length && crypto.timingSafeEqual(want, key);
}

// ---------- http helpers ----------
export function parseCookies(req) {
  const out = {};
  for (const part of (req.headers.cookie || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}
export function setCookie(res, name, value, { days = 30, httpOnly = true, path = '/' } = {}) {
  const secure = config.isProd ? '; Secure' : '';
  const c = `${name}=${encodeURIComponent(value)}; Path=${path}; Max-Age=${Math.round(days * 86400)}; SameSite=Lax${httpOnly ? '; HttpOnly' : ''}${secure}`;
  const prev = res.getHeader('Set-Cookie');
  res.setHeader('Set-Cookie', prev ? [].concat(prev, c) : c);
}
export async function readBody(req, limit = 12 * 1024 * 1024) {
  const chunks = []; let size = 0;
  for await (const c of req) { size += c.length; if (size > limit) throw Object.assign(new Error('Upload too large'), { status: 413 }); chunks.push(c); }
  return Buffer.concat(chunks);
}
export async function readJSON(req) {
  const b = await readBody(req, 4 * 1024 * 1024);
  if (!b.length) return {};
  const type = req.headers['content-type'] || '';
  if (type.includes('application/x-www-form-urlencoded')) return Object.fromEntries(new URLSearchParams(b.toString()));
  try { return JSON.parse(b.toString()); } catch { throw Object.assign(new Error('Bad JSON'), { status: 400 }); }
}
/** minimal multipart parser for file uploads */
export function parseMultipart(buf, contentType) {
  const m = /boundary=(?:"([^"]+)"|([^;]+))/i.exec(contentType || '');
  if (!m) return { fields: {}, files: [] };
  const boundary = Buffer.from('--' + (m[1] || m[2]));
  const fields = {}, files = [];
  let pos = buf.indexOf(boundary);
  while (pos !== -1) {
    const start = pos + boundary.length + 2;
    const next = buf.indexOf(boundary, start);
    if (next === -1) break;
    const part = buf.subarray(start, next - 2);
    const he = part.indexOf('\r\n\r\n');
    if (he > 0) {
      const head = part.subarray(0, he).toString();
      const body = part.subarray(he + 4);
      const name = /name="([^"]*)"/i.exec(head)?.[1];
      const filename = /filename="([^"]*)"/i.exec(head)?.[1];
      const type = /content-type:\s*([^\r\n]+)/i.exec(head)?.[1];
      if (filename !== undefined) { if (filename) files.push({ field: name, filename, type, data: body }); } else if (name) fields[name] = body.toString();
    }
    pos = next;
  }
  return { fields, files };
}
export function json(res, data, status = 200, headers = {}) {
  const body = JSON.stringify(data);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
  res.end(body);
}
export function redirect(res, to, code = 302) { res.writeHead(code, { Location: to }); res.end(); }
export class HttpError extends Error { constructor(status, msg) { super(msg); this.status = status; } }
export const fail = (status, msg) => { throw new HttpError(status, msg); };

// tiny in-memory rate limiter (login, checkout, contact)
const hits = new Map();
export function limit(key, max = 10, windowMs = 15 * 60 * 1000) {
  const t = Date.now(); const h = (hits.get(key) || []).filter((x) => t - x < windowMs);
  if (h.length >= max) fail(429, 'Too many attempts – please wait a few minutes.');
  h.push(t); hits.set(key, h);
  if (hits.size > 20000) hits.clear();
}
export const clientIp = (req) => (req.headers['cf-connecting-ip'] || req.headers['x-real-ip'] || String(req.headers['x-forwarded-for'] || '').split(',')[0] || req.socket.remoteAddress || '').trim();

// small LRU cache for catalog data (cleared whenever admin changes something)
export class LRU {
  constructor(max = 2000, ttl = 10 * 60 * 1000) { this.max = max; this.ttl = ttl; this.m = new Map(); }
  get(k) { const e = this.m.get(k); if (!e) return undefined; if (Date.now() > e.t) { this.m.delete(k); return undefined; } this.m.delete(k); this.m.set(k, e); return e.v; }
  set(k, v) { this.m.set(k, { v, t: Date.now() + this.ttl }); if (this.m.size > this.max) this.m.delete(this.m.keys().next().value); return v; }
  clear() { this.m.clear(); }
}
