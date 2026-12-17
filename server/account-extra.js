// More of "My Account": product reviews, payment history, message preferences, sessions.
import { db, now } from './db.js';
import { fail, parseJSON } from './util.js';
import { PAYMENT_STATUSES } from '../src/shared/order-status.js';
import { invalidate } from './store.js';

export const REVIEW_STATUSES = { pending: 'Waiting for approval', approved: 'Published', rejected: 'Not published' };

/** delivered products the customer can still review + their reviews */
export async function reviewData(customerId) {
  const bought = await db.all(`SELECT DISTINCT i.product_id, i.title, i.image, o.number, o.created_at FROM order_items i JOIN orders o ON o.id = i.order_id
    WHERE o.customer_id = ? AND o.status IN ('delivered','shipped','out_for_delivery') AND i.product_id IS NOT NULL ORDER BY o.created_at DESC LIMIT 60`, [customerId]);
  const mine = await db.all('SELECT r.*, p.title, p.handle, p.image FROM reviews r LEFT JOIN products p ON p.id = r.product_id WHERE r.customer_id = ? ORDER BY r.id DESC', [customerId]);
  const done = new Set(mine.map((r) => r.product_id));
  const seen = new Set();
  const todo = bought.filter((b) => !done.has(b.product_id) && !seen.has(b.product_id) && seen.add(b.product_id));
  return { todo: todo.slice(0, 20), mine: mine.map((r) => ({ id: r.id, product_id: r.product_id, title: r.title, handle: r.handle, image: r.image, rating: r.rating, headline: r.title_text, body: r.body, status: r.status, statusLabel: REVIEW_STATUSES[r.status], created_at: r.created_at })) };
}
export async function addReview(user, body) {
  const pid = Number(body.product_id);
  // any signed-in customer may review; buyers get the "Verified Purchase" badge (see syncProductReviews)
  if (!pid || !(await db.get("SELECT id FROM products WHERE id = ? AND status = 'active'", [pid]))) fail(404, 'Product not found.');
  if (await db.val('SELECT COUNT(*) FROM reviews WHERE customer_id = ? AND product_id = ?', [user.id, pid])) fail(400, 'You already reviewed this product.');
  const rating = Math.max(1, Math.min(5, Math.round(Number(body.rating) || 0)));
  const text = String(body.body || '').trim();
  if (text.length < 5) fail(400, 'Please write a few words about the product.');
  await db.insert('reviews', { product_id: pid, customer_id: user.id, name: [user.first_name, String(user.last_name || '').slice(0, 1)].filter(Boolean).join(' ') || 'Customer', rating, title_text: String(body.title || '').slice(0, 150), body: text.slice(0, 3000), status: 'pending', created_at: now() });
  return { ok: true };
}
/** admin approves → the review appears on the product page (same format as the product's review list) and the stars are recounted */
export async function setReviewStatus(id, status) {
  if (!REVIEW_STATUSES[status]) fail(400, 'Unknown status');
  const r = await db.get('SELECT * FROM reviews WHERE id = ?', [id]);
  if (!r) fail(404, 'Review not found');
  await db.update('reviews', { status }, 'id = ?', [id]);
  await syncProductReviews(r.product_id);
  return { ok: true };
}
export async function syncProductReviews(productId) {
  const p = await db.get('SELECT info FROM products WHERE id = ?', [productId]);
  if (!p) return;
  const info = parseJSON(p.info, {});
  const manual = String(info.reviews || '').split('\n').filter((l) => l.trim() && !l.includes('| verified-buyer#'));
  const rows = await db.all("SELECT * FROM reviews WHERE product_id = ? AND status = 'approved' ORDER BY id DESC", [productId]);
  const auto = [];
  for (const r of rows) {
    const bought = r.customer_id ? Number(await db.val("SELECT COUNT(*) FROM order_items i JOIN orders o ON o.id = i.order_id WHERE o.customer_id = ? AND i.product_id = ? AND o.status IN ('delivered','shipped','out_for_delivery')", [r.customer_id, productId])) > 0 : false;
    const d = new Date(String(r.created_at).replace(' ', 'T') + 'Z');
    const when = isNaN(d) ? String(r.created_at).slice(0, 10) : d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    auto.push([r.name, r.rating, when, `${r.title_text ? `${r.title_text} – ` : ''}${r.body}`.replace(/[|\n]/g, ' '), `${bought ? 'yes' : 'no'} | verified-buyer#${r.id}`].join(' | '));
  }
  info.reviews = [...auto, ...manual].join('\n');
  // stars from all lines that have a number in the 2nd column
  const stars = [...auto, ...manual].map((l) => Number(l.split('|')[1])).filter((n) => n >= 1 && n <= 5);
  const avg = stars.length ? Math.round((stars.reduce((a, b) => a + b, 0) / stars.length) * 10) / 10 : null;
  await db.update('products', { info: JSON.stringify(info), rating: avg, rating_count: stars.length }, 'id = ?', [productId]);
  await invalidate();
}

export async function paymentHistory(customerId) {
  return (await db.all(`SELECT p.kind, p.status, p.amount, p.currency, p.provider, p.txn_id, p.created_at, o.number, o.token FROM payments p JOIN orders o ON o.id = p.order_id WHERE o.customer_id = ? ORDER BY p.id DESC LIMIT 50`, [customerId]))
    .map((p) => ({ ...p, amount: Number(p.amount), label: p.kind === 'refund' ? 'Refund' : 'Payment', method: p.provider === 'stripe' ? 'Card' : p.provider === 'cod' ? 'Cash on delivery' : 'Bank transfer', txn: p.txn_id ? `…${String(p.txn_id).slice(-8)}` : '', status: p.status === 'success' ? (p.kind === 'refund' ? PAYMENT_STATUSES.refunded : PAYMENT_STATUSES.paid) : PAYMENT_STATUSES.failed }));
}
export const prefsOf = (c) => ({ marketing: !!Number(c.accepts_marketing), whatsapp: c.notify_whatsapp == null ? true : !!Number(c.notify_whatsapp), sms: c.notify_sms == null ? true : !!Number(c.notify_sms) });
export async function savePrefs(user, body) {
  await db.update('customers', { accepts_marketing: body.marketing ? 1 : 0, notify_whatsapp: body.whatsapp === false ? 0 : 1, notify_sms: body.sms === false ? 0 : 1 }, 'id = ?', [user.id]);
  if (body.marketing && user.email && !/@phone\.local$/.test(user.email)) await db.upsert('subscribers', { email: user.email, source: 'account', created_at: now() }, ['email']);
  if (!body.marketing && user.email) await db.run('DELETE FROM subscribers WHERE email = ?', [user.email]);
  return { ok: true };
}
export async function signOutEverywhere(userId) { await db.run("DELETE FROM sessions WHERE kind = 'customer' AND user_id = ?", [userId]); return { ok: true }; }
