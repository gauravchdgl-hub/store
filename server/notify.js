// Notification center: one place that sends every customer / admin message.
//   notify('order_placed', { order })  →  e-mail + WhatsApp + SMS + admin, as set in Admin → Notifications.
// Templates are edited in the admin (with live preview). Secrets come from env vars (see secrets.js).
import { db, now } from './db.js';
import { setting, settings } from './store.js';
import { sendMail } from './orders.js';
import { esc, parseJSON } from './util.js';
import { config } from './config.js';
import { ORDER_STATUSES, PAYMENT_STATUSES } from '../src/shared/order-status.js';

export const CHANNELS = { email: 'E-mail', whatsapp: 'WhatsApp', sms: 'SMS', admin: 'Admin alert' };

// event → label, who gets it, channels on by default, default texts
const T = (subject, email, short) => ({ subject, email, short });
export const EVENTS = {
  account_registered: { group: 'Account', label: 'Welcome / registration', on: ['email'], ...T('Welcome to {{store_name}}', '<p>Hi {{first_name}},</p><p>Your account is ready. You can now track orders, save addresses and check out faster.</p>{{button:Go to my account|{{account_url}}}}', 'Welcome to {{store_name}}, {{first_name}}! Your account is ready: {{account_url}}') },
  otp: { group: 'Account', label: 'Sign-in code (OTP)', on: ['email'], ...T('{{otp}} is your {{store_name}} sign-in code', '<p>Your sign-in code is</p><p style="font-size:32px;font-weight:800;letter-spacing:6px;margin:10px 0">{{otp}}</p><p>It is valid for 10 minutes. If you did not ask for it, you can ignore this e-mail.</p>', '{{otp}} is your {{store_name}} code. Valid for 10 minutes. Do not share it.') },
  password_reset: { group: 'Account', label: 'Password reset', on: ['email'], ...T('Reset your {{store_name}} password', '<p>Hi {{first_name}},</p><p>Click the button to choose a new password. The link works for 1 hour.</p>{{button:Choose a new password|{{reset_url}}}}<p>If you did not ask for this, ignore this e-mail.</p>', 'Reset your {{store_name}} password: {{reset_url}}') },
  order_placed: { group: 'Orders', label: 'Order confirmation', on: ['email', 'whatsapp', 'sms', 'admin'], ...T('Order {{order_number}} confirmed – thank you!', '<p>Hi {{first_name}},</p><p>Thank you for shopping with us! We have received your order <b>{{order_number}}</b>.</p>{{items}}{{button:View your order|{{order_url}}}}', 'Hi {{first_name}}, thank you! Your order {{order_number}} ({{total}}) is confirmed. Track it here: {{order_url}} – {{store_name}}') },
  payment_received: { group: 'Payments', label: 'Payment received', on: ['email', 'admin'], ...T('Payment received for order {{order_number}}', '<p>Hi {{first_name}},</p><p>We have received your payment of <b>{{total}}</b> for order <b>{{order_number}}</b>. Your invoice is attached.</p>{{button:View your order|{{order_url}}}}', 'Payment of {{total}} received for order {{order_number}}. Thank you! – {{store_name}}') },
  payment_failed: { group: 'Payments', label: 'Payment failed', on: ['email', 'admin'], ...T('Payment for order {{order_number}} did not go through', '<p>Hi {{first_name}},</p><p>Your payment for order <b>{{order_number}}</b> did not go through, so nothing was charged. You can place the order again any time.</p>{{button:Back to the shop|{{store_url}}}}', 'Payment for order {{order_number}} failed – nothing was charged. Try again: {{store_url}}') },
  invoice: { group: 'Payments', label: 'Invoice (sent by you)', on: ['email'], ...T('Invoice {{invoice_number}} for order {{order_number}}', '<p>Hi {{first_name}},</p><p>Please find the invoice <b>{{invoice_number}}</b> for your order <b>{{order_number}}</b> attached.</p>{{button:View invoice|{{invoice_url}}}}', 'Your invoice {{invoice_number}} for order {{order_number}}: {{invoice_url}}') },
  order_processing: { group: 'Orders', label: 'Processing', on: ['email'], ...T('We are preparing order {{order_number}}', '<p>Hi {{first_name}},</p><p>Good news – we have started preparing your order <b>{{order_number}}</b>.</p>{{button:View your order|{{order_url}}}}', 'We are preparing your order {{order_number}}. – {{store_name}}') },
  order_packed: { group: 'Orders', label: 'Packed', on: ['email'], ...T('Order {{order_number}} is packed', '<p>Hi {{first_name}},</p><p>Your order <b>{{order_number}}</b> is packed and will be handed to the courier soon.</p>{{button:View your order|{{order_url}}}}', 'Your order {{order_number}} is packed and ships soon. – {{store_name}}') },
  order_shipped: { group: 'Delivery', label: 'Shipped (with tracking)', on: ['email', 'whatsapp', 'sms'], ...T('Your order {{order_number}} is on its way', '<p>Hi {{first_name}},</p><p>Good news – your order <b>{{order_number}}</b> has left our warehouse and is on its way to you.</p>{{if:tracking_number}}<p>Tracking number: <b>{{tracking_number}}</b></p>{{/if}}{{if:eta}}<p>Expected delivery: <b>{{eta}}</b></p>{{/if}}{{button:Track your order|{{tracking_url}}}}', 'Your order {{order_number}} has shipped! Track it: {{tracking_url}} – {{store_name}}') },
  tracking_update: { group: 'Delivery', label: 'Tracking update (delay, missed delivery, pickup)', on: ['email'], ...T('Update on your order {{order_number}}', '<p>Hi {{first_name}},</p><p>{{update}}</p>{{button:Track your order|{{tracking_url}}}}', 'Order {{order_number}}: {{update}} Track: {{tracking_url}}') },
  order_out_for_delivery: { group: 'Delivery', label: 'Out for delivery', on: ['email', 'whatsapp', 'sms'], ...T('Order {{order_number}} is out for delivery', '<p>Hi {{first_name}},</p><p>Your parcel is out for delivery today. Please keep your phone close.</p>{{button:Track your order|{{tracking_url}}}}', 'Your order {{order_number}} is out for delivery today! Track: {{tracking_url}}') },
  order_delivered: { group: 'Delivery', label: 'Delivered', on: ['email', 'whatsapp'], ...T('Order {{order_number}} has been delivered', '<p>Hi {{first_name}},</p><p>Your parcel has been delivered. We hope you enjoy your order!</p><p>Something not right? Just reply to this e-mail – we are happy to help.</p>{{button:Review your order|{{order_url}}}}', 'Your order {{order_number}} was delivered. Enjoy! Questions? Reply here. – {{store_name}}') },
  order_cancelled: { group: 'Orders', label: 'Cancelled', on: ['email', 'whatsapp', 'admin'], ...T('Order {{order_number}} has been cancelled', '<p>Hi {{first_name}},</p><p>Your order <b>{{order_number}}</b> has been cancelled.{{if:paid}} Any payment will be refunded to the original payment method.{{/if}}</p><p>Questions? Just reply to this e-mail.</p>', 'Your order {{order_number}} has been cancelled. Questions? Reply here. – {{store_name}}') },
  order_refunded: { group: 'Payments', label: 'Refund', on: ['email', 'whatsapp'], ...T('Refund for order {{order_number}}', '<p>Hi {{first_name}},</p><p>We have refunded <b>{{refund_amount}}</b> for your order <b>{{order_number}}</b>. Depending on your bank it can take 5–10 days to show on your statement.</p>', 'We refunded {{refund_amount}} for order {{order_number}}. It can take 5–10 days to show. – {{store_name}}') },
  return_requested: { group: 'Returns', label: 'Return request received', on: ['email', 'admin'], admin: 'Return request for {{order_number}} from {{name}}: {{reply}}', ...T('We received your return request for {{order_number}}', '<p>Hi {{first_name}},</p><p>We received your return request for order <b>{{order_number}}</b> and will reply within 1–2 working days.</p>', 'Return request for order {{order_number}} received. We reply within 1–2 days.') },
  return_update: { group: 'Returns', label: 'Return update', on: ['email'], ...T('Update on your return for {{order_number}}', '<p>Hi {{first_name}},</p><p>Your return for order <b>{{order_number}}</b>: <b>{{status}}</b>.</p>{{if:reply}}<p>{{reply}}</p>{{/if}}', 'Return for order {{order_number}}: {{status}}. {{reply}}') },
  contact_message: { group: 'Support', label: 'Contact form (auto-reply + admin)', on: ['email', 'admin'], adminTitle: 'New contact message from {{name}}', admin: 'From {{name}} <{{email}}> {{phone}}: {{subject}} – {{message}}', ...T('We received your message', '<p>Hi {{first_name}},</p><p>Thank you for contacting us. We have received your message and will get back to you soon.</p>', 'Thanks for your message – we will reply soon. – {{store_name}}') },
  support_handoff: { group: 'Support', label: 'Chat: customer asked for a person', on: ['admin'], admin: '{{name}} is waiting in the chat: {{message}}', ...T('Chat: a customer needs help', '<p>A customer asked to talk to a person in the chat.</p>', 'A customer is waiting in the chat.') },
};
// what a customer-facing order status change sends
export const STATUS_EVENT = { processing: 'order_processing', packed: 'order_packed', shipped: 'order_shipped', out_for_delivery: 'order_out_for_delivery', delivered: 'order_delivered', cancelled: 'order_cancelled', refunded: 'order_refunded', failed: 'payment_failed' };
export const VARIABLES = ['name', 'first_name', 'order_number', 'total', 'status', 'payment_status', 'products', 'items', 'tracking_number', 'tracking_url', 'eta', 'order_url', 'invoice_number', 'invoice_url', 'refund_amount', 'store_name', 'store_url', 'account_url', 'support_email', 'support_phone', 'otp', 'reset_url', 'update', 'reply', 'subject', 'message'];

// ---------- templates ----------
let TPL = null;
async function loadTpl() {
  if (TPL) return TPL;
  const rows = await db.all('SELECT * FROM notify_templates');
  TPL = {};
  for (const r of rows) TPL[`${r.event}:${r.channel}`] = r;
  return TPL;
}
export const resetCache = () => { TPL = null; };
/** template for one event + channel: the saved one or the default */
export async function templateOf(event, channel) {
  const ev = EVENTS[event];
  if (!ev) return null;
  const saved = (await loadTpl())[`${event}:${channel}`];
  const def = { event, channel, active: ev.on.includes(channel) ? 1 : 0, subject: channel === 'admin' ? (ev.adminTitle || `${ev.label}{{if:order_number}} – {{order_number}}{{/if}}`) : ev.subject, body: channel === 'email' ? ev.email : channel === 'admin' ? (ev.admin || `${ev.label}: {{order_number}} – {{name}} – {{total}}`) : ev.short, wa_template: '', wa_lang: 'en' };
  return saved ? { ...def, ...Object.fromEntries(Object.entries(saved).filter(([, v]) => v !== null && v !== '')), active: Number(saved.active) } : def;
}
export async function allTemplates() {
  const out = [];
  for (const event of Object.keys(EVENTS)) for (const channel of Object.keys(CHANNELS)) out.push({ ...(await templateOf(event, channel)), defaults: { subject: EVENTS[event].subject, body: channel === 'email' ? EVENTS[event].email : EVENTS[event].short } });
  return out;
}
export async function saveTemplate(t) {
  if (!EVENTS[t.event] || !CHANNELS[t.channel]) throw Object.assign(new Error('Unknown event or channel'), { status: 400 });
  await db.upsert('notify_templates', { event: t.event, channel: t.channel, active: t.active ? 1 : 0, subject: String(t.subject || '').slice(0, 255), body: String(t.body || '').slice(0, 20000), wa_template: String(t.wa_template || '').trim().slice(0, 120), wa_lang: String(t.wa_lang || 'en').trim().slice(0, 12) }, ['event', 'channel']);
  resetCache();
}
export async function resetTemplate(event, channel) { await db.run('DELETE FROM notify_templates WHERE event = ? AND channel = ?', [event, channel]); resetCache(); }

// ---------- variables ----------
const fmtMoney = (v, cur, sym, dec = 2) => `${sym || cur + ' '}${Number(v || 0).toFixed(dec)}`;
export async function orderVars(o, extra = {}) {
  const s = settings();
  const base = s.public_url || config.publicUrl || '';
  const a = parseJSON(o.shipping_address, {});
  const c = await db.get('SELECT symbol, decimals FROM currencies WHERE code = ?', [o.currency]);
  const items = await db.all('SELECT title, variant_title, qty, total, sku FROM order_items WHERE order_id = ?', [o.id]);
  const money = (v) => fmtMoney(v, o.currency, c?.symbol, c?.decimals ?? 2);
  const ship = await db.get('SELECT number FROM shipments WHERE order_id = ? ORDER BY id DESC', [o.id]).catch(() => null);
  return {
    name: [a.first_name, a.last_name].filter(Boolean).join(' ') || o.email, first_name: a.first_name || 'there',
    order_number: o.number, total: money(o.total), status: ORDER_STATUSES[o.status] || o.status, payment_status: PAYMENT_STATUSES[o.payment_status] || o.payment_status || '',
    products: items.map((i) => `${i.title}${i.variant_title ? ` (${i.variant_title})` : ''} × ${i.qty}`).join(', ').slice(0, 900),
    items_rows: items.map((i) => ({ t: `${i.title}${i.variant_title ? ` – ${i.variant_title}` : ''}`, q: i.qty, p: money(i.total) })),
    totals_rows: [['Subtotal', money(o.subtotal)], ...(Number(o.discount) ? [['Discount', `−${money(o.discount)}`]] : []), ['Shipping', Number(o.shipping) ? money(o.shipping) : 'Free'], ...(Number(o.tax) && !Number(o.tax_included) ? [['Tax', money(o.tax)]] : []), ['Total', money(o.total)]],
    tracking_number: setting('tracking_show_number', '1') === '1' ? (ship?.number || o.tracking || '') : '', tracking_url: `${base}/orders/${o.token}#tracking`,
    order_url: `${base}/orders/${o.token}`, invoice_number: o.invoice_number || '', invoice_url: `${base}/invoice/${o.token}`, paid: o.payment_status === 'paid' || o.payment_status === 'partially_refunded' ? '1' : '',
    phone: o.phone || a.phone || '', country: o.country, email: o.email, ...vars(), ...extra, money,
  };
}
export function vars(extra = {}) {
  const s = settings();
  const base = s.public_url || config.publicUrl || '';
  return { store_name: s.store_name, store_url: base || '/', account_url: `${base}/account`, support_email: s.store_email || s.smtp_from || '', support_phone: s.store_phone || '', ...extra };
}

// {{var}}, {{if:var}}…{{/if}}, {{button:Label|url}}, {{items}}
export function render(text, v, { html = false } = {}) {
  let t = String(text || '');
  t = t.replace(/\{\{if:(\w+)\}\}([\s\S]*?)\{\{\/if\}\}/g, (_, k, inner) => (v[k] ? inner : ''));
  t = t.replace(/\{\{button:([^|]+?)\|(\{\{\w+\}\}|[^}]+)\}\}/g, (_, label, url) => {
    const u = url.replace(/\{\{(\w+)\}\}/g, (__, k) => v[k] ?? '');
    return html ? `<p style="margin:22px 0"><a href="${esc(u)}" style="display:inline-block;background:${settings().color_orange || '#F36A0A'};color:#fff;text-decoration:none;font-weight:700;padding:12px 24px;border-radius:10px">${esc(label)}</a></p>` : `${label}: ${u}`;
  });
  if (html) t = t.replace(/\{\{items\}\}/g, () => itemsTable(v));
  else t = t.replace(/\{\{items\}\}/g, v.products || '');
  return t.replace(/\{\{(\w+)\}\}/g, (_, k) => (v[k] == null ? '' : html ? esc(String(v[k])) : String(v[k])));
}
function itemsTable(v) {
  if (!v.items_rows) return '';
  const td = 'padding:8px 0;border-bottom:1px solid #EEF0F4';
  return `<table style="width:100%;border-collapse:collapse;margin:14px 0;font-size:14px">${v.items_rows.map((i) => `<tr><td style="${td}">${esc(i.t)} <span style="color:#64748B">× ${i.q}</span></td><td style="${td};text-align:right;white-space:nowrap">${esc(i.p)}</td></tr>`).join('')}${(v.totals_rows || []).map(([k, x], n, a) => `<tr><td style="padding:6px 0;${n === a.length - 1 ? 'font-weight:800' : 'color:#64748B'}">${k}</td><td style="padding:6px 0;text-align:right;${n === a.length - 1 ? 'font-weight:800' : ''}">${esc(x)}</td></tr>`).join('')}</table>`;
}
/** full branded e-mail */
export function emailLayout(inner, v = vars()) {
  const s = settings();
  const base = s.public_url || config.publicUrl || '';
  const logo = s.logo ? (/^https?:/.test(s.logo) ? s.logo : `${base}${s.logo}`) : '';
  return `<!doctype html><html><body style="margin:0;background:#F4F5F8;padding:24px 12px"><div style="font-family:Manrope,Arial,sans-serif;max-width:560px;margin:auto;background:#fff;border-radius:14px;overflow:hidden;color:#172033">
<div style="background:${s.color_navy || '#071B41'};padding:18px 24px">${logo ? `<img src="${esc(logo)}" alt="${esc(s.store_name)}" style="max-height:44px;max-width:220px">` : `<b style="color:#fff;font-size:20px">${esc(s.store_name)}</b>`}</div>
<div style="padding:26px 24px;font-size:15px;line-height:1.6">${inner}</div>
<div style="padding:16px 24px;background:#FAFAFB;color:#64748B;font-size:12px;line-height:1.6">${esc(s.store_name)}${s.store_address ? ` · ${esc(s.store_address)}` : ''}<br>${v.support_email ? `Questions? Reply to this e-mail or write to ${esc(v.support_email)}` : ''}${s.whatsapp ? ` · WhatsApp +${esc(s.whatsapp)}` : ''}</div></div></body></html>`;
}

// ---------- phone numbers ----------
export function e164(phone, country) {
  let p = String(phone || '').replace(/[^\d+]/g, '');
  if (!p) return '';
  if (p.startsWith('+')) return p;
  if (p.startsWith('00')) return `+${p.slice(2)}`;
  const dial = Object.fromEntries(String(setting('login_countries', '')).split(',').map((x) => x.split(':')).filter((x) => x[1]));
  const code = dial[String(country || '').toUpperCase()] || '';
  if (!code) return p.length > 10 ? `+${p}` : '';
  const cc = code.replace('+', '');
  if (p.startsWith(cc) && p.length > 10) return `+${p}`;
  return `${code}${p.replace(/^0+/, '')}`;
}

// ---------- providers ----------
async function sendSMS(to, text) {
  const s = settings();
  const provider = s.sms_provider || (s.twilio_sid ? 'twilio' : s.vonage_key ? 'vonage' : s.sms_http_url ? 'http' : '');
  if (!provider) throw new Error('No SMS provider set up (Admin → Notifications → Providers).');
  if (provider === 'twilio') {
    if (!s.twilio_sid || !s.twilio_token || !s.twilio_from) throw new Error('Twilio needs TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN and TWILIO_FROM.');
    const body = new URLSearchParams({ To: to, Body: text, ...(s.twilio_from.startsWith('MG') ? { MessagingServiceSid: s.twilio_from } : { From: s.twilio_from }) });
    const r = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(s.twilio_sid)}/Messages.json`, { method: 'POST', headers: { Authorization: `Basic ${Buffer.from(`${s.twilio_sid}:${s.twilio_token}`).toString('base64')}`, 'Content-Type': 'application/x-www-form-urlencoded' }, body, signal: AbortSignal.timeout(15000) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(`Twilio: ${j.message || r.status}`);
    return j.sid;
  }
  if (provider === 'vonage') {
    const r = await fetch('https://rest.nexmo.com/sms/json', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ api_key: s.vonage_key, api_secret: s.vonage_secret, from: s.vonage_from || s.store_name.slice(0, 11), to: to.replace('+', ''), text }), signal: AbortSignal.timeout(15000) });
    const j = await r.json().catch(() => ({}));
    const m = j.messages?.[0];
    if (!m || m.status !== '0') throw new Error(`Vonage: ${m?.['error-text'] || r.status}`);
    return m['message-id'];
  }
  // any other provider: POST {to, message} as JSON to your own URL (or a small adapter)
  const r = await fetch(s.sms_http_url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(s.sms_http_token ? { Authorization: `Bearer ${s.sms_http_token}` } : {}) }, body: JSON.stringify({ to, message: text }), signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error(`SMS API: HTTP ${r.status}`);
  return '';
}

/** WhatsApp Cloud API. With an approved template name → template message (works any time);
 *  without → plain text (only works within 24 h after the customer wrote to you). */
export async function sendWhatsApp(to, { text, template, lang = 'en', params = [], document } = {}) {
  const s = settings();
  if (!s.wa_token || !s.wa_phone_id) throw new Error('WhatsApp needs WHATSAPP_TOKEN and WHATSAPP_PHONE_ID.');
  const msg = { messaging_product: 'whatsapp', recipient_type: 'individual', to: to.replace('+', '') };
  if (template) {
    const components = [];
    if (document) components.push({ type: 'header', parameters: [{ type: 'document', document: { link: document.link, filename: document.filename } }] });
    if (params.length) components.push({ type: 'body', parameters: params.map((p) => ({ type: 'text', text: String(p || '-').slice(0, 1000) })) });
    msg.type = 'template'; msg.template = { name: template, language: { code: lang || 'en' }, ...(components.length ? { components } : {}) };
  } else if (document) {
    msg.type = 'document'; msg.document = { link: document.link, filename: document.filename, caption: text?.slice(0, 1000) };
  } else {
    msg.type = 'text'; msg.text = { body: String(text || '').slice(0, 4096), preview_url: true };
  }
  const r = await fetch(`https://graph.facebook.com/v21.0/${encodeURIComponent(s.wa_phone_id)}/messages`, { method: 'POST', headers: { Authorization: `Bearer ${s.wa_token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(msg), signal: AbortSignal.timeout(15000) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`WhatsApp: ${j.error?.error_data?.details || j.error?.message || r.status}`);
  return j.messages?.[0]?.id || '';
}
// the {{vars}} of a template body, in order → WhatsApp {{1}}, {{2}}, …
export const waParams = (body, v) => [...String(body || '').matchAll(/\{\{(\w+)\}\}/g)].map((m) => v[m[1]] ?? '');

async function log(event, channel, recipient, orderId, status, error = '', providerId = '') {
  await db.insert('notify_log', { event, channel, recipient: String(recipient || '').slice(0, 191), order_id: orderId || null, status, error: String(error || '').slice(0, 500), provider_id: String(providerId || '').slice(0, 191), created_at: now() }).catch(() => {});
}

/**
 * Send one event on all its active channels.
 * ctx: { order, to: {email, phone, name}, vars, only: ['email'], attachments, force }
 */
export async function notify(event, ctx = {}) {
  const ev = EVENTS[event];
  if (!ev) return [];
  const o = ctx.order || null;
  const v = o ? await orderVars(o, ctx.vars) : { ...vars(), ...(ctx.vars || {}) };
  const email = ctx.to?.email || o?.email || '';
  const phone = e164(ctx.to?.phone || v.phone || '', ctx.to?.country || o?.country);
  if (ctx.to?.name && !o) { v.name = ctx.to.name; v.first_name = String(ctx.to.name).split(' ')[0]; }
  const results = [];
  for (const channel of Object.keys(CHANNELS)) {
    if (ctx.only && !ctx.only.includes(channel)) continue;
    const t = await templateOf(event, channel);
    if (!t || (!t.active && !ctx.force)) continue;
    // the customer can switch WhatsApp / SMS updates off in My Account
    if ((channel === 'sms' || channel === 'whatsapp') && o?.customer_id && !ctx.force) {
      const pref = await db.get('SELECT notify_whatsapp, notify_sms FROM customers WHERE id = ?', [o.customer_id]).catch(() => null);
      if (pref && Number(pref[channel === 'sms' ? 'notify_sms' : 'notify_whatsapp']) === 0) continue;
    }
    const res = { channel, ok: false };
    try {
      if (channel === 'email') {
        if (!email || /@phone\.local$/.test(email)) throw new Error('no e-mail address');
        const ok = await sendMail(email, render(t.subject, v), emailLayout(render(t.body, v, { html: true }), v), { attachments: ctx.attachments || [] });
        if (!ok) throw new Error('SMTP is not set up');
        res.to = email;
      } else if (channel === 'sms') {
        if (!phone) throw new Error('no phone number');
        res.id = await sendSMS(phone, render(t.body, v)); res.to = phone;
      } else if (channel === 'whatsapp') {
        if (!phone) throw new Error('no phone number');
        const doc = ctx.waDocument;
        res.id = await sendWhatsApp(phone, t.wa_template ? { template: t.wa_template, lang: t.wa_lang, params: waParams(t.body, v), document: doc } : { text: render(t.body, v), document: doc });
        res.to = phone;
      } else if (channel === 'admin') {
        const title = render(t.subject || ev.label, v);
        await db.insert('admin_notices', { event, title: title.slice(0, 255), body: render(t.body, v).slice(0, 2000), link: o ? `/admin/orders/${o.id}` : (ctx.link || ''), created_at: now() });
        const to = setting('notify_email');
        if (to) await sendMail(to, `[${setting('store_name')}] ${title}`, emailLayout(`<p><b>${esc(title)}</b></p><p>${esc(render(t.body, v))}</p>${o ? `<p><a href="${esc((settings().public_url || config.publicUrl || '') + '/admin/orders/' + o.id)}">Open in admin</a></p>` : ''}`, v)).catch(() => {});
        res.to = 'admin';
      }
      res.ok = true;
      await log(event, channel, res.to, o?.id, 'sent', '', res.id);
    } catch (e) {
      res.error = e.message;
      await log(event, channel, res.to || (channel === 'email' ? email : phone), o?.id, 'failed', e.message);
    }
    results.push(res);
  }
  return results;
}
/** fire and forget (never blocks or breaks the request) */
export const notifyLater = (event, ctx) => { notify(event, ctx).catch((e) => console.error('notify', event, e.message)); };

/** preview of one template with sample or real order data (admin) */
export async function preview({ event, channel, subject, body, orderId }) {
  let o = orderId ? await db.get('SELECT * FROM orders WHERE id = ?', [orderId]) : await db.get('SELECT * FROM orders ORDER BY id DESC LIMIT 1');
  const v = o ? await orderVars(o) : sampleVars();
  Object.assign(v, { otp: '482913', reset_url: `${v.store_url}/account/reset?token=example`, update: 'Your parcel is delayed by a day.', reply: 'Please send it back with the label we e-mailed you.', refund_amount: v.total });
  if (channel === 'email') return { subject: render(subject, v), html: emailLayout(render(body, v, { html: true }), v) };
  return { subject: render(subject, v), text: render(body, v), params: waParams(body, v) };
}
function sampleVars() {
  return { ...vars(), name: 'Priya Sharma', first_name: 'Priya', order_number: 'YD1A2B3C', total: '$48.90', status: 'Shipped', payment_status: 'Paid', products: 'Haldiram Bhujia 400g × 2, MDH Garam Masala × 1', items_rows: [{ t: 'Haldiram Bhujia – 400g', q: 2, p: '$13.98' }, { t: 'MDH Garam Masala – 100g', q: 1, p: '$4.99' }], totals_rows: [['Subtotal', '$18.97'], ['Shipping', '$29.93'], ['Total', '$48.90']], tracking_number: 'LX123456789IN', tracking_url: `${vars().store_url}/track`, order_url: `${vars().store_url}/account`, invoice_number: 'INV-2026-00042', invoice_url: '#', eta: 'Dec 18' };
}
