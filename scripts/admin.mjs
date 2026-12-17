// Create an admin or reset a forgotten admin password:  npm run admin -- you@email.com NewPassword123
import { connect, db, now } from '../server/db.js';
import { migrate } from '../server/schema.js';
import { hashPassword } from '../server/util.js';

const [email, password] = process.argv.slice(2);
if (!email || !password || password.length < 8) { console.log('Usage: npm run admin -- you@email.com NewPassword123  (8+ characters)'); process.exit(1); }
await connect(); await migrate();
const ex = await db.get('SELECT id FROM admins WHERE email = ?', [email.toLowerCase()]);
if (ex) await db.update('admins', { password_hash: hashPassword(password) }, 'id = ?', [ex.id]);
else await db.insert('admins', { email: email.toLowerCase(), name: '', password_hash: hashPassword(password), role: 'owner', created_at: now() });
console.log(ex ? 'Password changed.' : 'Admin created.');
process.exit(0);
