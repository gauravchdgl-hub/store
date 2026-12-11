// Customer chat: website widget + WhatsApp, answered by the store bot (AI on real store data, or simple rules
// when no AI key is set) and handed over to a person on request. Staff reply from Admin → Inbox.
import crypto from 'node:crypto';
import { db, now } from './db.js';
import { setting, settings, countries, ctxFor, currencies, ruleMult } from './store.js';
import { parseJSON, readBody, json, fail, parseCookies, setCookie, randomId, esc } from './util.js';
import { listProducts } from './catalog.js';
import { showPrice, money } from '../src/shared/price.js';
import { ORDER_STATUSES, PAYMENT_STATUSES } from '../src/shared/order-status.js';
import { aiChat, aiReady } from './ai.js';
import { notifyLater, sendWhatsApp } from './notify.js';
import { publicShipments } from './tracking.js';
import { config } from './config.js';

const HUMAN = /\b(human|person|agent|staff|someone|real person|talk to (a|someone)|call me|support team|manager|insaan|aadmi|baat karni)\b/i;
const base = () => (setting('public_url') || config.publicUrl || '').replace(/\/$/, '');

// ---------- conversations ----------
export async function conversationFor(req, res, user, { create = false } = {}) {
  const tok = parseCookies(req).yd_chat;
  let c = tok && /^[A-Za-z0-9_-]{20,64}$/.test(tok) ? await db.get('SELECT * FROM conversations WHERE token = ?', [tok]) : null;
  if (!c && user && !user.admin) c = await db.get("SELECT * FROM conversations WHERE customer_id = ? AND channel = 'web' AND status <> 'closed' ORDER BY id DESC LIMIT 1", [user.id]);
  if (!c && create) {
    const token = randomId(32);
    const id = await db.insert('conversations', { token, channel: 'web', status: 'bot', customer_id: user && !user.admin ? user.id : null, name: user && !user.admin ? [user.first_name, user.last_name].filter(Boolean).join(' ') || null : null, email: user && !user.admin && !/@phone\.local$/.test(user.email) ? user.email : null, phone: user?.phone || null, last_at: now(), created_at: now() });
    c = await db.get('SELECT * FROM conversations WHERE id = ?', [id]);
  }
  if (c && parseCookies(req).yd_chat !== c.token) setCookie(res, 'yd_chat', c.token, { days: 60 });
  if (c && user && !user.admin) {
    const fill = {};
    if (!c.customer_id) fill.customer_id = user.id;
    if (!c.name && (user.first_name || user.last_name)) fill.name = [user.first_name, user.last_name].filter(Boolean).join(' ').slice(0, 120);
    if (!c.email && user.email && !/@phone\.local$/.test(user.email)) fill.email = String(user.email).toLowerCase();
    if (!c.phone && user.phone) fill.phone = String(user.phone).slice(0, 40);
    if (Object.keys(fill).length) { await db.update('conversations', fill, 'id = ?', [c.id]); Object.assign(c, fill); }
  }
  return c;
}
export async function addMessage(convId, sender, body, meta = null) {
  const id = await db.insert('chat_messages', { conv_id: convId, sender, body: String(body || '').slice(0, 4000), meta: meta ? JSON.stringify(meta) : null, created_at: now() });
  const upd = { last_at: now(), last_text: String(body || '').slice(0, 190) };
  await db.update('conversations', upd, 'id = ?', [convId]);
  if (sender === 'customer') await db.run('UPDATE conversations SET unread = unread + 1 WHERE id = ?', [convId]);
  return id;
}
export const messagesOf = async (convId, after = 0) => (await db.all('SELECT id, sender, body, meta, created_at FROM chat_messages WHERE conv_id = ? AND id > ? ORDER BY id LIMIT 200', [convId, Number(after) || 0])).map((m) => ({ ...m, meta: parseJSON(m.meta, null) }));

// ---------- store knowledge for the bot ----------
function faqs() {
  return String(setting('chat_faq', '')).split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean).map((b) => { const [q, ...a] = b.split('\n'); return { q: q.replace(/^q:\s*/i, ''), a: a.join(' ').replace(/^a:\s*/i, '') }; });
}
async function productHits(text, ctx, n = 5) {
  const q = String(text || '').replace(/[^\p{L}\p{N}\s&'-]/gu, ' ').replace(/\b(do you have|have you got|price of|price|cost|how much|is|are|the|a|an|available|in stock|stock|show me|i want|need|buy|kya|hai|milega|ka|ki|ke)\b/gi, ' ').replace(/\s+/g, ' ').trim();
  if (q.length < 2) return [];
  const r = await listProducts({ q }, { per: n, page: 1 }).catch(() => null);
  return (r?.items || []).slice(0, n).map((p) => ({ title: p.title, url: `/products/${p.handle}`, image: p.image, price: money(showPrice(p.price, ctx, p.tax, ruleMult(ctx, p.bid, p.cid)), ctx), available: !!p.available, brand: p.brand || '' }));
}
async function ordersFor(conv, text) {
  const out = [];
  if (conv.customer_id) out.push(...await db.all('SELECT * FROM orders WHERE customer_id = ? ORDER BY id DESC LIMIT 5', [conv.customer_id]));
  // a guest can look up an order with its number + the e-mail used
  const num = /\b([A-Z]{1,4}[A-Z0-9]{6,12})\b/.exec(String(text).toUpperCase())?.[1];
  const mail = /[\w.+-]+@[\w-]+\.[\w.-]+/.exec(String(text))?.[0]?.toLowerCase() || conv.email;
  if (num && !out.some((o) => o.number === num) && mail) { const o = await db.get('SELECT * FROM orders WHERE number = ? AND email = ?', [num, mail]); if (o) out.unshift(o); }
  const rows = [];
  for (const o of out.slice(0, 5)) {
    const ship = await publicShipments(o).catch(() => []);
    rows.push({ number: o.number, date: String(o.created_at).slice(0, 10), status: ORDER_STATUSES[o.status] || o.status, payment: PAYMENT_STATUSES[o.payment_status] || o.payment_status, total: `${o.currency} ${Number(o.total).toFixed(2)}`, tracking: ship.map((s) => `${s.label}${s.number ? ` (tracking no. ${s.number})` : ''}${s.eta ? `, expected ${s.eta}` : ''}`).join('; '), link: `${base()}/orders/${o.token}` });
  }
  return { rows, askedNumber: num, hadEmail: !!mail };
}
function shippingInfo() {
  return countries().map((c) => `${c.name}: ${Number(c.shipping_fee) ? `${c.currency} ${Number(c.shipping_fee).toFixed(2)}` : 'shipping fee shown at checkout'}${Number(c.free_over) ? `, free over ${c.currency} ${Number(c.free_over).toFixed(0)}` : ''}${c.delivery_days ? `, ${String(c.delivery_days).replace(/\s*days?$/i, '')} days` : ''}`).join('\n');
}

// ---------- the bot ----------
async function botReply(conv, text, ctx) {
  const s = settings();
  const history = (await db.all('SELECT sender, body FROM chat_messages WHERE conv_id = ? ORDER BY id DESC LIMIT 12', [conv.id])).reverse();
  const products = await productHits(text, ctx);
  const orders = /order|track|deliver|ship|parcel|where|status|refund|return|cancel|invoice|[A-Z]{2}[A-Z0-9]{6}/i.test(text) ? await ordersFor(conv, text) : { rows: [] };
  if (HUMAN.test(text)) return { handoff: true, text: 'Sure – I have asked our team to join this chat. A person will reply here as soon as possible (usually within a few hours). You can keep writing in the meantime.' };
  if (aiReady()) {
    const system = `You are the friendly shopping assistant of ${s.store_name} (${base() || 'online store'}), an online shop for authentic Indian groceries, Ayurveda, beauty and household products shipped worldwide from ${s.ship_from || 'India'}.
Rules:
- Answer ONLY from the STORE DATA below. Never invent products, prices, stock, delivery dates, order details or policies. If the data does not answer the question, say you are not sure and offer a person from the team (the customer can type "talk to a person").
- Keep answers short (max 4 sentences), warm and clear. Reply in the customer's language (English, Hindi, Hinglish, …).
- Prices: quote them exactly as given (they are already in the customer's currency, ${ctx.currency}).
- Orders: only talk about the orders listed in STORE DATA. If the customer asks about another order, ask for the order number AND the e-mail used.
- Never ask for card numbers, passwords or OTP codes.
- When you recommend a product, mention its name exactly as written; the chat shows product cards automatically.

STORE DATA
Customer: ${conv.name || 'guest'}${conv.customer_id ? ' (signed in)' : ' (not signed in)'} · country ${ctx.country} · currency ${ctx.currency}
Matching products: ${products.length ? products.map((p) => `\n- ${p.title}${p.brand ? ` by ${p.brand}` : ''} – ${p.price} – ${p.available ? 'in stock' : 'out of stock'}`).join('') : 'none found for this message'}
Orders: ${orders.rows.length ? orders.rows.map((o) => `\n- ${o.number} (${o.date}): ${o.status}, payment ${o.payment}, total ${o.total}${o.tracking ? `, delivery: ${o.tracking}` : ''}, page ${o.link}`).join('') : 'none available'}
Shipping (per country):\n${shippingInfo()}
Returns: ${Number(s.returns_days) ? `customers can request a return within ${s.returns_days} days of delivery from My Account → Orders` : 'contact the team for returns'}.
Payment: card through Stripe${s.manual_payment === '1' ? `; also ${s.manual_payment_text}` : ''}.
Contact: ${[s.store_email, s.store_phone, s.whatsapp ? `WhatsApp +${s.whatsapp}` : ''].filter(Boolean).join(' · ') || 'this chat'}.
FAQ:\n${faqs().map((f) => `Q: ${f.q}\nA: ${f.a}`).join('\n') || 'none'}`;
    const msgs = [];
    for (const m of history) { const role = m.sender === 'customer' ? 'user' : 'assistant'; if (m.sender === 'system') continue; if (msgs.length && msgs[msgs.length - 1].role === role) msgs[msgs.length - 1].content += `\n${m.body}`; else msgs.push({ role, content: m.body }); }
    while (msgs.length && msgs[0].role !== 'user') msgs.shift();
    if (!msgs.length || msgs[msgs.length - 1].role !== 'user') msgs.push({ role: 'user', content: text });
    try {
      const reply = await aiChat(system, msgs);
      const shown = products.filter((p) => reply.toLowerCase().includes(p.title.toLowerCase().slice(0, 18))).slice(0, 4);
      return { text: reply || 'Sorry, I could not find that. Type "talk to a person" and our team will help.', products: shown.length ? shown : (/product|have|price|buy|stock|recommend/i.test(text) ? products.slice(0, 3) : []), ai: true };
    } catch (e) { console.error('chat AI', e.message); }
  }
  // ---- simple rules (no AI key, or AI failed) ----
  const t = text.toLowerCase();
  const faq = faqs().find((f) => f.q.toLowerCase().split(/\W+/).filter((w) => w.length > 3).filter((w) => t.includes(w)).length >= 2);
  if (faq) return { text: faq.a };
  if (orders.rows.length && /order|track|deliver|ship|parcel|where|status/i.test(t)) {
    const o = orders.rows[0];
    return { text: `Your order ${o.number} (${o.date}) is: ${o.status}.${o.tracking ? ` Delivery: ${o.tracking}.` : ''} Full details: ${o.link}` };
  }
  if (/order|track|parcel|where is/i.test(t)) return { text: conv.customer_id ? 'I could not find an order on your account yet. Please send the order number and the e-mail you used.' : 'Please send your order number and the e-mail you used for the order, and I will look it up. (Or sign in to see all your orders.)' };
  if (/ship|deliver|postage|courier/i.test(t)) return { text: `We ship worldwide from ${s.ship_from || 'India'}. The exact shipping price is shown in the cart for your country. ${countries().find((c) => c.code === ctx.country)?.delivery_days ? `Delivery to your country usually takes ${String(countries().find((c) => c.code === ctx.country).delivery_days).replace(/\s*days?$/i, '')} days.` : ''}`.trim() };
  if (/return|refund|exchange|damaged|broken|wrong item/i.test(t)) return { text: Number(s.returns_days) ? `You can request a return within ${s.returns_days} days of delivery: My Account → Orders → Request a return. For damaged or wrong items please send a photo here and our team will sort it out.` : 'Please tell us your order number and what happened – our team will help you.' };
  if (/pay|card|upi|paypal|bank/i.test(t)) return { text: `You can pay by card (secure checkout by Stripe)${s.manual_payment === '1' ? ` or ${s.manual_payment_text}` : ''}.` };
  if (products.length) return { text: `Here is what I found for “${text.slice(0, 60)}”:`, products: products.slice(0, 4) };
  if (/^(hi|hello|hey|namaste|hii+|good (morning|evening))\b/i.test(t)) return { text: `Namaste! 👋 I can help you find products, check prices, shipping and your order status. What are you looking for?` };
  return { text: 'Sorry, I am not sure about that. You can ask about products, prices, shipping or your order – or type "talk to a person" and our team will reply here.' };
}

/** customer wrote → save, answer (bot) or alert the team */
export async function onCustomerMessage(conv, text, ctx) {
  await addMessage(conv.id, 'customer', text);
  if (conv.status === 'closed') await db.update('conversations', { status: 'bot' }, 'id = ?', [conv.id]), (conv.status = 'bot');
  if (conv.status !== 'bot' || setting('chat_bot', '1') !== '1') {
    if (conv.status !== 'open') await db.update('conversations', { status: 'open' }, 'id = ?', [conv.id]);
    return null;
  }
  const r = await botReply(conv, text, ctx);
  const id = await addMessage(conv.id, 'bot', r.text, r.products?.length ? { products: r.products } : null);
  if (r.handoff) {
    await db.update('conversations', { status: 'open' }, 'id = ?', [conv.id]);
    notifyLater('support_handoff', { to: { email: '' }, only: ['admin'], link: `/admin/inbox?c=${conv.id}`, vars: { name: conv.name || conv.email || conv.phone || 'A customer', message: text.slice(0, 300) } });
  }
  return { id, ...r };
}

// ---------- WhatsApp Cloud API webhook (incoming customer messages) ----------
export async function whatsappWebhook(req, res, query) {
  if (req.method === 'GET') {
    if (query['hub.mode'] === 'subscribe' && setting('wa_verify_token') && query['hub.verify_token'] === setting('wa_verify_token')) { res.writeHead(200, { 'Content-Type': 'text/plain' }); return res.end(String(query['hub.challenge'] || '')); }
    res.writeHead(403); return res.end('forbidden');
  }
  const raw = await readBody(req, 2 * 1024 * 1024);
  const secret = setting('wa_app_secret');
  // without the app secret we cannot tell Meta's messages from fakes – they are ignored
  if (!secret) { console.error('WhatsApp webhook: set WHATSAPP_APP_SECRET – incoming message ignored'); res.writeHead(401); return res.end('app secret not set'); }
  {
    const sig = String(req.headers['x-hub-signature-256'] || '');
    const want = 'sha256=' + crypto.createHmac('sha256', secret).update(raw).digest('hex');
    if (sig.length !== want.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(want))) { res.writeHead(401); return res.end('bad signature'); }
  }
  json(res, { ok: true }); // answer Meta at once, work after
  const body = parseJSON(raw.toString('utf8'), {});
  for (const e of body.entry || []) for (const ch of e.changes || []) {
    const v = ch.value || {};
    // delivery reports for messages we sent (order updates): sent → delivered → read, or failed with a reason
    for (const st of v.statuses || []) {
      if (!st.id || !['delivered', 'read', 'failed'].includes(st.status)) continue;
      const err = st.status === 'failed' ? String(st.errors?.[0]?.title || st.errors?.[0]?.message || 'failed').slice(0, 500) : '';
      await db.run(`UPDATE notify_log SET status = ?${err ? ', error = ?' : ''} WHERE channel = 'whatsapp' AND provider_id = ?`, err ? [st.status, err, st.id] : [st.status, st.id]).catch(() => {});
    }
    for (const m of v.messages || []) {
      try {
        const phone = `+${String(m.from || '').replace(/\D/g, '')}`;
        const name = v.contacts?.find((c) => c.wa_id === m.from)?.profile?.name || '';
        const text = m.type === 'text' ? m.text?.body : m.type === 'button' ? m.button?.text : m.type === 'interactive' ? (m.interactive?.button_reply?.title || m.interactive?.list_reply?.title) : `[${m.type} message]`;
        if (!text) continue;
        let conv = await db.get("SELECT * FROM conversations WHERE channel = 'whatsapp' AND phone = ? ORDER BY id DESC LIMIT 1", [phone]);
        if (!conv) {
          const cu = await db.get('SELECT id, email FROM customers WHERE phone = ?', [phone]);
          const id = await db.insert('conversations', { token: `wa_${randomId(28)}`, channel: 'whatsapp', status: 'bot', phone, name: name || null, customer_id: cu?.id || null, email: cu && !/@phone\.local$/.test(cu.email) ? cu.email : null, last_at: now(), created_at: now() });
          conv = await db.get('SELECT * FROM conversations WHERE id = ?', [id]);
        }
        if (await db.val('SELECT COUNT(*) FROM chat_messages WHERE conv_id = ? AND meta LIKE ?', [conv.id, `%"wa_id":"${m.id}"%`])) continue; // Meta can send twice
        await db.insert('chat_messages', { conv_id: conv.id, sender: 'customer', body: String(text).slice(0, 4000), meta: JSON.stringify({ wa_id: m.id }), created_at: now() });
        await db.run('UPDATE conversations SET unread = unread + 1, last_at = ?, last_text = ? WHERE id = ?', [now(), String(text).slice(0, 190), conv.id]);
        if (conv.status === 'closed') { await db.update('conversations', { status: 'bot' }, 'id = ?', [conv.id]); conv.status = 'bot'; }
        if (conv.status === 'bot' && setting('chat_wa_bot', '1') === '1' && setting('chat_bot', '1') === '1') {
          const country = countries().find((c) => c.code === (setting('default_country') || 'US')) || countries()[0];
          const r = await botReply(conv, text, ctxFor(country));
          let out = r.text;
          if (r.products?.length) out += '\n\n' + r.products.map((p) => `• ${p.title} – ${p.price}\n${base()}${p.url}`).join('\n');
          await addMessage(conv.id, 'bot', out);
          await sendWhatsApp(phone, { text: out }).catch((err) => console.error('WA reply', err.message));
          if (r.handoff) { await db.update('conversations', { status: 'open' }, 'id = ?', [conv.id]); notifyLater('support_handoff', { only: ['admin'], link: `/admin/inbox?c=${conv.id}`, vars: { name: name || phone, message: text.slice(0, 300) } }); }
        } else if (conv.status !== 'open') await db.update('conversations', { status: 'open' }, 'id = ?', [conv.id]);
      } catch (err) { console.error('WA webhook', err.message); }
    }
  }
}

/** staff reply (admin inbox) */
export async function agentReply(convId, text, by) {
  const c = await db.get('SELECT * FROM conversations WHERE id = ?', [convId]);
  if (!c) fail(404, 'Conversation not found');
  const t = String(text || '').trim();
  if (!t) fail(400, 'Write a message');
  await addMessage(c.id, 'agent', t, { by });
  await db.update('conversations', { status: c.status === 'bot' ? 'open' : c.status, unread: 0 }, 'id = ?', [c.id]);
  if (c.channel === 'whatsapp' && c.phone) await sendWhatsApp(c.phone, { text: t });
  // website chat: the customer may have left – also send the answer by e-mail (Customer support e-mail template)
  else if (c.email && setting('chat_email_replies', '1') === '1') notifyLater('support_reply', { customer: { email: c.email, first_name: String(c.name || '').split(' ')[0], last_name: '' }, only: ['email'], vars: { message: t } });
  return { ok: true };
}
