// Move all pictures that are still in the database to Cloudflare R2 (same as Admin → Import → "Move database pictures to R2").
//   npm run r2-move
import { connect } from '../server/db.js';
import { migrate } from '../server/schema.js';
import { moveToR2, r2Status } from '../server/r2move.js';

await connect(); await migrate();
console.log('Before:', await r2Status());
moveToR2();
for (;;) {
  await new Promise((r) => setTimeout(r, 3000));
  const s = await r2Status();
  console.log(`${s.job?.status} ${s.job?.done}/${s.job?.total} – ${s.job?.message || ''}`);
  if (!['running', 'stopping'].includes(s.job?.status)) { console.log('After:', s); process.exit(s.job?.status === 'done' ? 0 : 1); }
}
