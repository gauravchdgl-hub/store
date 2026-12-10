// Reads settings from environment variables (Hostinger → Node.js app → Environment variables)
// or from a local .env file. Nothing secret is ever stored in git.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function loadEnvFile(file) {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m || process.env[m[1]] !== undefined) continue;
    process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
  }
}
loadEnvFile(path.join(ROOT, '.env'));

const dataDir = process.env.DATA_DIR || path.join(ROOT, 'data');
try { fs.mkdirSync(dataDir, { recursive: true }); } catch (e) { console.error('Cannot create data folder', dataDir, e.message); }

// A secret is needed to sign cookies. If none is given we create one once and keep it in data/.
function secret() {
  if (process.env.APP_SECRET && process.env.APP_SECRET.length >= 16) return process.env.APP_SECRET;
  const f = path.join(dataDir, '.secret');
  try { if (!fs.existsSync(f)) fs.writeFileSync(f, crypto.randomBytes(32).toString('hex'), { mode: 0o600 }); return fs.readFileSync(f, 'utf8').trim(); }
  catch { console.error('APP_SECRET is missing – set it in the environment variables.'); return 'temporary-secret-please-set-APP_SECRET'; }
}

export const config = {
  port: Number(process.env.PORT || 3000),
  // mysql://user:password@localhost:3306/database   (empty = SQLite file for local testing)
  databaseUrl: process.env.DATABASE_URL || '',
  dataDir,
  secret: secret(),
  isProd: process.env.NODE_ENV === 'production',
  publicUrl: (process.env.PUBLIC_URL || '').replace(/\/$/, ''), // e.g. https://desistoreeurope.store
};
