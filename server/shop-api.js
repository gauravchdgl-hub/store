// Storefront JSON API (cart, checkout, account, search suggestions, page data for in-app navigation).
import { db, now } from './db.js';
import { readJSON, json, fail, limit, clientIp, hashPassword, checkPassword, setCookie, parseCookies, readBody, randomId } from './util.js';
import { visitorCountry, visitorRegion, regionFor, regions, ctxFor, countries, setting, siteBase as storeBase } from './store.js';
import { getCart, saveCart, setLine, totals } from './cart.js';
import { suggest, productCards } from './catalog.js';
import { getCustomer, startSession, endSession, isApp, BLOCKED_MSG } from './auth.js';
import { payMethods, paypalCheckout, cashfreeCheckout } from './payments.js';
import { createOrder, stripeCheckout, verifyStripe, markPaid, markFailed, refundOrder, metaEvent, sendMail } from './orders.js';
import { notifyLater } from './notify.js';
import { conversationFor, messagesOf, onCustomerMessage, addMessage } from './chat.js';
import { addReview, savePrefs, signOutEverywhere } from './account-extra.js';
import { aiReady } from './ai.js';
// checkout guards: carts being turned into an order right now, and the last order of each cart (2 minutes)
const BUSY = new Set();
const PLACED = new Map();
setInterval(() => { const old = Date.now() - 300000; for (const [k, v] of PLACED) if (v.at < old) PLACED.delete(k); }, 60000).unref();
const ZERO_DEC = new Set(['JPY', 'KRW', 'VND', 'CLP', 'XAF', 'XOF']);
import { loadPage } from './loaders.js';
import { config } from './config.js';
import { startEmail, checkEmail, verifyFirebase, customerFor } from './otp.js';
import { refreshForOrder, publicShipments } from './tracking.js';
import { saveAddresses, rememberAddress, reorderItems, requestReturn } from './customer-account.js';

const siteBase = (req) => storeBase() || `${req.headers['x-forwarded-proto'] || 'http'}://${req.headers.host}`;

// browser events (AddToCart, InitiateCheckout…) are also sent from the server so ad-blockers don't hide them from Meta
function capi(req, name, eventId, custom, email) {
  const ck = parseCookies(req);
  metaEvent(name, null, { event_id: eventId, url: req.headers.referer, custom_data: custom, user_data: { client_ip_address: clientIp(req), client_user_agent: req.headers['user-agent'], fbp: ck._fbp, fbc: ck._fbc, em: email ? [require256(email)] : undefined } }).catch(() => {});
}
import { sha256, parseJSON } from './util.js';
const require256 = (e) => sha256(String(e).trim().toLowerCase());

export async function handleShopApi(req, res, path, query) {
  try {
    const country = visitorCountry(req);
    const ctx = ctxFor(country, visitorRegion(req, country));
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
      case 'GET /recommend': {
        // bestsellers for "You May Also Like" (cart page)
        const { out } = await import('./loaders.js');
        const list = await productCards('p.available = 1', [], 'p.sold DESC, p.id DESC', 12);
        return send({ products: list.map((c) => out(c, ctx)) });
      }
      case 'GET /suggest': {
        const r = await suggest(query.q);
        const { out } = await import('./loaders.js');
        return send({ ...r, products: r.products.map((c) => out(c, ctx)) });
      }
      // ---------- chat widget ----------
      case 'GET /chat': {
        if (setting('chat_enabled', '1') !== '1') return send({ off: true });
        const c = await conversationFor(req, res, user);
        return send({ conv: c ? { id: c.id, status: c.status, name: c.name, hasContact: !!(c.email || c.phone) } : null, messages: c ? await messagesOf(c.id, query.after) : [], greeting: setting('chat_greeting', 'Namaste! 👋 How can we help you today?'), ai: aiReady() });
      }
      case 'POST /chat/send': {
        if (setting('chat_enabled', '1') !== '1') fail(403, 'Chat is off');
        limit(`chat:${clientIp(req)}`, 30, 10 * 60 * 1000);
        const text = String(body.text || '').trim().slice(0, 1500);
        if (!text) fail(400, 'Write a message');
        const c = await conversationFor(req, res, user, { create: true });
        if (body.name || body.email) await db.update('conversations', { ...(body.name ? { name: String(body.name).slice(0, 120) } : {}), ...(/^\S+@\S+\.\S+$/.test(body.email || '') ? { email: String(body.email).toLowerCase().slice(0, 190) } : {}) }, 'id = ?', [c.id]);
        await onCustomerMessage(await db.get('SELECT * FROM conversations WHERE id = ?', [c.id]), text, ctx);
        return send({ messages: await messagesOf(c.id, body.after) , status: (await db.get('SELECT status FROM conversations WHERE id = ?', [c.id])).status });
      }
      case 'POST /chat/human': {
        const c = await conversationFor(req, res, user, { create: true });
        const det = {};
        if (body.name) det.name = String(body.name).trim().slice(0, 120);
        if (/^\S+@\S+\.\S+$/.test(body.email || '')) det.email = String(body.email).trim().toLowerCase().slice(0, 190);
        if (String(body.phone || '').replace(/\D/g, '').length >= 6) det.phone = String(body.phone).trim().slice(0, 40);
        if (Object.keys(det).length) await db.update('conversations', det, 'id = ?', [c.id]);
        if (c.status !== 'open') {
          await db.update('conversations', { status: 'open' }, 'id = ?', [c.id]);
          const who = det.name || c.name;
          await addMessage(c.id, 'system', `${who ? `Thanks ${String(who).split(' ')[0]}! ` : ''}A person from our team will reply here${det.email || c.email ? ' and by e-mail' : ''}${det.phone || c.phone ? ', or call/WhatsApp you if needed' : ''}.`);
          notifyLater('support_handoff', { only: ['admin'], link: `/admin/inbox?c=${c.id}`, vars: { name: who || det.email || c.email || det.phone || c.phone || 'A visitor', message: c.last_text || '' } });
        }
        return send({ messages: await messagesOf(c.id, body.after), status: 'open' });
      }
      case 'GET /cart': { const c = await getCart(req, res); return send({ cart: await totals(c, ctx, { email: user?.email, customerId: user?.id, phone: user?.phone }) }); }
      case 'POST /cart/add': case 'POST /cart/update': {
        const c = await getCart(req, res, true);
        const vid = Number(body.variantId);
        if (!vid) fail(400, 'Missing product');
        const v = await db.get("SELECT v.id, v.price, p.id AS pid, p.title, p.tax_class FROM variants v JOIN products p ON p.id = v.product_id WHERE v.id = ? AND p.status = 'active'", [vid]);
        if (!v) fail(404, 'This product is no longer available.');
        setLine(c, vid, Math.round(Number(body.qty ?? 1)), path === '/cart/add');
        await saveCart(c);
        if (path === '/cart/add' && body.eventId) capi(req, 'AddToCart', body.eventId, { currency: ctx.currency, value: Number(body.value) || 0, content_ids: [String(v.pid)], content_type: 'product' }, user?.email);
        return send({ cart: await totals(c, ctx, { email: user?.email, customerId: user?.id, phone: user?.phone }) });
      }
      case 'POST /cart/ship': {
        const c = await getCart(req, res, true);
        c.ship = Number(body.id) || null;
        await saveCart(c);
        return send({ cart: await totals(c, ctx, { email: user?.email, customerId: user?.id, phone: user?.phone }) });
      }
      case 'POST /cart/code': {
        const c = await getCart(req, res, true);
        c.code = String(body.code || '').trim().toUpperCase().slice(0, 60);
        await saveCart(c);
        return send({ cart: await totals(c, ctx, { email: body.email || user?.email, customerId: user?.id, phone: user?.phone }) });
      }
      case 'POST /country': {
        const c = countries().find((x) => x.code === String(body.code || '').toUpperCase());
        if (c) setCookie(res, 'cc', c.code, { days: 365, httpOnly: false });
        // detected by the browser (time zone / location) – the customer can still change it in "Deliver to"
        setCookie(res, 'cca', body.auto && c ? '1' : '', { days: body.auto && c ? 365 : 0, httpOnly: false });
        const r = c ? regionFor(c.code, body.region) : null;
        setCookie(res, 'rg', r ? `${c.code}:${r.code}` : '', { days: r ? 365 : 0, httpOnly: false });
        return send({ ok: !!c, region: r ? r.code : '' });
      }
      case 'POST /checkout': {
        limit(`co:${clientIp(req)}`, 20, 10 * 60 * 1000);
        if (setting('checkout_login', '1') === '1' && (!user || user.admin)) return send({ error: 'Please sign in to place your order.', login: '/account/login?return=/checkout' }, 401);
        const c = await getCart(req, res);
        const email = String(body.email || user?.email || '').trim().toLowerCase();
        if (!/^\S+@\S+\.\S+$/.test(email)) fail(400, 'Please enter a valid email.');
        // a double click / network retry must not create a second order
        if (!c.id) fail(400, 'Your cart is empty.');
        const recent = PLACED.get(c.id);
        if (recent && Date.now() - recent.at < 120000 && !c.items.length) return send({ redirect: recent.redirect, duplicate: true });
        if (BUSY.has(c.id)) fail(409, 'Your order is being placed – please wait a moment.');
        // blocked / disabled customers cannot order (also as a guest with the same e-mail or phone)
        const bphone = String(body.address?.phone || '').replace(/[^\d+]/g, '');
        const blocked = await db.get("SELECT id FROM customers WHERE status IN ('blocked','disabled') AND (email = ? OR (? <> '' AND phone = ?))", [email, bphone, bphone]);
        if (blocked) fail(403, BLOCKED_MSG);
        BUSY.add(c.id);
        try {
        const a = body.address || {};
        // one-word names (e.g. "Gaurav") are fine; tell the customer exactly which box is empty
        const NEED = { first_name: 'Full name', address1: 'Address line 1', city: 'City', zip: 'Postal code' };
        const missing = Object.keys(NEED).filter((k) => !String(a[k] || '').trim()).map((k) => NEED[k]);
        if (missing.length) fail(400, `Please fill in: ${missing.join(', ')}.`);
        // the country of the address decides currency + tax
        const shipCountry = countries().find((x) => x.code === String(a.country || '').toUpperCase());
        if (!shipCountry) fail(400, 'We do not ship to this country yet.');
        // the state of the delivery address decides state tax + state price change
        const shipRegion = regionFor(shipCountry.code, a.province);
        if (regions(shipCountry.code).length && !shipRegion) fail(400, `Please choose your ${shipCountry.code === 'CA' ? 'province' : 'state'}.`);
        const sctx = ctxFor(shipCountry, shipRegion);
        if (shipRegion) setCookie(res, 'rg', `${shipCountry.code}:${shipRegion.code}`, { days: 365, httpOnly: false });
        if (shipCountry.code !== country.code) setCookie(res, 'cc', shipCountry.code, { days: 365, httpOnly: false });
        const t = await totals(c, sctx, { email, customerId: user && !user.admin ? user.id : null, phone: String(a.phone || '').replace(/[^\d+]/g, '') });
        if (c.code && t.codeMsg) return send({ error: `${t.codeMsg} Remove the code to continue.`, cart: t }, 409);
        if (!t.lines.length) fail(400, 'Your cart is empty.');
        if (t.errors.length) return send({ error: t.errors.join(' '), cart: t }, 409);
        // payment method: one the delivery country may use (Settings → Payments → countries)
        const methods = payMethods(sctx);
        // nothing switched on for this country → order without online payment (as before: you confirm the payment)
        const pay = methods.length ? (methods.find((m) => m.id === String(body.pay || '')) || methods[0]).id : 'manual';
        const addr = Object.fromEntries(['first_name', 'last_name', 'company', 'address1', 'address2', 'city', 'province', 'zip', 'phone'].map((k) => [k, String(a[k] || '').trim().slice(0, 200)]));
        addr.country = shipCountry.code; addr.country_name = shipCountry.name;
        // billing address: the customer's own one when given ("not the same as shipping"), else the delivery address
        let bill = addr;
        const B = body.billing && typeof body.billing === 'object' ? body.billing : null;
        if (B) {
          const clean = (v, n = 190) => String(v || '').trim().slice(0, n);
          const b = { first_name: clean(B.first_name, 80), last_name: clean(B.last_name, 80), company: clean(B.company, 120), vat_number: clean(B.vat_number, 40).toUpperCase().replace(/\s+/g, ''), address1: clean(B.address1), address2: clean(B.address2), city: clean(B.city, 120), zip: clean(B.zip, 20), country: clean(B.country, 2).toUpperCase(), province: '' };
          const need = { first_name: 'billing name', address1: 'billing address', city: 'billing city', zip: 'billing postal code' };
          const miss = Object.keys(need).filter((k) => !b[k]).map((k) => need[k]);
          if (miss.length) fail(400, `Please fill in: ${miss.join(', ')}.`);
          if (!/^[A-Z]{2}$/.test(b.country)) b.country = addr.country;
          bill = b;
        }
        const order = await createOrder({ cart: c, t, ctx: sctx, addr, email, phone: addr.phone, note: String(body.note || '').slice(0, 1000), customerId: user?.id, req, cookies: parseCookies(req), visitSid: body.vs, pay });
        order.email = email;
        await db.update('orders', { billing_address: JSON.stringify(bill) }, 'id = ?', [order.id]);
        if (user && !user.admin) { rememberAddress(user.id, addr).catch(() => {}); if (!user.billing_address) db.update('customers', { billing_address: JSON.stringify(addr), ...(!user.country ? { country: addr.country } : {}) }, 'id = ?', [user.id]).catch(() => {}); }
        if (body.marketing) await db.upsert('subscribers', { email, source: 'checkout', created_at: now() }, ['email']);
        if (body.eventId) capi(req, 'InitiateCheckout', body.eventId, { currency: sctx.currency, value: t.total, num_items: t.count }, email);
        c.items = []; c.code = ''; await saveCart(c);
        if (pay !== 'manual') {
          try {
            const redirect = pay === 'paypal' ? await paypalCheckout(order, t, sctx, siteBase(req)) : pay === 'cashfree' ? await cashfreeCheckout(order, t, sctx, siteBase(req), { email, phone: addr.phone, name: `${addr.first_name} ${addr.last_name}`.trim() }) : await stripeCheckout(order, t, sctx, siteBase(req), pay === 'klarna' ? { only: 'klarna' } : {});
            PLACED.set(c.id, { redirect, at: Date.now() }); return send({ redirect });
          } catch (e) { console.error('payment start', pay, order.number, e.message); fail(502, 'The payment page could not be opened. Please try again or choose another payment method.'); }
        }
        notifyLater('order_placed', { order: await db.get('SELECT * FROM orders WHERE id = ?', [order.id]) });
        PLACED.set(c.id, { redirect: `/orders/${order.token}`, at: Date.now() });
        return send({ redirect: `/orders/${order.token}` });
        } finally { BUSY.delete(c.id); }
      }
      case 'POST /account/login': {
        limit(`login:${clientIp(req)}`, 10);
        fail(410, 'Please sign in with a one-time code sent to your e-mail or mobile.');
        const cu = await db.get('SELECT * FROM customers WHERE email = ?', [String(body.email || '').trim().toLowerCase()]);
        if (!cu || !checkPassword(body.password, cu.password_hash)) fail(401, 'Email or password is wrong.');
        const token = await startSession(res, 'customer', cu.id, 60);
        return send({ ok: true, ...(isApp(req) ? { token } : {}) });
      }
      case 'POST /account/register': {
        limit(`reg:${clientIp(req)}`, 6);
        // accounts are created by verifying a one-time code – never by typing someone's e-mail address
        fail(410, 'Please sign in with a one-time code sent to your e-mail or mobile – your account is created automatically.');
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
        const id = await customerFor({ email, first_name: body.first_name, last_name: body.last_name, country: country.code, method: 'email', emailVerified: true });
        const token = await startSession(res, 'customer', id, 60);
        return send({ ok: true, ...(isApp(req) ? { token } : {}) });
      }
      case 'POST /auth/firebase': {
        limit(`fb:${clientIp(req)}`, 20, 15 * 60 * 1000);
        const who = await verifyFirebase(body.idToken);
        if (!who.phone && !who.email) fail(400, 'This sign-in has no phone or email.');
        if (user && !user.admin && body.link) { // logged-in customer verifies a mobile number
          if (await db.get('SELECT id FROM customers WHERE phone = ? AND id <> ?', [who.phone, user.id])) fail(409, 'This mobile number already belongs to another account. Sign in with it to use that account.');
          await db.update('customers', { phone: who.phone, phone_verified: 1, login_methods: [...new Set([...String(user.login_methods || '').split(',').filter(Boolean), 'phone'])].join(',') }, 'id = ?', [user.id]);
          return send({ ok: true });
        }
        const id = await customerFor({ email: who.email, phone: who.phone, name: who.name, first_name: body.first_name, last_name: body.last_name, country: country.code, method: who.method, uid: who.uid, emailVerified: who.emailVerified, phoneVerified: who.phoneVerified });
        const token = await startSession(res, 'customer', id, 60);
        return send({ ok: true, ...(isApp(req) ? { token } : {}) });
      }
      case 'POST /account/profile': {
        if (!user || user.admin) fail(401, 'Please sign in.');
        const d = { first_name: String(body.first_name || '').slice(0, 100), last_name: String(body.last_name || '').slice(0, 100) };
        const em = String(body.email || '').trim().toLowerCase();
        if (em && em !== user.email && /^\S+@\S+\.\S+$/.test(em) && user.email.endsWith('@phone.local') && !(await db.get('SELECT id FROM customers WHERE email = ?', [em]))) d.email = em;
        await db.update('customers', d, 'id = ?', [user.id]);
        return send({ ok: true });
      }
      case 'POST /account/review': {
        if (!user || user.admin) fail(401, 'Please sign in.');
        limit(`rev:${user.id}`, 20, 60 * 60 * 1000);
        return send(await addReview(user, body));
      }
      case 'POST /account/wishlist': {
        if (!user || user.admin) return send({ list: null });
        const clean = (a) => (Array.isArray(a) ? a : []).map((x) => String(x).slice(0, 190)).filter((x) => /^[\w-]+$/.test(x)).slice(0, 300);
        const list = body.list ? clean(body.list) : [...new Set([...clean(parseJSON(user.wishlist, [])), ...clean(body.merge)])];
        await db.update('customers', { wishlist: JSON.stringify(list) }, 'id = ?', [user.id]);
        return send({ list });
      }
      case 'POST /account/prefs': {
        if (!user || user.admin) fail(401, 'Please sign in.');
        return send(await savePrefs(user, body));
      }
      case 'POST /account/logout-all': {
        if (!user || user.admin) fail(401, 'Please sign in.');
        await signOutEverywhere(user.id); await endSession(req, res, 'customer');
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
          // one-time sign-in link (valid 1 hour) – no passwords are ever e-mailed
          const token = randomId(40);
          await db.upsert('otp_codes', { k: `reset:${sha256(token)}`, code_hash: String(cu.id), tries: 0, expires_at: new Date(Date.now() + 3600000).toISOString().slice(0, 19).replace('T', ' ') }, ['k']);
          notifyLater('password_reset', { to: { email: cu.email }, vars: { reset_url: `${siteBase(req)}/account/magic?t=${token}`, first_name: 'there' }, only: ['email'] });
        }
        return send({ ok: true, message: 'If this email has an account, a sign-in link is on its way.' });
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
        notifyLater('contact_message', { to: { email: String(body.email).slice(0, 190), name: String(body.name || '').slice(0, 120) || 'there' }, link: '/admin/inbox', vars: { name: String(body.name || body.email).slice(0, 120), first_name: String(body.name || 'there').split(' ')[0], email: String(body.email).slice(0, 190), phone: String(body.phone || '').slice(0, 40), subject: String(body.subject || 'Contact form').slice(0, 200), message: String(body.message).slice(0, 2000) } });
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
  const number = s.metadata?.order || s.client_reference_id;
  if ((ev.type === 'checkout.session.completed' || ev.type === 'checkout.session.async_payment_succeeded') && s.payment_status === 'paid') {
    if (number) await markPaid(number, s.payment_intent || s.id, `Paid with Stripe (${s.payment_intent || s.id})`, { provider: 'stripe', amount: ZERO_DEC.has(String(s.currency).toUpperCase()) ? s.amount_total : s.amount_total / 100, currency: String(s.currency || '').toUpperCase(), raw: { id: s.id, pi: s.payment_intent, event: ev.id } });
  } else if (ev.type === 'checkout.session.expired' || ev.type === 'checkout.session.async_payment_failed') {
    if (number) await markFailed(number, s.id, ev.type === 'checkout.session.expired' ? 'Checkout expired – customer did not pay' : 'Payment failed');
  } else if (ev.type === 'charge.refunded' && s.payment_intent) {
    // refunds made in the Stripe dashboard are copied to the order
    const o = await db.get('SELECT * FROM orders WHERE payment_ref = ?', [s.payment_intent]);
    for (const rf of (s.refunds?.data || [])) if (o && rf.status === 'succeeded') await refundOrder(o, { amount: ZERO_DEC.has(String(rf.currency).toUpperCase()) ? rf.amount : rf.amount / 100, reason: 'Refunded in Stripe', providerRefund: rf }).catch(() => {});
  } else if ((ev.type === 'refund.created' || ev.type === 'refund.updated') && s.object === 'refund' && s.status === 'succeeded' && s.payment_intent) {
    const o = await db.get('SELECT * FROM orders WHERE payment_ref = ?', [s.payment_intent]);
    if (o) await refundOrder(o, { amount: ZERO_DEC.has(String(s.currency).toUpperCase()) ? s.amount : s.amount / 100, reason: 'Refunded in Stripe', providerRefund: s }).catch(() => {});
  }
  json(res, { received: true });
}
