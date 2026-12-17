// One small database layer for MySQL (production) and SQLite (local testing).
// All queries use "?" placeholders and plain SQL that works on both.
import path from 'node:path';
import { config } from './config.js';

let impl = null;
export let driver = 'sqlite';

export async function connect() {
  if (impl) return impl;
  if (config.databaseUrl.startsWith('mysql')) {
    driver = 'mysql';
    const mysql = await import('mysql2/promise');
    const u = new URL(config.databaseUrl);
    // Shared hosting (Hostinger…) often lets apps reach MySQL on the same server only through a socket file,
    // not TCP 127.0.0.1:3306. Use DB_SOCKET / ?socket=… when given, else the first socket file that exists
    // when the host is localhost / 127.0.0.1.
    const fs = await import('node:fs');
    const local = ['localhost', '127.0.0.1', '::1'].includes(u.hostname);
    const envSock = process.env.DB_SOCKET && process.env.DB_SOCKET !== 'off' ? process.env.DB_SOCKET : '';
    const socketPath = envSock || u.searchParams.get('socket') || (local && process.env.DB_SOCKET !== 'off'
      ? ['/var/lib/mysql/mysql.sock', '/run/mysqld/mysqld.sock', '/var/run/mysqld/mysqld.sock', '/tmp/mysql.sock', '/var/lib/mysql/mysqld.sock'].find((f) => { try { return fs.statSync(f).isSocket(); } catch { return false; } })
      : undefined);
    if (socketPath) console.log(`[db] MySQL through socket ${socketPath}`);
    const pool = mysql.createPool({
      ...(socketPath ? { socketPath } : { host: u.hostname, port: Number(u.port || 3306) }), user: decodeURIComponent(u.username),
      password: decodeURIComponent(u.password), database: u.pathname.slice(1),
      connectionLimit: Number(process.env.DB_POOL || 10), charset: 'utf8mb4', dateStrings: true,
      decimalNumbers: true, supportBigNumbers: true, enableKeepAlive: true,
    });
    const run = async (conn, sql, params = []) => {
      const [res] = await conn.query(sql, params);
      return res;
    };
    impl = {
      async all(sql, p) { return run(pool, sql, p); },
      async run(sql, p) { const r = await run(pool, sql, p); return { insertId: r.insertId, changes: r.affectedRows }; },
      async tx(fn) {
        const conn = await pool.getConnection();
        try {
          await conn.beginTransaction();
          const t = {
            all: (s, p) => run(conn, s, p),
            run: async (s, p) => { const r = await run(conn, s, p); return { insertId: r.insertId, changes: r.affectedRows }; },
          };
          t.get = async (s, p) => (await t.all(s, p))[0] || null;
          const out = await fn(t);
          await conn.commit();
          return out;
        } catch (e) { await conn.rollback(); throw e; } finally { conn.release(); }
      },
      async exec(sql) { for (const s of splitSql(sql)) await pool.query(s); },
      close: () => pool.end(),
    };
  } else {
    driver = 'sqlite';
    const { DatabaseSync } = await import('node:sqlite');
    const file = config.databaseUrl.replace(/^sqlite:/, '') || path.join(config.dataDir, 'store.sqlite');
    const db = new DatabaseSync(file);
    db.exec('PRAGMA journal_mode=WAL; PRAGMA synchronous=NORMAL; PRAGMA foreign_keys=OFF; PRAGMA cache_size=-64000;');
    const cache = new Map();
    const stmt = (sql) => { let s = cache.get(sql); if (!s) { s = db.prepare(sql); cache.set(sql, s); if (cache.size > 500) cache.delete(cache.keys().next().value); } return s; };
    const norm = (p = []) => p.map((v) => (v === undefined ? null : typeof v === 'boolean' ? (v ? 1 : 0) : v instanceof Date ? v.toISOString().slice(0, 19).replace('T', ' ') : v));
    const api = {
      async all(sql, p) { return stmt(sql).all(...norm(p)); },
      async run(sql, p) { const r = stmt(sql).run(...norm(p)); return { insertId: Number(r.lastInsertRowid), changes: r.changes }; },
      async tx(fn) {
        db.exec('BEGIN');
        try { const out = await fn(api); db.exec('COMMIT'); return out; } catch (e) { db.exec('ROLLBACK'); throw e; }
      },
      async exec(sql) { for (const s of splitSql(sql)) db.exec(s); },
      close: () => db.close(),
    };
    impl = api;
  }
  impl.get = async (sql, p) => (await impl.all(sql, p))[0] || null;
  return impl;
}

function splitSql(sql) { return sql.split(/;\s*\n/).map((s) => s.trim()).filter(Boolean); }

// ---------- helpers used everywhere ----------
export const db = {
  all: (s, p) => impl.all(s, p),
  get: (s, p) => impl.get(s, p),
  run: (s, p) => impl.run(s, p),
  tx: (fn) => impl.tx(fn),
  exec: (s) => impl.exec(s),
  async val(s, p) { const r = await impl.get(s, p); return r ? Object.values(r)[0] : null; },
  async insert(table, data, t = impl) {
    const k = Object.keys(data);
    const r = await t.run(`INSERT INTO ${table} (${k.join(',')}) VALUES (${k.map(() => '?').join(',')})`, k.map((x) => data[x]));
    return r.insertId;
  },
  async update(table, data, where, params = [], t = impl) {
    const k = Object.keys(data);
    if (!k.length) return 0;
    const r = await t.run(`UPDATE ${table} SET ${k.map((x) => `${x} = ?`).join(', ')} WHERE ${where}`, [...k.map((x) => data[x]), ...params]);
    return r.changes;
  },
  // insert or replace by primary key / unique key
  async upsert(table, data, keys, t = impl) {
    const k = Object.keys(data);
    const set = k.filter((x) => !keys.includes(x));
    const sql = driver === 'mysql'
      ? `INSERT INTO ${table} (${k.join(',')}) VALUES (${k.map(() => '?').join(',')}) ON DUPLICATE KEY UPDATE ${(set.length ? set : keys).map((x) => `${x} = VALUES(${x})`).join(', ')}`
      : `INSERT INTO ${table} (${k.join(',')}) VALUES (${k.map(() => '?').join(',')}) ON CONFLICT (${keys.join(',')}) DO ${set.length ? `UPDATE SET ${set.map((x) => `${x} = excluded.${x}`).join(', ')}` : 'NOTHING'}`;
    return t.run(sql, k.map((x) => data[x]));
  },
};

export const now = () => new Date().toISOString().slice(0, 19).replace('T', ' ');
