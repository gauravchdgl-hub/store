// "Coming soon" / maintenance mode: while it is on, visitors see one branded landing page with a sign-up form
// (they get the launch coupon), admins still see and use the whole shop. Switched in Admin → Settings → General.
import { db, now } from './db.js';
import { setting, settings, invalidate } from './store.js';
import { esc, limit, clientIp } from './util.js';
import { sendMail } from './orders.js';
import { siteUrl } from './loaders.js';

export const maintenanceOn = () => setting('maintenance_mode') === '1';
const code = () => String(setting('launch_coupon_code') || 'LAUNCH10').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '') || 'LAUNCH10';
const pct = () => Math.min(90, Math.max(1, Number(setting('launch_coupon_pct') || 10)));
const abs = (u) => (!u ? '' : /^https?:/.test(u) ? u : `${siteUrl()}${u}`);

/** the launch coupon exists as a normal discount code (all products, once per customer is up to you in Discounts) */
export async function ensureLaunchCoupon() {
  const c = code();
  const ex = await db.get('SELECT code FROM discounts WHERE code = ?', [c]);
  if (ex) await db.update('discounts', { type: 'percent', value: pct(), active: 1 }, 'code = ?', [c]);
  else await db.insert('discounts', { code: c, type: 'percent', value: pct(), min_subtotal: 0, first_order_only: 0, usage_limit: 0, used: 0, active: 1 });
  return c;
}

export async function launchStatus() {
  const n = Number(await db.val("SELECT COUNT(*) FROM subscribers WHERE source = 'launch'"));
  return { on: maintenanceOn(), signups: n, code: code(), pct: pct(), job: await db.get("SELECT status, done, total, message FROM jobs WHERE k = 'launchmail'") };
}
export async function launchSignups() {
  return db.all("SELECT email, name, created_at FROM subscribers WHERE source = 'launch' ORDER BY created_at DESC LIMIT 5000");
}

/** POST /launch/signup – name + e-mail from the landing page */
export async function launchSignup(body, req) {
  limit(`launch:${clientIp(req)}`, 8, 15 * 60 * 1000);
  const email = String(body.email || '').trim().toLowerCase().slice(0, 190);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw Object.assign(new Error('Please enter a valid e-mail address.'), { status: 400 });
  if (String(body.website || '')) return { ok: true }; // hidden field: bots fill it
  const name = String(body.name || '').trim().slice(0, 120);
  await db.upsert('subscribers', { email, name, source: 'launch', created_at: now() }, ['email']);
  const c = await ensureLaunchCoupon();
  const s = settings();
  sendMail(email, `You're on the list – ${pct()}% off at launch`, mailHtml(s, name, c)).catch(() => {});
  return { ok: true, code: c, pct: pct() };
}

function mailHtml(s, name, c) {
  const logo = abs(s.logo || '/t/yd-logo-europe.svg');
  return `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#071B41">
  <img src="${esc(logo)}" alt="${esc(s.store_name)}" style="height:56px"><h2 style="margin:20px 0 8px">Thank you${name ? `, ${esc(name)}` : ''}!</h2>
  <p>You're on the list. We'll e-mail you the moment ${esc(s.store_name)} opens – authentic Indian groceries delivered across the UK &amp; Europe.</p>
  <p style="margin:22px 0">Your launch gift: <b>${pct()}% off all products</b> with code</p>
  <p style="font-size:26px;font-weight:800;letter-spacing:2px;background:#FFF3EA;border:2px dashed #F36A0A;padding:14px;text-align:center;border-radius:10px">${esc(c)}</p>
  <p style="color:#5B6B80;font-size:13px">Use it at checkout once the shop is open.</p></div>`;
}

/** Admin → "E-mail the launch coupon to everyone who signed up" (runs in the background) */
export async function emailLaunch() {
  const list = await db.all("SELECT email, name FROM subscribers WHERE source = 'launch'");
  if (!list.length) throw Object.assign(new Error('Nobody has signed up yet.'), { status: 400 });
  const c = await ensureLaunchCoupon(); const s = settings(); const url = siteUrl();
  await db.upsert('jobs', { k: 'launchmail', status: 'running', done: 0, total: list.length, message: '', updated_at: now() }, ['k']);
  (async () => {
    let sent = 0, failed = 0;
    for (const r of list) {
      const html = `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#071B41"><img src="${esc(abs(s.logo || '/t/yd-logo-europe.svg'))}" alt="" style="height:56px">
        <h2 style="margin:20px 0 8px">We're open${r.name ? `, ${esc(r.name)}` : ''}! 🎉</h2><p>${esc(s.store_name)} is now live – authentic Indian groceries delivered across the UK &amp; Europe.</p>
        <p style="margin:22px 0">As promised: <b>${pct()}% off all products</b> with code</p>
        <p style="font-size:26px;font-weight:800;letter-spacing:2px;background:#FFF3EA;border:2px dashed #F36A0A;padding:14px;text-align:center;border-radius:10px">${esc(c)}</p>
        <p style="text-align:center;margin:26px 0"><a href="${esc(url)}/" style="background:#F36A0A;color:#fff;text-decoration:none;font-weight:700;padding:14px 28px;border-radius:10px;display:inline-block">Shop now</a></p></div>`;
      try { (await sendMail(r.email, `We're open – ${pct()}% off with ${c}`, html)) ? sent++ : failed++; } catch { failed++; }
      if ((sent + failed) % 10 === 0) await db.run('UPDATE jobs SET done = ?, updated_at = ? WHERE k = ?', [sent + failed, now(), 'launchmail']);
      await new Promise((ok) => setTimeout(ok, 400)); // gentle on the mail server
    }
    await db.upsert('jobs', { k: 'launchmail', status: 'done', done: sent + failed, total: list.length, message: `${sent} e-mails sent${failed ? `, ${failed} failed (check E-mail / SMTP settings)` : ''}`, updated_at: now() }, ['k']);
  })().catch(async (e) => { await db.upsert('jobs', { k: 'launchmail', status: 'error', message: e.message, updated_at: now() }, ['k']); });
  return { started: true, total: list.length };
}

export async function setLaunch(on) {
  await db.upsert('settings', { k: 'maintenance_mode', v: on ? '1' : '0' }, ['k']);
  if (on) await ensureLaunchCoupon();
  await invalidate();
}

/** the landing page itself (one self-contained HTML page, 503 so search engines come back later) */
export function maintenancePage() {
  const s = settings();
  const name = s.store_name || 'Desi Store';
  const logo = s.logo || '/t/yd-logo-europe.svg';
  const banner = s.launch_banner || '/t/ds-hero-europe.webp';
  const email = s.store_email || s.email_support || '';
  const title = s.launch_title || 'Something delicious is coming';
  const text = s.launch_text || 'Authentic Indian groceries, spices, snacks & home essentials – delivered across the UK & Europe. We are putting the final touches on our store.';
  const date = s.launch_date || '';
  const socials = [['Facebook', s.social_facebook], ['Instagram', s.social_instagram], ['YouTube', s.social_youtube]].filter(([, u]) => /^https?:\/\//.test(String(u || '')));
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(name)} – Coming soon</title><meta name="description" content="${esc(text)}"><meta name="robots" content="noindex">
<link rel="icon" href="${esc(s.favicon || '/t/yd-logo-icon-filled.png?v=ds2')}"><meta property="og:title" content="${esc(name)} – Coming soon"><meta property="og:image" content="${esc(abs(banner))}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@600;700;800&family=Manrope:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box}html,body{margin:0}body{font-family:Manrope,Arial,sans-serif;color:#071B41;background:#FFF8EF;min-height:100vh;display:flex;flex-direction:column}
.top{display:flex;justify-content:space-between;align-items:center;padding:18px clamp(18px,5vw,56px)}.top img{height:54px;width:auto}
.top a{color:#071B41;font-weight:700;text-decoration:none;font-size:14px}.top a:hover{color:#F36A0A}
.hero{flex:1;display:grid;grid-template-columns:1.05fr 1fr;gap:clamp(24px,4vw,56px);align-items:center;padding:12px clamp(18px,5vw,56px) 40px;max-width:1320px;margin:0 auto;width:100%}
.tag{display:inline-flex;gap:8px;align-items:center;background:#fff;border:1px solid #F7D9C2;color:#F36A0A;font-weight:700;font-size:13px;padding:7px 14px;border-radius:99px;letter-spacing:.4px;text-transform:uppercase}
.tag i{width:8px;height:8px;border-radius:50%;background:#F36A0A;animation:p 1.6s infinite}@keyframes p{50%{opacity:.25}}
h1{font-family:Poppins,Arial,sans-serif;font-size:clamp(34px,5vw,60px);line-height:1.05;margin:18px 0 14px;letter-spacing:-.5px}h1 span{color:#F36A0A}
.lead{font-size:clamp(16px,1.6vw,19px);line-height:1.6;color:#3C4D66;max-width:560px;margin:0 0 26px}
.card{background:#fff;border-radius:20px;padding:24px;box-shadow:0 18px 50px rgba(7,27,65,.10);border:1px solid #F3E6D8;max-width:540px}
.gift{display:flex;gap:12px;align-items:center;background:linear-gradient(90deg,#071B41,#123170);color:#fff;border-radius:14px;padding:14px 16px;margin-bottom:16px}
.gift b{font-family:Poppins;font-size:26px;color:#FFB27A}.gift small{display:block;opacity:.85;font-size:13px}
form{display:grid;gap:10px}.row{display:grid;grid-template-columns:1fr 1fr;gap:10px}
input{width:100%;font:inherit;font-size:15px;padding:14px 14px;border:1.5px solid #DDE4EC;border-radius:12px;outline:0;background:#fff}input:focus{border-color:#F36A0A;box-shadow:0 0 0 4px rgba(243,106,10,.12)}
button{font:inherit;font-weight:800;font-size:16px;border:0;border-radius:12px;padding:15px;background:#F36A0A;color:#fff;cursor:pointer}button:hover{background:#DD5C02}button:disabled{opacity:.6}
.fine{font-size:12.5px;color:#7A889C;margin:6px 0 0}.ok{display:none;text-align:center;padding:6px 0}.ok h3{font-family:Poppins;margin:6px 0}
.code{font-family:Poppins;font-size:28px;letter-spacing:3px;background:#FFF3EA;border:2px dashed #F36A0A;border-radius:12px;padding:12px;margin:10px 0}
.err{color:#C0362C;font-size:14px;min-height:0}
.art{position:relative}.art img{width:100%;height:auto;border-radius:24px;box-shadow:0 24px 60px rgba(7,27,65,.18);display:block;aspect-ratio:4/3;object-fit:cover}
.badge{position:absolute;left:-14px;bottom:24px;background:#fff;border-radius:14px;padding:12px 16px;box-shadow:0 12px 30px rgba(7,27,65,.15);font-weight:700;font-size:14px}
.badge b{display:block;color:#F36A0A;font-family:Poppins;font-size:18px}
.points{display:flex;flex-wrap:wrap;gap:10px 22px;margin:22px 0 0;padding:0;list-style:none;color:#3C4D66;font-weight:600;font-size:14px}.points li:before{content:"✓ ";color:#14883E;font-weight:800}
footer{padding:18px clamp(18px,5vw,56px);display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;font-size:13px;color:#5B6B80;border-top:1px solid #F1E3D3}footer a{color:#071B41;font-weight:700;text-decoration:none;margin-left:14px}
@media(max-width:900px){.hero{grid-template-columns:1fr}.art{order:-1}.badge{left:12px}.row{grid-template-columns:1fr}}
</style></head><body>
<header class="top"><img src="${esc(logo)}" alt="${esc(name)}">${email ? `<a href="mailto:${esc(email)}">${esc(email)}</a>` : ''}</header>
<main class="hero"><section>
<span class="tag"><i></i>${date ? `Opening ${esc(date)}` : 'Launching soon'}</span>
<h1>${esc(title).replace(/(\S+)$/, '<span>$1</span>')}</h1>
<p class="lead">${esc(text)}</p>
<div class="card">
 <div id="f"><div class="gift"><b>${pct()}%</b><div>off all products at launch<small>Sign up – we'll e-mail your code the day we open.</small></div></div>
 <form id="form" novalidate><div class="row"><input name="name" autocomplete="name" placeholder="Your name"><input name="email" type="email" autocomplete="email" required placeholder="Your e-mail address"></div>
 <input name="website" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">
 <button id="b" type="submit">Notify me &amp; get ${pct()}% off</button><div class="err" id="e"></div>
 <p class="fine">No spam – only the launch news and your code. Unsubscribe any time.</p></form></div>
 <div class="ok" id="ok"><h3>You're on the list! 🎉</h3><p>Your launch code for ${pct()}% off all products:</p><div class="code" id="c"></div><p class="fine">We've also sent it to your inbox. Use it at checkout once we open.</p></div>
</div>
<ul class="points"><li>100% genuine Indian brands</li><li>Delivery across UK &amp; Europe</li><li>Secure payments</li></ul>
</section>
<section class="art"><img src="${esc(banner)}" alt="${esc(name)}"><div class="badge"><b>UK &amp; Europe</b>Authentic Indian groceries</div></section></main>
<footer><span>© ${new Date().getFullYear()} ${esc(name)}</span><span>${socials.map(([l, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${l}</a>`).join('')}${email ? `<a href="mailto:${esc(email)}">Contact</a>` : ''}</span></footer>
<script>
document.getElementById('form').addEventListener('submit',async function(ev){ev.preventDefault();var b=document.getElementById('b'),e=document.getElementById('e');e.textContent='';
var d=Object.fromEntries(new FormData(this));if(!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(d.email||'')){e.textContent='Please enter a valid e-mail address.';return}
b.disabled=true;b.textContent='Please wait…';try{var r=await fetch('/launch/signup',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)});var j=await r.json();
if(!r.ok||j.error)throw new Error(j.error||'Please try again.');document.getElementById('f').style.display='none';document.getElementById('ok').style.display='block';document.getElementById('c').textContent=j.code||''}
catch(x){e.textContent=x.message;b.disabled=false;b.textContent='Notify me & get ${pct()}% off'}});
</script></body></html>`;
}
