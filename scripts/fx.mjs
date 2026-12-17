// Update exchange rates now (same job the app runs every 12 hours).
// Server cron, if you prefer it to the built-in scheduler (then set FX_AUTO=0 in .env):
//   0 */12 * * *  cd /path/to/store && npm run fx >> fx.log 2>&1
import { connect } from '../server/db.js';
import { migrate } from '../server/schema.js';
import { seed } from '../server/seed.js';
import { loadStore } from '../server/store.js';
import { ensureEurope, updateRates, fxStatus } from '../server/fx.js';

await connect(); await migrate(); await seed(); await ensureEurope(); await loadStore();
const r = await updateRates({ reason: 'command line' });
console.log(r.ok ? `OK – ${r.updated} rates from ${r.source}` : `FAILED – ${r.error}`);
if (r.kept?.length) console.log('Kept old rate (unusual jump):', r.kept.join(', '));
if (r.missing?.length) console.log('Not offered by this service (old rate kept):', r.missing.join(', '));
console.log(await fxStatus());
process.exit(r.ok ? 0 : 1);
