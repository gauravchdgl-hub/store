// Storefront JSON API (cart, checkout, account, search suggestions, page data for in-app navigation).
import { db, now } from './db.js';
import { readJSON, json, fail, limit, clientIp, hashPassword, checkPassword, setCookie, parseCookies, readBody, randomId } from './util.js';
import { visitorCountry, ctxFor, countries, setting } from './store.js';
import { getCart, saveCart, setLine, totals } from './cart.js';
import { suggest } from './catalog.js';
import { getCustomer, startSession, endSession } from './auth.js';
import { createOrder, stripeCheckout, verifyStripe, markPaid, metaEvent, sendMail } from './orders.js';
import { loadPage } from './loaders.js';
import { config } from './config.js';
import { startEmail, checkEmail, verifyFirebase, customerFor } from './otp.js';
import { refreshForOrder, publicShipments } from './tracking.js';
import { saveAddresses, rememberAddress, reorderItems, requestReturn } from './customer-account.js';

const siteBase = (req) => setting('public_url') || config.publicUrl || `${req.headers['x-forwarded-proto'] || 'http'}://${req.headers.host}`;

// browser events (AddToCart, InitiateCheckout…) are also sent from the server so ad-blockers don't hide them from Meta
function capi(req, name, eventId, custom, email) {
  const ck = parseCookies(req);
  metaEvent(name, null, { event_id: eventId, url: req.headers.referer, custom_data: custom, user_data: { client_ip_address: clientIp(req), client_user_agent: req.headers['user-agent'], fbp: ck._fbp, fbc: ck._fbc, em: email ? [require256(email)] : undefined } }).catch(() => {});
}
import { sha256 } from './util.js';
const require256 = (e) => sha256(String(e).trim().toLowerCase());

export async function handleShopApi(req, res, path, query) {
  try {
    const country = visitorCountry(req);
    const ctx = ctxFor(country);
    const body = req.method === 'POST' && path !== '/stripe' ? await readJSON(req) : {};
    const user = await getCustomer(req);
    const send = (d, s = 200) => json(res, d, s);

    switch (`${req.method} ${path}`) {
      case 'GET /page': {
        const p = String(query.path || '/');
        const { path: _x, ...rest } = query;
        const data = await loadPage(p.split('?')[0], rest, ctx, user);
        return send(data, data.status || 200);
      }
      case 'GET /suggest': {
        const r = await suggest(query.q);
        const { out } = await import('./loaders.js');
        return send({ ...r, products: r.products.map((c) => out(c, ctx)) });
      }
      case 'GET /cart': { const c = await getCart(req, res); return send({ cart: await totals(c, ctx, { email: user?.email }) }); }
      case 'POST /cart/add': case 'POST /cart/update': {
        const c = await getCart(req, res, true);
        const vid = Number(body.variantId);
        if (!vid) fail(400, 'Missing product');
        const v = await db.get("SELECT v.id, v.price, p.id AS pid, p.title, p.tax_class FROM variants v JOIN products p ON p.id = v.product_id WHERE v.id = ? AND p.status = 'active'", [vid]);
        if (!v) fail(404, 'This product is no longer available.');
        setLine(c, vid, Math.round(Number(body.qty ?? 1)), path === '/cart/add');
        await saveCart(c);
        if (path === '/cart/add' && body.eventId) capi(req, 'AddToCart', body.eventId, { currency: ctx.currency, value: Number(body.value) || 0, content_ids: [String(v.pid)], content_type: 'product' }, user?.email);
        return send({ cart: await totals(c, ctx, { email: user?.email }) });
      }
      case 'POST /cart/code': {
        const c = await getCart(req, res, true);
        c.code = String(body.code || '').trim().toUpperCase().slice(0, 60);
        await saveCart(c);
        return send({ cart: await totals(c, ctx, { email: body.email || user?.email }) });
      }
      case 'POST /country': {
        const c = countries().find((x) => x.code === String(body.code || '').toUpperCase());
        if (c) setCookie(res, 'cc', c.code, { days: 365, httpOnly: false });
        return send({ ok: !!c });
      }
      case 'POST /checkout': {
        limit(`co:${clientIp(req)}`, 20, 10 * 60 * 1000);
        if (setting('checkout_login', '1') === '1' && (!user || user.admin)) return send({ error: 'Please sign in to place your order.', login: '/account/login?return=/checkout' }, 401);
        const c = await getCart(req, res);
        const email = String(body.email || user?.email || '').trim().toLowerCase();
        if (!/^\S+@\S+\.\S+$/.test(email)) fail(400, 'Please enter a valid email.');
        const a = body.address || {};
        for (const k of ['first_name', 'last_name', 'address1', 'city', 'zip']) if (!String(a[k] || '').trim()) fail(400, 'Please fill in your full delivery address.');
        // the country of the address decides currency + tax
        const shipCountry = countries().find((x) => x.code === String(a.country || '').toUpperCase());
        if (!shipCountry) fail(400, 'We do not ship to this country yet.');
        const sctx = ctxFor(shipCountry);
        if (shipCountry.code !== country.code) setCookie(res, 'cc', shipCountry.code, { days: 365, httpOnly: false });
        const t = await totals(c, sctx, { email });
        if (!t.lines.length) fail(400, 'Your cart is empty.');
        if (t.errors.length) return send({ error: t.errors.join(' '), cart: t }, 409);
        const addr = Object.fromEntries(['first_name', 'last_name', 'company', 'address1', 'address2', 'city', 'province', 'zip', 'phone'].map((k) => [k, String(a[k] || '').trim().slice(0, 200)]));
        addr.country = shipCountry.code; addr.country_name = shipCountry.name;
        const order = await createOrder({ cart: c, t, ctx: sctx, addr, email, phone: addr.phone, note: String(body.note || '').slice(0, 1000), customerId: user?.id, req, cookies: parseCookies(req), visitSid: body.vs });
        order.email = email;
        if (user && !user.admin) rememberAddress(user.id, addr).catch(() => {});
        if (body.marketing) await db.upsert('subscribers', { email, source: 'checkout', created_at: now() }, ['email']);
        if (body.eventId) capi(req, 'InitiateCheckout', body.eventId, { currency: sctx.currency, value: t.total, num_items: t.count }, email);
        c.items = []; c.code = ''; await saveCart(c);
        if (setting('stripe_secret')) {
          try { return send({ redirect: await stripeCheckout(order, t, sctx, siteBase(req)) }); } catch (e) { console.error('Stripe', e.message); fail(502, `Payment could not start: ${e.message}`); }
        }
        return send({ redirect: `/orders/${order.token}` });
      }
      case 'POST /account/login': {
        limit(`login:${clientIp(req)}`, 10);
        const cu = await db.get('SELECT * FROM customers WHERE email = ?', [String(body.email || '').trim().toLowerCase()]);
        if (!cu || !checkPassword(body.password, cu.password_hash)) fail(401, 'Email or password is wrong.');
        await startSession(res, 'customer', cu.id, 60);
        return send({ ok: true });
      }
      case 'POST /account/register': {
        limit(`reg:${clientIp(req)}`, 6);
        const email = String(body.email || '').trim().toLowerCase();
        if (!/^\S+@\S+\.\S+$/.test(email) || String(body.password || '').length < 8) fail(400, 'Please use a valid email and a password of at least 8 characters.');
        const ex = await db.get('SELECT id, password_hash FROM customers WHERE email = ?', [email]);
        if (ex && ex.password_hash) fail(400, 'You already have an account – please sign in.');
        const data = { email, first_name: body.first_name || '', last_name: body.last_name || '', phone: body.phone || '', password_hash: hashPassword(body.password), accepts_marketing: body.marketing ? 1 : 0, country: country.code };
        const id = ex ? (await db.update('customers', data, 'id = ?', [ex.id]), ex.id) : await db.insert('customers', { ...data, created_at: now() });
        await db.run('UPDATE orders SET customer_id = ? WHERE email = ? AND customer_id IS NULL', [id, email]);
        await startSession(res, 'customer', id, 60);
        return send({ ok: true });
      }
      case 'POST /auth/email/start': {
        limit(`otp:${clientIp(req)}`, 8, 15 * 60 * 1000);
        const email = String(body.email || '').trim().toLowerCase();
        if (!/^\S+@\S+\.\S+$/.test(email)) fail(400, 'Please enter a valid email address.');
        limit(`otpm:${email}`, 5, 15 * 60 * 1000);
        await startEmail(email);
        return send({ ok: true });
      }
      case 'POST /auth/email/verify': {
        limit(`otpv:${clientIp(req)}`, 20, 15 * 60 * 1000);
        const email = String(body.email || '').trim().toLowerCase();
        await checkEmail(email, body.code);
        const id = await customerFor({ email, first_name: body.first_name, last_name: body.last_name, country: country.code });
        await startSession(res, 'customer', id, 60);
        return send({ ok: true });
      }
      case 'POST /auth/firebase': {
        limit(`fb:${clientIp(req)}`, 20, 15 * 60 * 1000);
        const who = await verifyFirebase(body.idToken);
        if (!who.phone && !who.email) fail(400, 'This sign-in has no phone or email.');
        if (user && !user.admin && body.link) { // logged-in customer verifies a mobile number
          await db.update('customers', { phone: who.phone }, 'id = ?', [user.id]);
          return send({ ok: true });
        }
        const id = await customerFor({ email: who.email, phone: who.phone, name: who.name, first_name: body.first_name, last_name: body.last_name, country: country.code });
        await startSession(res, 'customer', id, 60);
        return send({ ok: true });
      }
      case 'POST /account/profile': {
        if (!user || user.admin) fail(401, 'Please sign in.');
        const d = { first_name: String(body.first_name || '').slice(0, 100), last_name: String(body.last_name || '').slice(0, 100) };
        const em = String(body.email || '').trim().toLowerCase();
        if (em && em !== user.email && /^\S+@\S+\.\S+$/.test(em) && user.email.endsWith('@phone.local') && !(await db.get('SELECT id FROM customers WHERE email = ?', [em]))) d.email = em;
        await db.update('customers', d, 'id = ?', [user.id]);
        return send({ ok: true });
      }
      case 'POST /account/address': {
        if (!user || user.admin) fail(401, 'Please sign in.');
        return send({ ok: true, addresses: await saveAddresses(user.id, body) });
      }
      case 'POST /account/reorder': {
        if (!user || user.admin) fail(401, 'Please sign in.');
        const items = await reorderItems(user.id, body.number);
        if (!items.length) fail(400, 'These products are not available any more.');
        const c = await getCart(req, res, true);
        for (const it of items) setLine(c, it.variant_id, it.qty, true);
        await saveCart(c);
        return send({ ok: true, added: items.length, cart: await totals(c, ctx) });
      }
      case 'POST /account/return': {
        if (!user || user.admin) fail(401, 'Please sign in.');
        limit(`ret:${user.id}`, 10, 60 * 60 * 1000);
        await requestReturn(user, body);
        return send({ ok: true });
      }
      case 'POST /account/logout': await endSession(req, res, 'customer'); return send({ ok: true });
      case 'POST /account/forgot': {
        limit(`forgot:${clientIp(req)}`, 5);
        const cu = await db.get('SELECT id, email FROM customers WHERE email = ?', [String(body.email || '').trim().toLowerCase()]);
        if (cu) {
          const pw = randomId(10);
          await db.update('customers', { password_hash: hashPassword(pw) }, 'id = ?', [cu.id]);
          await sendMail(cu.email, `Your new password – ${setting('store_name')}`, `<p>Your new password is <b>${pw}</b></p><p>Sign in and change it in your account.</p>`).catch(() => {});
        }
        return send({ ok: true, message: 'If this email has an account, a new password is on its way.' });
      }
      case 'POST /newsletter': {
        const email = String(body.email || '').trim().toLowerCase();
        if (!/^\S+@\S+\.\S+$/.test(email)) fail(400, 'Please enter a valid email.');
        await db.upsert('subscribers', { email, source: body.source || 'footer', created_at: now() }, ['email']);
        return send({ ok: true });
      }
      case 'POST /contact': {
        limit(`contact:${clientIp(req)}`, 5);
        if (!body.email || !body.message) fail(400, 'Please add your email and a message.');
        await db.insert('messages', { name: String(body.name || '').slice(0, 120), email: String(body.email).slice(0, 190), phone: String(body.phone || '').slice(0, 40), subject: String(body.subject || '').slice(0, 200), body: String(body.message).slice(0, 5000), created_at: now() });
        if (setting('notify_email')) sendMail(setting('notify_email'), `Contact form: ${body.subject || body.name || body.email}`, `<p><b>${body.name || ''}</b> (${body.email}) ${body.phone || ''}</p><p>${String(body.message).replace(/</g, '&lt;')}</p>`).catch(() => {});
        return send({ ok: true });
      }
      case 'POST /track/refresh': {
        limit(`trackr:${clientIp(req)}`, 30);
        const o = await db.get('SELECT * FROM orders WHERE token = ?', [String(body.token || '')]);
        if (!o) fail(404, 'Order not found.');
        await refreshForOrder(o.id);
        const st = await db.val('SELECT status FROM orders WHERE id = ?', [o.id]);
        return send({ shipments: await publicShipments(o), status: st });
      }
      case 'POST /track': {
        limit(`track:${clientIp(req)}`, 20);
        const o = await db.get('SELECT token FROM orders WHERE number = ? AND email = ?', [String(body.number || '').trim().toUpperCase().replace(/^#/, ''), String(body.email || '').trim().toLowerCase()]);
        if (!o) fail(404, 'We could not find an order with this number and email.');
        return send({ redirect: `/orders/${o.token}` });
      }
      default: return send({ error: 'Not found' }, 404);
    }
  } catch (e) {
    if (!e.status) console.error(e);
    if (!res.writableEnded) json(res, { error: e.status ? e.message : 'Something went wrong – please try again.' }, e.status || 500);
  }
}

export async function stripeWebhook(req, res) {
  const raw = (await readBody(req, 1024 * 1024)).toString('utf8');
  if (!verifyStripe(raw, req.headers['stripe-signature'])) { res.writeHead(400); return res.end('bad signature'); }
  const ev = JSON.parse(raw);
  const s = ev.data?.object || {};
  if ((ev.type === 'checkout.session.completed' || ev.type === 'checkout.session.async_payment_succeeded') && s.payment_status === 'paid') {
    const number = s.metadata?.order || s.client_reference_id;
    if (number) await markPaid(number, s.payment_intent || s.id, `Paid with Stripe (${s.payment_intent || s.id})`);
  }
  json(res, { received: true });
}
