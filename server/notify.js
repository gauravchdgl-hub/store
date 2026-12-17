// Notification center: one place that sends every customer / admin message.
//   notify('order_placed', { order })  →  e-mail + WhatsApp + SMS + admin, as set in Admin → Notifications.
// Templates are edited in the admin (with live preview). Secrets come from env vars (see secrets.js).
import { db, now } from './db.js';
import { setting, settings } from './store.js';
import { sendMail } from './orders.js';
import { esc, parseJSON } from './util.js';
import { config } from './config.js';
import { emailDoc, infoBar, trackingBox, itemsBox, detailsAndTotals, codeBox, pill, base as siteBase, ICONS } from './email-design.js';
import { ORDER_STATUSES, PAYMENT_STATUSES } from '../src/shared/order-status.js';

export const CHANNELS = { email: 'E-mail', whatsapp: 'WhatsApp', sms: 'SMS', admin: 'Admin alert' };

// event → label, who gets it, channels on by default, default texts.
// E-mail: subject + message (intro) + the design (icon, heading, ribbon, button, which order blocks) – see email-design.js.
// "short" is the WhatsApp / SMS / admin text.
const E = (subject, email, short, d) => ({ subject, email, short, d });
const D = (icon, heading, ribbon, button, blocks) => ({ icon, heading, ribbon, button_label: button?.[0] || '', button_url: button?.[1] || '', blocks });
const ORDER = ['info3', 'items', 'details'];
export const EVENTS = {
  account_registered: { group: 'Account', label: 'Welcome e-mail', on: ['email'], ...E('🙏 Welcome to {{store_name}} – your account is ready', 'You’ve created your customer account. Next time you shop with us, sign in for faster checkout, live order tracking and your saved addresses.', 'Welcome to {{store_name}}, {{first_name}}! Your account is ready: {{account_url}}', D('yd-ic-user.png', 'Welcome to', '{{store_name}}!', ['Visit Our Store', '{{store_url}}'], [])) },
  otp: { group: 'Account', label: 'E-mail OTP (sign-in code)', on: ['email'], ...E('🔐 {{otp}} is your {{store_name}} sign-in code', 'Use this code to sign in to your account. If you did not ask for it, you can safely ignore this e-mail.', '{{otp}} is your {{store_name}} code. Valid for 10 minutes. Do not share it.', D('yd-ic-shield.png', 'Your Sign-in', 'Code', null, ['code'])) },
  password_reset: { group: 'Account', label: 'Password reset / sign-in link', on: ['email'], ...E('🔐 Your {{store_name}} sign-in link', 'Follow the button below to sign in to your account – no password needed. The link works once, for 1 hour. If you didn’t request this, you can safely ignore this email.', 'Sign in to {{store_name}}: {{reset_url}}', D('yd-ic-user.png', 'Sign In to', 'Your Account', ['Sign In Now', '{{reset_url}}'], [])) },
  order_placed: { group: 'Orders', label: 'Order confirmation', on: ['email', 'whatsapp', 'sms', 'admin'], ...E('🛒 Order {{order_number}} confirmed – thank you for shopping with {{store_name}}!', 'We’re getting your order ready to be shipped. We will notify you when it has been sent.', 'Hi {{first_name}}, thank you! Your order {{order_number}} ({{total}}) is confirmed. Track it here: {{order_url}} – {{store_name}}', D('yd-ic-cart.png', 'Thank You!', 'Your Order is Placed!', ['View Your Order', '{{order_url}}'], ORDER)) },
  admin_new_order: { group: 'Orders', label: 'New order – admin notification', admin_email: true, on: ['email'], ...E('🛍️ New order {{order_number}} – {{total}} {{currency}}', '<b>{{customer_name}}</b> ({{email}}{{if:phone}}, {{phone}}{{/if}}) placed order <b>{{order_number}}</b> on {{order_date}}. Payment: <b>{{payment_status}}</b>.', 'New order {{order_number}} – {{total}} from {{customer_name}}', D('yd-ic-bag.png', 'New Order!', '{{order_number}}', ['Open in Admin', '{{admin_order_url}}'], ORDER)) },
  payment_received: { group: 'Payments', label: 'Payment confirmation', on: ['email', 'admin'], ...E('✅ Payment received for order {{order_number}}', 'We’ve received your payment for order <b>{{order_number}}</b>. Thank you! Your invoice is attached to this e-mail.', 'Payment of {{total}} received for order {{order_number}}. Thank you! – {{store_name}}', D('yd-ic-card.png', 'Payment Received!', '', ['View Your Order', '{{order_url}}'], ORDER)) },
  payment_failed: { group: 'Payments', label: 'Payment failed', on: ['email', 'admin'], ...E('⚠️ We couldn’t process your payment – order {{order_number}}', 'We couldn’t process your payment for order <b>{{order_number}}</b>, so nothing was charged. You can place the order again any time.', 'Payment for order {{order_number}} failed – nothing was charged. Try again: {{store_url}}', D('yd-ic-cardx.png', 'Payment Failed!', '', ['Back to the Store', '{{store_url}}'], ['info2', 'items'])) },
  invoice: { group: 'Payments', label: 'Invoice', on: ['email'], ...E('🧾 Invoice {{invoice_number}} for order {{order_number}}', 'Here is the invoice <b>{{invoice_number}}</b> for order <b>{{order_number}}</b>. The PDF is attached to this e-mail.', 'Your invoice {{invoice_number}} for order {{order_number}}: {{invoice_url}}', D('yd-ic-clock.png', 'Your Invoice', '', ['View Invoice', '{{invoice_url}}'], ORDER)) },
  order_processing: { group: 'Orders', label: 'Order processing', on: ['email'], ...E('⏳ We are preparing order {{order_number}}', 'Good news – we have started preparing your order <b>{{order_number}}</b>. We will let you know as soon as it ships.', 'We are preparing your order {{order_number}}. – {{store_name}}', D('yd-ic-clock.png', 'We’re Preparing', 'Your Order!', ['View Your Order', '{{order_url}}'], ['info2', 'items'])) },
  order_packed: { group: 'Orders', label: 'Order packed', on: ['email'], ...E('📦 Order {{order_number}} is packed', 'Your order <b>{{order_number}}</b> is packed and will be handed to the courier soon.', 'Your order {{order_number}} is packed and ships soon. – {{store_name}}', D('yd-ic-package.png', 'Your Order is', 'Packed!', ['View Your Order', '{{order_url}}'], ['info2', 'items'])) },
  order_shipped: { group: 'Delivery', label: 'Order shipped (with tracking)', on: ['email', 'whatsapp', 'sms'], ...E('🚚 Your order {{order_number}} is on the way!', 'Your order is on the way. Track your shipment to see the delivery status.', 'Your order {{order_number}} has shipped! Track it: {{tracking_url}} – {{store_name}}', D('yd-ic-truck.png', 'Your Order is', 'On the Way!', ['Track Your Shipment', '{{tracking_url}}'], ['info2', 'tracking', 'items'])) },
  tracking_update: { group: 'Delivery', label: 'Tracking update', on: ['email'], ...E('📦 Shipping update for order {{order_number}}', '{{update}}', 'Order {{order_number}}: {{update}} Track: {{tracking_url}}', D('yd-ic-box.png', 'Shipping Updated', '', ['Track Your Shipment', '{{tracking_url}}'], ['info2', 'tracking'])) },
  order_out_for_delivery: { group: 'Delivery', label: 'Out for delivery', on: ['email', 'whatsapp', 'sms'], ...E('🛵 Order {{order_number}} is out for delivery today', 'Your order is out for delivery. Please keep your phone handy.', 'Your order {{order_number}} is out for delivery today! Track: {{tracking_url}}', D('yd-ic-scooter.png', 'Out for Delivery!', '', ['Track Your Shipment', '{{tracking_url}}'], ['info2', 'tracking', 'items'])) },
  order_delivered: { group: 'Delivery', label: 'Delivered', on: ['email', 'whatsapp'], ...E('🎉 Order {{order_number}} has been delivered', 'Your order has been delivered. We hope you enjoy it! Haven’t received your package? <a href="mailto:{{support_email}}" style="color:#f26b1d;font-weight:700">Let us know</a>.', 'Your order {{order_number}} was delivered. Enjoy! Questions? Reply here. – {{store_name}}', D('yd-ic-check.png', 'Order Delivered!', '', ['View Your Order', '{{order_url}}'], ['info2', 'items'])) },
  order_cancelled: { group: 'Orders', label: 'Order cancelled', on: ['email', 'whatsapp', 'admin'], ...E('❌ Order {{order_number}} has been canceled', 'Your order <b>{{order_number}}</b> was canceled.{{if:paid}} Any payment will be refunded to the original payment method.{{/if}} Questions? Just reply to this e-mail.', 'Your order {{order_number}} has been cancelled. Questions? Reply here. – {{store_name}}', D('yd-ic-cancel.png', 'Order Canceled', '', ['View Your Order', '{{order_url}}'], ['info3', 'items'])) },
  order_refunded: { group: 'Payments', label: 'Refund confirmation', on: ['email', 'whatsapp'], ...E('💸 Refund issued for order {{order_number}}', 'You’ve received a refund of <b>{{refund_amount}}</b> for order <b>{{order_number}}</b>. Depending on your bank, it can take up to 10 business days to appear on your statement.', 'We refunded {{refund_amount}} for order {{order_number}}. It can take 5–10 days to show. – {{store_name}}', D('yd-ic-refund.png', 'Refund Issued!', '', ['View Your Order', '{{order_url}}'], ['info3', 'details'])) },
  return_requested: { group: 'Returns', label: 'Return request received', on: ['email', 'admin'], admin: 'Return request for {{order_number}} from {{name}}: {{reply}}', ...E('📩 We received your request – order {{order_number}}', 'We’ve received your return request for order <b>{{order_number}}</b>. Our team will review it and get back to you within 1–2 working days.', 'Return request for order {{order_number}} received. We reply within 1–2 days.', D('yd-ic-check.png', 'Request Received', '', ['View Your Order', '{{order_url}}'], ['info2'])) },
  return_update: { group: 'Returns', label: 'Return update', on: ['email'], ...E('📦 Update on your return for order {{order_number}}', 'Your return for order <b>{{order_number}}</b>: <b>{{status}}</b>.{{if:reply}}<br><br>{{reply}}{{/if}}', 'Return for order {{order_number}}: {{status}}. {{reply}}', D('yd-ic-package.png', 'Return Update', '{{status}}', ['View Your Order', '{{order_url}}'], ['info2'])) },
  support_reply: { group: 'Support', label: 'Customer support e-mail', on: ['email'], ...E('✉️ A message from {{store_name}}', '{{message}}', '{{message}} – {{store_name}}', D('yd-ic-mail.png', 'Message from', '{{store_name}}', ['Visit Our Store', '{{store_url}}'], [])) },
  contact_message: { group: 'Support', label: 'Contact form (auto-reply + admin)', on: ['email', 'admin'], adminTitle: 'New contact message from {{name}}', admin: 'From {{name}} <{{email}}> {{phone}}: {{subject}} – {{message}}', ...E('📩 We received your message', 'Thank you for contacting us. We have received your message and will get back to you soon.', 'Thanks for your message – we will reply soon. – {{store_name}}', D('yd-ic-check.png', 'Message', 'Received!', ['Visit Our Store', '{{store_url}}'], [])) },
  support_handoff: { group: 'Support', label: 'Chat: customer asked for a person', on: ['admin'], admin: '{{name}} is waiting in the chat: {{message}}', ...E('Chat: a customer needs help', '{{name}} asked to talk to a person: {{message}}', 'A customer is waiting in the chat.', D('yd-ic-headset.png', 'A Customer', 'Needs Help', ['Open Inbox', '{{admin_url}}/inbox'], [])) },
};
// what a customer-facing order status change sends
export const STATUS_EVENT = { processing: 'order_processing', packed: 'order_packed', shipped: 'order_shipped', out_for_delivery: 'order_out_for_delivery', delivered: 'order_delivered', cancelled: 'order_cancelled', refunded: 'order_refunded', failed: 'payment_failed' };
export const VARIABLES = ['customer_name', 'first_name', 'last_name', 'email', 'phone', 'order_number', 'order_date', 'order_status', 'payment_status', 'tracking_number', 'tracking_url', 'eta', 'subtotal', 'discount', 'shipping', 'tax', 'total', 'currency', 'shipping_address', 'billing_address', 'shipping_method', 'payment_method', 'products', 'order_url', 'invoice_number', 'invoice_url', 'refund_amount', 'store_name', 'store_url', 'account_url', 'support_email', 'support_phone', 'otp', 'reset_url', 'update', 'reply', 'subject', 'message'];
export const BLOCKS = { info3: 'Order number · date · payment', info2: 'Order number · date', tracking: 'Tracking number box', items: 'Products with pictures', details: 'Addresses, payment, shipping & totals', code: 'One-time code box' };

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
  const def = { event, channel, design: { ...ev.d }, active: ev.on.includes(channel) ? 1 : 0, subject: channel === 'admin' ? (ev.adminTitle || `${ev.label}{{if:order_number}} – {{order_number}}{{/if}}`) : ev.subject, body: channel === 'email' ? ev.email : channel === 'admin' ? (ev.admin || `${ev.label}: {{order_number}} – {{name}} – {{total}}`) : ev.short, wa_template: '', wa_lang: 'en' };
  if (!saved) return def;
  const { opts, ...rest } = saved;
  return { ...def, ...Object.fromEntries(Object.entries(rest).filter(([, v]) => v !== null && v !== '')), design: { ...def.design, ...parseJSON(opts, {}) }, active: Number(saved.active) };
}
export async function allTemplates() {
  const out = [];
  for (const event of Object.keys(EVENTS)) for (const channel of Object.keys(CHANNELS)) out.push({ ...(await templateOf(event, channel)), defaults: { subject: EVENTS[event].subject, body: channel === 'email' ? EVENTS[event].email : EVENTS[event].short, design: EVENTS[event].d } });
  return out;
}
export async function saveTemplate(t) {
  if (!EVENTS[t.event] || !CHANNELS[t.channel]) throw Object.assign(new Error('Unknown event or channel'), { status: 400 });
  await db.upsert('notify_templates', { event: t.event, channel: t.channel, active: t.active ? 1 : 0, subject: String(t.subject || '').slice(0, 255), body: String(t.body || '').slice(0, 20000), wa_template: String(t.wa_template || '').trim().slice(0, 120), wa_lang: String(t.wa_lang || 'en').trim().slice(0, 12), opts: t.design ? JSON.stringify(Object.fromEntries(Object.entries(t.design).filter(([k]) => ['icon', 'heading', 'ribbon', 'button_label', 'button_url', 'blocks'].includes(k)))) : null }, ['event', 'channel']);
  resetCache();
}
export async function resetTemplate(event, channel) { await db.run('DELETE FROM notify_templates WHERE event = ? AND channel = ?', [event, channel]); resetCache(); }

// ---------- variables ----------
const fmtMoney = (v, cur, sym, dec = 2) => `${sym || cur + ' '}${Number(v || 0).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec })}`;
const absUrl = (u) => (!u ? '' : /^https?:/.test(u) ? u : `${siteBase()}${u}`);
const imgUrl = (u) => { const a = absUrl(u); return /cdn\.shopify\.com/.test(a) ? `${a}${a.includes('?') ? '&' : '?'}width=160` : a.includes('/files/') ? `${a}?w=160` : a; };
const fmtDay = (d) => { const t = new Date(String(d || '').replace(' ', 'T') + 'Z'); return isNaN(t) ? String(d || '').slice(0, 10) : t.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); };
export const addrText = (a) => (!a ? '' : [[a.first_name, a.last_name].filter(Boolean).join(' '), a.company, a.address1, a.address2, [a.city, a.province && a.province !== a.city ? a.province : '', a.zip].filter(Boolean).join(', '), a.country_name || a.country, a.phone].filter(Boolean).join('\n'));
function personVars(c) {
  if (!c) return {};
  const email = /@phone\.local$/.test(c.email || '') ? '' : c.email || '';
  const name = [c.first_name, c.last_name].filter(Boolean).join(' ');
  return { customer_name: name || email || c.phone || 'there', name: name || email || 'there', first_name: c.first_name || 'there', last_name: c.last_name || '', email, phone: c.phone || '' };
}
export async function orderVars(o, extra = {}) {
  const a = parseJSON(o.shipping_address, {});
  const b = parseJSON(o.billing_address, null) || a;
  const cust = o.customer_id ? await db.get('SELECT first_name, last_name, email, phone FROM customers WHERE id = ?', [o.customer_id]).catch(() => null) : null;
  const c = await db.get('SELECT symbol, decimals FROM currencies WHERE code = ?', [o.currency]);
  const items = await db.all('SELECT i.title, i.variant_title, i.qty, i.total, i.sku, i.image, p.image AS pimage FROM order_items i LEFT JOIN products p ON p.id = i.product_id WHERE i.order_id = ?', [o.id]);
  const money = (v) => fmtMoney(v, o.currency, c?.symbol, c?.decimals ?? 2);
  const ship = await db.get('SELECT number, eta FROM shipments WHERE order_id = ? ORDER BY id DESC', [o.id]).catch(() => null);
  const pay = await db.get("SELECT txn_id FROM payments WHERE order_id = ? AND kind = 'charge' AND status = 'success' ORDER BY id DESC", [o.id]).catch(() => null);
  const refunded = Number(await db.val("SELECT COALESCE(SUM(amount),0) FROM payments WHERE order_id = ? AND kind = 'refund' AND status = 'success'", [o.id]).catch(() => 0));
  const first = a.first_name || cust?.first_name || '';
  const last = a.last_name || cust?.last_name || '';
  const name = [first, last].filter(Boolean).join(' ');
  const email = /@phone\.local$/.test(o.email) ? (cust?.email && !/@phone\.local$/.test(cust.email) ? cust.email : '') : o.email;
  return {
    ...vars(),
    customer_name: name || email, name: name || email, first_name: first || 'there', last_name: last, email, phone: o.phone || a.phone || cust?.phone || '',
    order_number: o.number, order_date: fmtDay(o.created_at), order_status: ORDER_STATUSES[o.status] || o.status, status: ORDER_STATUSES[o.status] || o.status,
    payment_status: PAYMENT_STATUSES[o.payment_status] || o.payment_status || '', payment_status_key: o.payment_status || 'pending',
    subtotal: money(o.subtotal), discount: money(o.discount), discount_value: Number(o.discount) || 0, discount_code: o.discount_code || '', shipping: Number(o.shipping) ? money(o.shipping) : 'Free',
    tax: money(o.tax), tax_value: Number(o.tax) || 0, tax_included: !!Number(o.tax_included), total: money(o.total), currency: o.currency, refunded_total: refunded ? money(refunded) : '',
    shipping_address: addrText(a), billing_address: addrText(b), shipping_method: o.shipping_method || '', payment_method: o.payment_method === 'stripe' ? 'Card (Stripe)' : o.payment_method === 'cod' ? 'Cash on delivery' : 'Bank transfer', transaction_id: pay?.txn_id || '',
    products: items.map((i) => `${i.title}${i.variant_title ? ` (${i.variant_title})` : ''} × ${i.qty}`).join(', ').slice(0, 900),
    items_full: items.map((i) => ({ title: i.title, variant: i.variant_title || '', qty: i.qty, sku: i.sku || '', total: money(i.total), image: imgUrl(i.image || i.pimage) })),
    items_rows: items.map((i) => ({ t: `${i.title}${i.variant_title ? ` – ${i.variant_title}` : ''}`, q: i.qty, p: money(i.total) })),
    totals_rows: [['Subtotal', money(o.subtotal)], ...(Number(o.discount) ? [['Discount', `−${money(o.discount)}`]] : []), ['Shipping', Number(o.shipping) ? money(o.shipping) : 'Free'], ...(Number(o.tax) && !Number(o.tax_included) ? [['Tax', money(o.tax)]] : []), ['Total', money(o.total)]],
    tracking_number: setting('tracking_show_number', '1') === '1' ? (ship?.number || o.tracking || '') : '', eta: ship?.eta ? fmtDay(ship.eta) : '', tracking_url: `${siteBase()}/orders/${o.token}#tracking`,
    order_url: `${siteBase()}/orders/${o.token}`, invoice_number: o.invoice_number || '', invoice_url: `${siteBase()}/invoice/${o.token}`, admin_order_url: `${siteBase()}/admin/orders/${o.id}`,
    paid: ['paid', 'partially_refunded'].includes(o.payment_status) ? '1' : '', country: o.country, money, ...extra,
  };
}
export function vars(extra = {}) {
  const s = settings();
  const b = siteBase();
  return { store_name: s.store_name, store_url: b || '/', account_url: `${b}/account`, admin_url: `${b}/admin`, support_email: s.email_support || s.store_email || s.smtp_from || '', support_phone: s.store_phone || '', ...extra };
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
  return t.replace(/\{\{(\w+)\}\}/g, (_, k) => (v[k] == null || typeof v[k] === 'object' || typeof v[k] === 'function' ? '' : html ? esc(String(v[k])).replace(/\n/g, '<br>') : String(v[k]).replace(/\n/g, ', ')));
}
function itemsTable(v) {
  if (!v.items_rows) return '';
  const td = 'padding:8px 0;border-bottom:1px solid #EEF0F4';
  return `<table style="width:100%;border-collapse:collapse;margin:14px 0;font-size:14px">${v.items_rows.map((i) => `<tr><td style="${td}">${esc(i.t)} <span style="color:#64748B">× ${i.q}</span></td><td style="${td};text-align:right;white-space:nowrap">${esc(i.p)}</td></tr>`).join('')}${(v.totals_rows || []).map(([k, x], n, a) => `<tr><td style="padding:6px 0;${n === a.length - 1 ? 'font-weight:800' : 'color:#64748B'}">${k}</td><td style="padding:6px 0;text-align:right;${n === a.length - 1 ? 'font-weight:800' : ''}">${esc(x)}</td></tr>`).join('')}</table>`;
}
/** a complete e-mail in the store design (used for sending AND for the admin preview) */
export function renderEmail(event, t, v) {
  const d = t.design || EVENTS[event]?.d || {};
  const blocks = (d.blocks || []).map((b) => {
    if (b === 'info3' && v.order_number) return infoBar([['yd-ic-box.png', 'Order Number', esc(v.order_number)], ['yd-ic-calendar.png', 'Order Date', esc(v.order_date)], ['yd-ic-card.png', 'Payment Status', pill(v.payment_status_key)]]);
    if (b === 'info2' && v.order_number) return infoBar([['yd-ic-box.png', 'Order Number', esc(v.order_number)], ['yd-ic-calendar.png', 'Order Date', esc(v.order_date)]]);
    if (b === 'tracking') return trackingBox(v);
    if (b === 'items') return itemsBox(v, event === 'order_shipped' || event === 'order_out_for_delivery' ? 'Items in this shipment' : 'Order Summary');
    if (b === 'details' && v.order_number) return detailsAndTotals(v);
    if (b === 'code' && v.otp) return codeBox(v.otp);
    return '';
  }).join('');
  const subject = render(t.subject, v);
  const greetName = v.first_name && v.first_name !== 'there' ? v.first_name : '';
  const html = emailDoc({
    title: subject, icon: ICONS.includes(d.icon) ? d.icon : 'yd-ic-bag.png', heading: render(d.heading, v, { html: true }), ribbon: render(d.ribbon, v, { html: true }),
    greeting: event === 'admin_new_order' || event === 'support_handoff' ? 'Hi team,' : `Hi ${esc(greetName || 'there')},`, intro: render(t.body, v, { html: true }), blocks,
    button: d.button_url ? { label: render(d.button_label, v), url: render(d.button_url, v) } : null, secondary: event !== 'admin_new_order', v,
  });
  return { subject, html };
}
/** old name, kept for other code: wraps a piece of HTML in the store design */
export function emailLayout(inner, v = vars()) { return emailDoc({ title: v.subject || v.store_name || '', heading: '', intro: inner, v, secondary: false }); }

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
  if (!r.ok) {
    const code = j.error?.code;
    // 190 = the access token expired or is wrong (temporary tokens from the Meta dashboard last only 24 hours)
    const hint = code === 190 || /authenticat|access token|session has expired/i.test(j.error?.message || '') ? ' – the WhatsApp access token expired or is wrong. Create a permanent System User token (see docs/06-notifications.md).'
      : code === 131030 ? ' – this number is not in your test recipients list (Meta → WhatsApp → API setup).'
      : code === 131047 || code === 470 ? ' – more than 24 hours since the customer wrote; use an approved template for this message.'
      : code === 132001 ? ' – the template name/language does not exist or is not approved yet.' : '';
    throw new Error(`WhatsApp: ${j.error?.error_data?.details || j.error?.message || r.status}${hint}`);
  }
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
  const v = o ? await orderVars(o, ctx.vars) : { ...vars(), ...personVars(ctx.customer), ...(ctx.vars || {}) };
  // e-mails meant for the shop owner go to "Admin alerts go to" (or the store e-mail)
  const email = ev.admin_email ? (ctx.to?.email || setting('notify_email') || setting('store_email') || '') : (ctx.to?.email || o?.email || (ctx.customer && !/@phone\.local$/.test(ctx.customer.email || '') ? ctx.customer.email : '') || '');
  const phone = ev.admin_email ? '' : e164(ctx.to?.phone || v.phone || '', ctx.to?.country || o?.country || ctx.customer?.country);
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
    if (!ctx.force && channel === 'sms' && !(setting('sms_provider') || setting('twilio_sid') || setting('vonage_key') || setting('sms_http_url'))) continue;
    if (!ctx.force && channel === 'whatsapp' && !(setting('wa_token') && setting('wa_phone_id'))) continue;
    const res = { channel, ok: false };
    try {
      if (channel === 'email') {
        if (!email || /@phone\.local$/.test(email)) throw new Error('no e-mail address');
        const m = renderEmail(event, t, v);
        const ok = await sendMail(email, m.subject, m.html, { attachments: ctx.attachments || [], replyTo: ev.admin_email ? (v.email || '') : (v.support_email || '') });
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
        // new orders get their own designed admin e-mail (admin_new_order); other alerts a short one
        if (to && event !== 'order_placed') await sendMail(to, `[${setting('store_name')}] ${title}`, emailDoc({ title, icon: 'yd-ic-headset.png', heading: esc(ev.label), greeting: 'Hi team,', intro: esc(render(t.body, v)), button: { label: 'Open in admin', url: o ? `${siteBase()}/admin/orders/${o.id}` : `${siteBase()}${ctx.link || '/admin'}` }, secondary: false, v })).catch(() => {});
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
  if (event === 'order_placed' && o && !ctx.only) results.push(...await notify('admin_new_order', { order: o, attachments: ctx.attachments }));
  return results;
}
/** fire and forget (never blocks or breaks the request) */
export const notifyLater = (event, ctx) => { notify(event, ctx).catch((e) => console.error('notify', event, e.message)); };

/** preview of one template with a real order (or sample data) – exactly what will be sent */
export async function preview({ event, channel, subject, body, design, orderId }) {
  const o = orderId ? await db.get('SELECT * FROM orders WHERE id = ?', [orderId]) : await db.get('SELECT * FROM orders ORDER BY id DESC LIMIT 1');
  const v = o ? await orderVars(o) : sampleVars();
  Object.assign(v, { otp: '482913', reset_url: `${v.store_url}/account/magic?t=example`, update: 'Your parcel has reached the local delivery hub and will be delivered soon.', reply: 'Please send the item back with the label we e-mailed you.', refund_amount: v.total, message: event === 'support_reply' ? 'Thank you for your message! Your parcel left our warehouse today – you will get the tracking link by e-mail shortly.' : v.message || 'Hello, where is my order?', subject: 'Question about my order' });
  if (!v.tracking_number && /shipped|out_for|tracking/.test(event)) Object.assign(v, { tracking_number: 'LX123456789IN', eta: 'Dec 18, 2026' });
  if (channel === 'email') { const m = renderEmail(event, { subject, body, design: design || EVENTS[event]?.d }, v); return { subject: m.subject, html: m.html, sample: !o }; }
  return { subject: render(subject, v), text: render(body, v), params: waParams(body, v) };
}
function sampleVars() {
  const b = vars();
  return { ...b, customer_name: 'Priya Sharma', name: 'Priya Sharma', first_name: 'Priya', last_name: 'Sharma', email: 'priya@example.com', phone: '+1 416 555 0123', order_number: 'DS1A2B3C', order_date: 'Dec 10, 2026', order_status: 'Confirmed', status: 'Confirmed', payment_status: 'Paid', payment_status_key: 'paid',
    subtotal: '$18.97', discount: '$0.00', discount_value: 0, shipping: '$9.90', tax: '$0.00', tax_value: 0, total: '$28.87', currency: 'USD', shipping_method: 'Standard (8–12 days)', payment_method: 'Card (Stripe)', paid: '1',
    shipping_address: 'Priya Sharma\n12 Main St\nM5V 2T6 Toronto\nCanada', billing_address: 'Priya Sharma\n12 Main St\nM5V 2T6 Toronto\nCanada', products: 'Haldiram Bhujia 400g × 2, MDH Garam Masala × 1',
    items_full: [{ title: 'Haldiram Bhujia Sev', variant: '400g', qty: 2, total: '$13.98', image: `${b.store_url}/t/email/yd-ic-bag.png` }, { title: 'MDH Garam Masala', variant: '100g', qty: 1, total: '$4.99', image: `${b.store_url}/t/email/yd-ic-leaf.png` }],
    items_rows: [{ t: 'Haldiram Bhujia – 400g', q: 2, p: '$13.98' }, { t: 'MDH Garam Masala – 100g', q: 1, p: '$4.99' }], totals_rows: [['Subtotal', '$18.97'], ['Shipping', '$9.90'], ['Total', '$28.87']],
    tracking_number: 'LX123456789IN', tracking_url: `${b.store_url}/account#track`, order_url: `${b.store_url}/account`, invoice_number: 'INV-2026-00042', invoice_url: `${b.store_url}/account`, admin_order_url: `${b.admin_url}/orders`, eta: 'Dec 18, 2026' };
}
