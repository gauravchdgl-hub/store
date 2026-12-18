// Invoices: numbering, HTML (preview / print) and PDF (download, e-mail, WhatsApp).
import { db, now } from './db.js';
import { setting, settings, siteBase } from './store.js';
import { esc, parseJSON } from './util.js';
import fs from 'node:fs';
import path from 'node:path';
import { config, ROOT } from './config.js';
import { PDF, wrap } from './lib/pdf.js';
import { ORDER_STATUSES, PAYMENT_STATUSES } from '../src/shared/order-status.js';

/** gives the order its invoice number once (INV-2026-00001). Safe to call many times. */
export async function assignInvoice(orderId) {
  const o = await db.get('SELECT invoice_number FROM orders WHERE id = ?', [orderId]);
  if (!o || o.invoice_number) return o?.invoice_number || null;
  const year = new Date().getFullYear();
  const prefix = (setting('invoice_prefix', 'INV-{year}-') || '').replace('{year}', year);
  const key = setting('invoice_yearly', '1') === '1' ? `invoice_${year}` : 'invoice';
  const num = await db.tx(async (tx) => {
    const have = await tx.get('SELECT n FROM counters WHERE k = ?', [key]);
    if (!have) await db.insert('counters', { k: key, n: Number(setting('invoice_start', '1')) - 1 }, tx);
    await tx.run('UPDATE counters SET n = n + 1 WHERE k = ?', [key]);
    return Number((await tx.get('SELECT n FROM counters WHERE k = ?', [key])).n);
  });
  const nr = `${prefix}${String(num).padStart(5, '0')}`;
  await db.run('UPDATE orders SET invoice_number = ?, invoice_date = ? WHERE id = ? AND invoice_number IS NULL', [nr, now(), orderId]);
  return (await db.get('SELECT invoice_number FROM orders WHERE id = ?', [orderId])).invoice_number;
}

/** everything an invoice shows */
export async function invoiceData(o) {
  const s = settings();
  const items = await db.all('SELECT title, variant_title, sku, qty, price, tax_rate, total FROM order_items WHERE order_id = ? ORDER BY id', [o.id]);
  const cur = await db.get('SELECT symbol, decimals FROM currencies WHERE code = ?', [o.currency]);
  const pay = await db.all('SELECT kind, status, amount, txn_id, provider, created_at FROM payments WHERE order_id = ? ORDER BY id', [o.id]);
  const a = parseJSON(o.shipping_address, {});
  const b = parseJSON(o.billing_address, null) || a;
  const dec = cur?.decimals ?? 2;
  const money = (v) => `${cur?.symbol || o.currency + ' '}${Number(v || 0).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec })}`;
  const addr = (x) => [[x.first_name, x.last_name].filter(Boolean).join(' '), x.company, x.address1, x.address2, [x.city, x.province && x.province !== x.city ? x.province : '', x.zip].filter(Boolean).join(', '), x.country_name || x.country, x.vat_number ? `VAT: ${x.vat_number}` : "", x.phone].filter(Boolean);
  const txn = pay.filter((p) => p.kind === 'charge' && p.status === 'success').map((p) => p.txn_id).filter(Boolean)[0] || (o.payment_status === 'paid' ? o.payment_ref : '') || '';
  return {
    store: { name: s.store_name, address: s.store_address, email: s.store_email || s.smtp_from || '', phone: s.store_phone, tax: s.tax_number, logo: s.logo, navy: s.color_navy || '#071B41', orange: s.color_orange || '#F36A0A', footer: s.invoice_footer || 'Thank you for shopping with us!' },
    isInvoice: !!o.invoice_number, number: o.invoice_number || '', date: (o.invoice_date || o.paid_at || o.created_at || '').slice(0, 10),
    order: o.number, orderDate: String(o.created_at || '').slice(0, 10), currency: o.currency, status: ORDER_STATUSES[o.status] || o.status,
    paymentStatus: PAYMENT_STATUSES[o.payment_status] || o.payment_status, paid: ['paid', 'partially_refunded', 'refunded'].includes(o.payment_status),
    method: o.payment_method === 'stripe' ? 'Card (Stripe)' : o.payment_method === 'cod' ? 'Cash on delivery' : 'Bank transfer', txn,
    customer: { name: [a.first_name, a.last_name].filter(Boolean).join(' '), email: /@phone\.local$/.test(o.email) ? '' : o.email, phone: o.phone || a.phone || '' },
    billTo: addr(b), shipTo: addr(a),
    items: items.map((i) => ({ title: i.title, variant: i.variant_title || '', sku: i.sku || '', qty: i.qty, price: money(i.price), total: money(i.total), rate: Number(i.tax_rate) })),
    subtotal: money(o.subtotal), discount: Number(o.discount) ? `−${money(o.discount)}` : '', code: o.discount_code || '', shipping: Number(o.shipping) ? money(o.shipping) : 'Free',
    tax: money(o.tax), taxIncluded: !!Number(o.tax_included), hasTax: Number(o.tax) > 0, total: money(o.total),
    refunded: pay.filter((p) => p.kind === 'refund' && p.status === 'success').reduce((x, p) => x + Number(p.amount), 0) ? money(pay.filter((p) => p.kind === 'refund' && p.status === 'success').reduce((x, p) => x + Number(p.amount), 0)) : '',
  };
}
const title = (d) => (d.isInvoice ? `Invoice ${d.number}` : `Order ${d.order}`);

export async function invoiceHtml(o, { pdfUrl = '', autoPrint = false } = {}) {
  const d = await invoiceData(o);
  const base = siteBase();
  const logo = d.store.logo ? (/^https?:/.test(d.store.logo) ? d.store.logo : `${base}${d.store.logo}`) : '';
  const rows = d.items.map((i) => `<tr><td><b>${esc(i.title)}</b>${i.variant ? `<div class="m">${esc(i.variant)}</div>` : ''}</td><td class="m">${esc(i.sku)}</td><td class="r">${i.qty}</td><td class="r">${esc(i.price)}</td><td class="r">${esc(i.total)}</td></tr>`).join('');
  const tot = [['Subtotal', d.subtotal], ...(d.discount ? [[`Discount${d.code ? ` (${d.code})` : ''}`, d.discount]] : []), ['Shipping', d.shipping], ...(d.hasTax ? [[d.taxIncluded ? 'Tax (included)' : 'Tax', d.tax]] : [])];
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(title(d))} – ${esc(d.store.name)}</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#EEF0F4;font:14px/1.5 Manrope,Arial,sans-serif;color:#172033}
.bar{display:flex;gap:8px;justify-content:center;padding:14px;flex-wrap:wrap}.bar a,.bar button{font:inherit;font-weight:700;border:0;border-radius:10px;padding:10px 18px;cursor:pointer;text-decoration:none;background:#fff;color:#172033;box-shadow:0 1px 2px rgba(0,0,0,.08)}.bar .p{background:${d.store.navy};color:#fff}
.doc{max-width:820px;margin:0 auto 40px;background:#fff;border-radius:14px;padding:44px;box-shadow:0 4px 24px rgba(7,27,65,.08)}
.top{display:flex;justify-content:space-between;gap:20px;align-items:flex-start;border-bottom:3px solid ${d.store.orange};padding-bottom:22px}
.top img{max-height:60px;max-width:240px}.brand{font-size:22px;font-weight:800;color:${d.store.navy}}
h1{margin:0;font-size:26px;color:${d.store.navy};text-align:right;letter-spacing:.5px}.meta{text-align:right;font-size:13px;color:#4B5565}.meta b{color:#172033}
.badge{display:inline-block;margin-top:6px;padding:3px 10px;border-radius:99px;font-size:12px;font-weight:800;background:${d.paid ? '#DCFCE7' : '#FEF3C7'};color:${d.paid ? '#166534' : '#92400E'}}
.cols{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin:24px 0}.cols h3{margin:0 0 6px;font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#64748B}.cols div{font-size:13px}
table{width:100%;border-collapse:collapse}th{font-size:11px;text-transform:uppercase;letter-spacing:.8px;color:#64748B;text-align:left;padding:10px 8px;background:#F6F7F9}td{padding:10px 8px;border-bottom:1px solid #EEF0F4;vertical-align:top}.r{text-align:right;white-space:nowrap}.m{color:#64748B;font-size:12px}
.sum{margin-left:auto;width:300px;margin-top:14px}.sum div{display:flex;justify-content:space-between;padding:5px 8px}.sum .t{border-top:2px solid ${d.store.navy};margin-top:6px;padding-top:10px;font-size:17px;font-weight:800}
.pay{margin-top:26px;padding:14px 16px;border-radius:10px;background:#F6F7F9;font-size:13px}.foot{margin-top:28px;text-align:center;color:#64748B;font-size:12px}
@media(max-width:640px){.doc{padding:22px}.cols{grid-template-columns:1fr}.top{flex-direction:column}h1,.meta{text-align:left}.sum{width:100%}th:nth-child(2),td:nth-child(2){display:none}}
@media print{body{background:#fff}.bar{display:none}.doc{box-shadow:none;border-radius:0;padding:0;max-width:none}@page{margin:14mm}}
</style></head><body>
<div class="bar"><button class="p" onclick="window.print()">Print</button>${pdfUrl ? `<a href="${esc(pdfUrl)}" download>Download PDF</a>` : ''}</div>
<div class="doc">
<div class="top"><div>${logo ? `<img src="${esc(logo)}" alt="${esc(d.store.name)}">` : `<div class="brand">${esc(d.store.name)}</div>`}<div class="m" style="margin-top:8px">${[d.store.address, d.store.email, d.store.phone, d.store.tax ? `Tax ID: ${d.store.tax}` : ''].filter(Boolean).map(esc).join('<br>')}</div></div>
<div><h1>${d.isInvoice ? 'INVOICE' : 'ORDER SUMMARY'}</h1><div class="meta">${d.isInvoice ? `Invoice no. <b>${esc(d.number)}</b><br>Invoice date <b>${esc(d.date)}</b><br>` : ''}Order no. <b>${esc(d.order)}</b><br>Order date <b>${esc(d.orderDate)}</b><br><span class="badge">${esc(d.paymentStatus)}</span></div></div></div>
<div class="cols"><div><h3>Customer</h3>${[d.customer.name, d.customer.email, d.customer.phone].filter(Boolean).map(esc).join('<br>')}</div><div><h3>Billing address</h3>${d.billTo.map(esc).join('<br>')}</div><div><h3>Shipping address</h3>${d.shipTo.map(esc).join('<br>')}</div></div>
<table><thead><tr><th>Item</th><th>SKU</th><th class="r">Qty</th><th class="r">Price</th><th class="r">Total</th></tr></thead><tbody>${rows}</tbody></table>
<div class="sum">${tot.map(([k, v]) => `<div><span>${esc(k)}</span><span>${esc(v)}</span></div>`).join('')}<div class="t"><span>Total (${esc(d.currency)})</span><span>${esc(d.total)}</span></div>${d.refunded ? `<div style="color:#B91C1C"><span>Refunded</span><span>−${esc(d.refunded)}</span></div>` : ''}</div>
<div class="pay"><b>Payment:</b> ${esc(d.method)} · ${esc(d.paymentStatus)}${d.txn ? ` · Transaction ID: ${esc(d.txn)}` : ''}</div>
<div class="foot">${esc(d.store.footer)}${d.isInvoice ? '' : '<br>This is an order summary. The invoice is issued after payment.'}</div>
</div>${autoPrint ? '<script>window.onload=()=>window.print()</script>' : ''}</body></html>`;
}

// ---------- PDF ----------
let logoCache = { key: '', buf: null };
async function logoBytes(url) {
  if (!url) return null;
  if (logoCache.key === url) return logoCache.buf;
  let buf = null;
  try {
    const m = /^\/files\/([A-Za-z0-9_-]+)\./.exec(url);
    if (m) buf = (await db.get('SELECT data FROM files WHERE id = ?', [m[1]]))?.data || null;
    else if (/^\/t\/[\w.-]+$/.test(url)) {
      // PDFs can't show WebP/SVG – use a PNG/JPG copy with the same name if there is one
      for (const u of [url, url.replace(/\.(webp|svg)$/i, '.png'), url.replace(/\.(webp|svg)$/i, '.jpg')]) { buf = await fs.promises.readFile(path.join(ROOT, 'public', u)).catch(() => null); if (buf && /^(\xff\xd8|\x89PNG)/.test(buf.toString('latin1', 0, 4))) break; buf = null; }
    }
    else if (/^https?:/.test(url)) {
      // Shopify CDN can give us a PNG/JPG version of any image
      const u = /cdn\.shopify\.com/.test(url) ? url.replace(/\.(webp|svg)(\?|$)/i, '.png$2') : url;
      const r = await fetch(u, { signal: AbortSignal.timeout(8000) });
      if (r.ok) buf = Buffer.from(await r.arrayBuffer());
    }
    if (buf && !Buffer.isBuffer(buf)) buf = Buffer.from(buf);
  } catch { buf = null; }
  logoCache = { key: url, buf };
  return buf;
}

export async function invoicePdf(o) {
  const d = await invoiceData(o);
  const pdf = new PDF();
  const L = 42, R = pdf.W - 42, navy = d.store.navy, grey = '#64748B';
  let y = 40;
  const logo = await logoBytes(d.store.logo);
  const drawn = logo ? pdf.image(logo, L, y, 190, 54) : null;
  if (!drawn) pdf.text(d.store.name, L, y + 10, { size: 18, bold: true, color: navy, maxW: 260 });
  let ly = y + (drawn ? drawn.h + 8 : 36);
  for (const t of [d.store.address, d.store.email, d.store.phone, d.store.tax ? `Tax ID: ${d.store.tax}` : ''].filter(Boolean)) for (const w of wrap(t, 9, 250)) { pdf.text(w, L, ly, { size: 9, color: grey }); ly += 12; }
  pdf.text(d.isInvoice ? 'INVOICE' : 'ORDER SUMMARY', R, y, { size: 20, bold: true, color: navy, align: 'right' });
  let my = y + 30;
  const meta = [...(d.isInvoice ? [['Invoice no.', d.number], ['Invoice date', d.date]] : []), ['Order no.', d.order], ['Order date', d.orderDate], ['Payment', d.paymentStatus]];
  for (const [k, v] of meta) { pdf.text(k, R - 120, my, { size: 9, color: grey, align: 'right' }); pdf.text(v, R, my, { size: 9, bold: true, align: 'right' }); my += 13; }
  y = Math.max(ly, my) + 10;
  pdf.rect(L, y, R - L, 2.5, { fill: d.store.orange });
  y += 18;
  const colW = (R - L) / 3;
  const blocks = [['CUSTOMER', [d.customer.name, d.customer.email, d.customer.phone].filter(Boolean)], ['BILLING ADDRESS', d.billTo], ['SHIPPING ADDRESS', d.shipTo]];
  let by = y;
  blocks.forEach(([h, lines], i) => {
    let yy = y; const x = L + i * colW;
    pdf.text(h, x, yy, { size: 8, bold: true, color: grey }); yy += 14;
    for (const t of lines) for (const w of wrap(t, 9.5, colW - 14)) { pdf.text(w, x, yy, { size: 9.5 }); yy += 12.5; }
    by = Math.max(by, yy);
  });
  y = by + 16;
  // items table
  const cols = [{ k: 'Item', x: L + 8, w: 235 }, { k: 'SKU', x: L + 250, w: 85 }, { k: 'Qty', x: L + 380, a: 'right' }, { k: 'Price', x: L + 448, a: 'right' }, { k: 'Total', x: R - 8, a: 'right' }];
  const head = () => { pdf.rect(L, y, R - L, 22, { fill: '#F3F4F7' }); for (const c of cols) pdf.text(c.k.toUpperCase(), c.x, y + 7, { size: 8, bold: true, color: grey, align: c.a || 'left' }); y += 28; };
  head();
  for (const it of d.items) {
    const tl = wrap(it.title, 9.5, 232, true), vl = it.variant ? wrap(it.variant, 8.5, 232) : [];
    const h = tl.length * 12.5 + vl.length * 11 + 8;
    if (y + h > pdf.H - 150) { pdf.page(); y = 42; head(); }
    let yy = y;
    for (const t of tl) { pdf.text(t, cols[0].x, yy, { size: 9.5, bold: true }); yy += 12.5; }
    for (const t of vl) { pdf.text(t, cols[0].x, yy, { size: 8.5, color: grey }); yy += 11; }
    pdf.text(it.sku, cols[1].x, y, { size: 8.5, color: grey, maxW: 120 });
    pdf.text(String(it.qty), cols[2].x, y, { size: 9.5, align: 'right' });
    pdf.text(it.price, cols[3].x, y, { size: 9.5, align: 'right' });
    pdf.text(it.total, cols[4].x, y, { size: 9.5, align: 'right' });
    y += h; pdf.line(L, y - 3, R, y - 3);
    y += 5;
  }
  if (y > pdf.H - 170) { pdf.page(); y = 42; }
  y += 6;
  const tot = [['Subtotal', d.subtotal], ...(d.discount ? [[`Discount${d.code ? ` (${d.code})` : ''}`, d.discount]] : []), ['Shipping', d.shipping], ...(d.hasTax ? [[d.taxIncluded ? 'Tax (included)' : 'Tax', d.tax]] : [])];
  for (const [k, v] of tot) { pdf.text(k, R - 200, y, { size: 9.5, color: grey }); pdf.text(v, R - 8, y, { size: 9.5, align: 'right' }); y += 15; }
  pdf.line(R - 208, y, R, y, { color: navy, lw: 1.4 }); y += 8;
  pdf.text(`Total (${d.currency})`, R - 200, y, { size: 12, bold: true, color: navy }); pdf.text(d.total, R - 8, y, { size: 12, bold: true, color: navy, align: 'right' }); y += 20;
  if (d.refunded) { pdf.text('Refunded', R - 200, y, { size: 9.5, color: '#B91C1C' }); pdf.text(`-${d.refunded}`, R - 8, y, { size: 9.5, color: '#B91C1C', align: 'right' }); y += 16; }
  y += 10;
  pdf.rect(L, y, R - L, 30, { fill: '#F6F7F9' });
  pdf.text(`Payment: ${d.method} · ${d.paymentStatus}${d.txn ? ` · Transaction ID: ${d.txn}` : ''}`, L + 10, y + 10, { size: 9, maxW: R - L - 20 });
  y += 48;
  pdf.text(d.store.footer, pdf.W / 2, y, { size: 9, color: grey, align: 'center', maxW: R - L });
  if (!d.isInvoice) pdf.text('This is an order summary. The invoice is issued after payment.', pdf.W / 2, y + 13, { size: 8, color: grey, align: 'center' });
  return pdf.build();
}
export const invoicePdfFor = (o) => invoicePdf(o);
export const invoiceFileName = (o) => `${o.invoice_number ? `Invoice-${o.invoice_number}` : `Order-${o.number}`}.pdf`;
