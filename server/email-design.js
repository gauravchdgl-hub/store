// Desi Store e-mail design – the same look as the store's own e-mail templates (v15):
// cream background, header picture, white card, round icon, big heading + orange ribbon, peach info bar,
// order summary with pictures, address / payment boxes, totals, orange button, trust icons, "Need help?" footer.
// Every e-mail (orders, OTP, welcome, support, admin) is built here, so the preview in the admin IS the e-mail.
import { settings } from './store.js';
import { esc } from './util.js';
import { config } from './config.js';

export const base = () => (settings().public_url || config.publicUrl || globalThis.__ydHost || '').replace(/\/$/, '');
const abs = (u) => (!u ? '' : /^https?:/.test(u) ? u : `${base()}${u.startsWith('/') ? '' : '/'}${u}`);
const icon = (n) => abs(`/t/email/${n}`);
export const ICONS = ['yd-ic-cart.png', 'yd-ic-card.png', 'yd-ic-cardx.png', 'yd-ic-box.png', 'yd-ic-package.png', 'yd-ic-truck.png', 'yd-ic-scooter.png', 'yd-ic-check.png', 'yd-ic-cancel.png', 'yd-ic-refund.png', 'yd-ic-user.png', 'yd-ic-shield.png', 'yd-ic-mail.png', 'yd-ic-help.png', 'yd-ic-headset.png', 'yd-ic-clock.png', 'yd-ic-calendar.png', 'yd-ic-gift.png', 'yd-ic-heart.png', 'yd-ic-bag.png', 'yd-ic-pin.png', 'yd-ic-edit.png', 'yd-ic-verified.png', 'yd-ic-leaf.png', 'yd-ic-plane.png'];

const CSS = `body{margin:0;padding:0;background:#fbf3ea;-webkit-text-size-adjust:100%;font-family:'Poppins','Segoe UI',Helvetica,Arial,sans-serif;color:#1c2333}
  table{border-collapse:collapse}img{border:0;display:block;outline:none}
  a{color:#f26b1d}
  .wrap{width:100%;background:#fbf3ea}
  .shell{width:640px;max-width:100%}
  .card{background:#ffffff;border-radius:26px;border:1px solid #f1e3d3}
  .h1{font-family:'Poppins','Segoe UI',Helvetica,Arial,sans-serif;font-size:42px;line-height:1.08;font-weight:700;color:#13203f;margin:0}
  .rib{display:inline-block;margin-top:14px!important;background:#f26b1d;color:#ffffff;font-size:24px;font-weight:700;line-height:1.2;padding:10px 30px;border-radius:8px;margin-top:10px}
  .p{font-size:15px;line-height:1.6;color:#1c2333;margin:0}
  .muted{color:#5b6270;font-size:13px}
  .box{border:1px solid #efe2d4;border-radius:16px}
  .info td{vertical-align:middle}
  .btn{display:inline-block;background:#f26b1d;color:#ffffff!important;text-decoration:none;font-weight:700;font-size:15px;padding:11px 28px;border-radius:10px}
  .pill{display:inline-block;padding:3px 12px;border-radius:999px;font-weight:700;font-size:13px}
  @media (max-width:660px){
    .shell{width:100%!important;max-width:100%!important}
    .shell img{max-width:100%!important}
    .pad{padding-left:16px!important;padding-right:16px!important}
    .h1{font-size:32px!important}
    .rib{font-size:18px!important;padding:8px 18px!important}
    .stack{display:block!important;width:100%!important;box-sizing:border-box}
    .stack-gap{height:12px!important}
    .info td.cell{display:block!important;width:100%!important;border:0!important;border-bottom:1px solid #f0dfcc!important;padding:10px 6px!important}
    .info td.cell:last-child{border-bottom:0!important}
    .trust>tbody>tr>td,.trust>tr>td{display:block!important;width:100%!important;box-sizing:border-box;padding:10px 0!important;border:0!important}
    .foot>tbody>tr>td,.foot>tr>td{display:block!important;width:100%!important;text-align:center!important;border:0!important;padding:8px 0!important}
    .btn{padding:11px 22px!important;font-size:15px!important}
    .help-list{margin-left:auto!important;margin-right:auto!important}
  }`;

const PILL = { paid: ['#e3f6e8', '#1a7f37', 'Paid'], refunded: ['#e8eefc', '#2a4cb3', 'Refunded'], partially_refunded: ['#e8eefc', '#2a4cb3', 'Partially refunded'], failed: ['#fdecea', '#c0392b', 'Failed'], cod: ['#fff1e3', '#c2510f', 'Cash on delivery'] };
export const pill = (st) => { const [bg, fg, l] = PILL[st] || ['#fff1e3', '#c2510f', String(st || 'Pending').replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase())]; return `<span class="pill" style="background:${bg};color:${fg}">${esc(l)}</span>`; };

// ---------- blocks ----------
const row = (inner, pad = '0 30px 18px') => `<tr><td class="pad" style="padding:${pad}">${inner}</td></tr>`;
export function infoBar(cells) {
  const w = Math.floor(100 / cells.length);
  return row(`<table role="presentation" class="info" width="100%" cellpadding="0" cellspacing="0" style="background:#fbf1e6;border-radius:16px"><tr>${cells.map(([ic, label, value], i) => `<td class="cell" width="${w}%" style="padding:14px 10px;${i < cells.length - 1 ? 'border-right:1px solid #ecd6bf;' : ''}">
          <table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="padding-right:12px"><img src="${icon(ic)}" width="40" height="40" alt=""></td>
          <td><div style="font-size:13px;color:#5b6270">${esc(label)}</div><div style="font-size:17px;font-weight:700;color:#13203f">${value}</div></td></tr></table></td>`).join('')}</tr></table>`);
}
export function trackingBox(v) {
  if (!v.tracking_number && !v.eta) return '';
  return row(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fbf1e6;border-radius:16px"><tr>
      <td width="56" style="padding:14px 0 14px 18px"><img src="${icon('yd-ic-truck.png')}" width="40" height="40" alt=""></td>
      <td style="padding:14px 18px;font-size:14px;color:#1c2333;line-height:1.5">${v.tracking_number ? `<span class="muted">Tracking number</span><br><a href="${esc(v.tracking_url)}" style="font-size:17px;font-weight:700;color:#f26b1d;text-decoration:none">${esc(v.tracking_number)}</a>` : ''}${v.eta ? `${v.tracking_number ? '<br>' : ''}<span class="muted">Estimated delivery: ${esc(v.eta)}</span>` : ''}</td></tr></table>`);
}
export function itemsBox(v, title = 'Order Summary') {
  const items = v.items_full || [];
  if (!items.length) return '';
  const n = items.reduce((s, i) => s + Number(i.qty || 0), 0);
  return row(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="box" style="border:1px solid #efe2d4;border-radius:16px"><tr><td style="padding:14px 20px">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="font-size:20px;font-weight:700;color:#13203f;padding-bottom:8px">${esc(title)}</td><td align="right" style="font-size:14px;color:#5b6270;padding-bottom:8px">${n} item${n !== 1 ? 's' : ''}</td></tr></table>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${items.map((i) => `
          <tr>
            <td width="96" valign="top" style="padding:12px 0;border-top:1px solid #f0e4d8">${i.image ? `<img src="${esc(i.image)}" width="72" height="72" alt="" style="width:72px;height:72px;object-fit:cover;border-radius:12px;background:#fbf1e6">` : '<div style="width:72px;height:72px;border-radius:12px;background:#fbf1e6"></div>'}</td>
            <td valign="top" style="padding:12px 10px;border-top:1px solid #f0e4d8;font-size:15px;color:#1c2333"><b style="color:#13203f;font-size:16px">${esc(i.title)}</b>${i.variant ? `<br><span class="muted">${esc(i.variant)}</span>` : ''}<br><span class="muted">Qty: ${i.qty}</span>${i.sku ? `<br><span class="muted">SKU: ${esc(i.sku)}</span>` : ''}</td>
            <td align="right" valign="top" style="padding:12px 0;border-top:1px solid #f0e4d8;font-size:17px;font-weight:700;color:#13203f;white-space:nowrap">${i.total}</td>
          </tr>`).join('')}
        </table>
      </td></tr></table>`);
}
const sideBox = (ic, title, html) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #efe2d4;border-radius:16px"><tr><td style="padding:14px 18px;font-size:14px;line-height:1.5">
            <img src="${icon(ic)}" width="26" height="26" alt="" style="display:inline-block;vertical-align:middle;margin-right:6px"><b style="font-size:17px;color:#13203f;vertical-align:middle">${esc(title)}</b><br>${html}
          </td></tr></table>
          <div class="stack-gap" style="height:10px;line-height:10px">&nbsp;</div>`;
const br = (t) => esc(t || '').replace(/\n/g, '<br>');
export function detailsAndTotals(v) {
  const left = [v.shipping_address ? sideBox('yd-ic-pin.png', 'Shipping Address', br(v.shipping_address)) : '', v.billing_address ? sideBox('yd-ic-user.png', 'Billing Address', br(v.billing_address)) : '',
    v.payment_method ? sideBox('yd-ic-card.png', 'Payment', `${esc(v.payment_method)}${v.paid ? ` — <b>${esc(v.total)}</b>` : ''}${v.transaction_id ? `<br><span class="muted">Transaction ${esc(v.transaction_id)}</span>` : ''}`) : '',
    v.shipping_method ? sideBox('yd-ic-truck.png', 'Shipping Method', esc(v.shipping_method)) : ''].join('');
  const line = (k, val, red) => `<tr><td style="padding:4px 0;font-size:14px;color:#1c2333">${esc(k)}</td><td align="right" style="padding:4px 0;font-size:14px;color:${red ? '#1a7f37' : '#13203f'};font-weight:600;white-space:nowrap">${esc(val)}</td></tr>`;
  const totals = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #efe2d4;border-radius:16px">
          <tr><td style="padding:14px 18px 8px"><b style="font-size:17px;color:#13203f">Order Total</b><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:6px">
            ${line('Subtotal', v.subtotal)}${v.discount_value ? line(`Discount${v.discount_code ? ` (${v.discount_code})` : ''}`, `−${v.discount}`, true) : ''}${line('Shipping', v.shipping)}${v.tax_value ? line(v.tax_included ? 'Tax (included)' : 'Tax', v.tax) : ''}
          </table>${v.discount_value ? `<div style="margin:8px 0 4px;text-align:right;font-size:13px;color:#1a7f37;font-weight:700">You saved ${esc(v.discount)}</div>` : ''}${v.refunded_total ? `<div style="margin:4px 0;text-align:right;font-size:13px;color:#c0392b;font-weight:700">Refunded −${esc(v.refunded_total)}</div>` : ''}</td></tr>
          <tr><td style="background:#fdeee2;border-radius:0 0 16px 16px;padding:14px 18px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            <tr><td style="font-size:17px;font-weight:700;color:#13203f;white-space:nowrap">Total</td><td align="right" style="font-size:19px;font-weight:700;color:#f26b1d;white-space:nowrap">${esc(v.total)} ${esc(v.currency)}</td></tr>
          </table></td></tr></table>`;
  return row(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
        <td class="stack" width="48%" valign="top">${left}</td>
        <td class="stack stack-gap" width="4%" style="font-size:0;line-height:0">&nbsp;</td>
        <td class="stack" width="48%" valign="top">${totals}</td></tr></table>`, '0 30px 20px');
}
export const note = (html, ic = 'yd-ic-help.png') => row(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fbf1e6;border-radius:14px"><tr><td align="center" style="padding:14px 18px;font-size:14.5px;color:#1c2333;line-height:1.5"><img src="${icon(ic)}" width="22" height="22" alt="" style="display:inline-block;vertical-align:middle;margin-right:6px">${html}</td></tr></table>`);
export const codeBox = (code) => row(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fbf1e6;border-radius:16px"><tr><td align="center" style="padding:20px 10px"><div style="font-size:13px;color:#5b6270;margin-bottom:6px">Your one-time code</div><div style="font-size:40px;font-weight:800;letter-spacing:10px;color:#13203f;font-family:'Poppins','Segoe UI',Helvetica,Arial,sans-serif">${esc(code)}</div><div style="font-size:13px;color:#5b6270;margin-top:6px">Valid for 10 minutes · never share it with anyone</div></td></tr></table>`);

const TRUST = [['yd-ic-plane.png', 'International Shipping', null], ['yd-ic-verified.png', '100% Genuine', 'Trusted Indian Brands'], ['yd-ic-headset.png', 'Dedicated Support', 'Quick &amp; Friendly'], ['yd-ic-leaf.png', 'Authentic', 'Indian Groceries'], ['yd-ic-shield.png', 'Quality', 'Assured'], ['yd-ic-package.png', 'Secure', 'Packaging']];
function trust(areas) {
  const cell = ([ic, t, s], i, top) => `<td width="33%" style="padding:${top ? '14px 8px 4px' : '4px 8px'};${i < 2 ? 'border-right:1px solid #ecd9c6;' : ''}"><table role="presentation" cellpadding="0" cellspacing="0" align="center"><tr><td width="48" style="width:48px;height:48px;border-radius:50%;background:#fdeee2" align="center"><img src="${icon(ic)}" width="28" height="28" alt="" style="margin:0 auto"></td><td style="padding-left:10px;font-size:13px;line-height:1.4;color:#5b6270"><b style="color:#13203f;font-size:14px;font-weight:700">${t}</b><br>${s ?? esc(areas.replace(/United States/, 'USA').replace(/, /g, ' & '))}</td></tr></table></td>`;
  return `<tr><td class="pad" style="padding:8px 24px 24px">
      <table role="presentation" class="trust" width="100%" cellpadding="0" cellspacing="0"><tr>${TRUST.slice(0, 3).map((x, i) => cell(x, i, false)).join('')}</tr></table>
      <table role="presentation" class="trust" width="100%" cellpadding="0" cellspacing="0" style="margin-top:14px;border-top:1px solid #f0e4d8"><tr>${TRUST.slice(3).map((x, i) => cell(x, i, true)).join('')}</tr></table>
    </td></tr>`;
}

/** the full e-mail */
export function emailDoc({ title, icon: ic = 'yd-ic-bag.png', heading, ribbon, greeting = '', intro = '', blocks = '', button, secondary = true, v = {} }) {
  const s = settings();
  const url = base() || '/';
  const header = abs(s.email_header || '/t/email/yd-email-header.jpg?v=ds2');
  const logo = abs(s.email_logo || '/t/email/yd-email-logo.png?v=ds2');
  const support = s.email_support || s.store_email || s.smtp_from || 'support@desistoreeurope.store';
  const wa = String(s.whatsapp || '').replace(/\D/g, '');
  const waMsg = `Hi ${s.store_name}! I need help${v.order_number ? ` with my order ${v.order_number}` : ''}.`;
  const areas = s.email_areas || 'United States, Canada';
  const social = [['facebook', s.social_facebook], ['instagram', s.social_instagram], ['youtube', s.social_youtube], ['pinterest', s.social_pinterest]];
  const payImg = s.email_payments_image ? abs(s.email_payments_image) : '';
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="x-apple-disable-message-reformatting"><meta name="format-detection" content="telephone=no,date=no,address=no,email=no">
<title>${esc(title)}</title>
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700;800&display=swap" rel="stylesheet">
<style>
  ${CSS}
</style></head>
<body>
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(title)}</div>
<table role="presentation" class="wrap" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:18px 10px 28px">
<table role="presentation" class="shell" width="640" cellpadding="0" cellspacing="0">
  <tr><td align="center">
    <a href="${esc(url)}" style="text-decoration:none"><img src="${esc(header)}" width="640" alt="${esc(s.store_name)} – A taste of home" style="width:100%;max-width:640px;height:auto;border-radius:22px 22px 0 0"></a>
  </td></tr>
  <tr><td>
  <table role="presentation" class="card" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:0 0 26px 26px;border:1px solid #f1e3d3;border-top:0;">
    <tr><td align="center" class="pad" style="padding:30px 34px 6px">
      <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto 12px"><tr><td align="center" style="width:92px;height:92px;border-radius:50%;background:#fff4ea"><img src="${icon(ic)}" width="54" height="54" alt="" style="margin:0 auto"></td></tr></table>
      <h1 class="h1">${heading || ''}</h1>${ribbon ? `<br><span class="rib">${ribbon}</span>` : ''}
    </td></tr>
    <tr><td align="center" class="pad" style="padding:18px 40px 20px">
      ${greeting ? `<p style="font-size:22px;font-weight:700;color:#13203f;margin:0 0 8px">${greeting}</p>` : ''}
      <div class="p" style="font-size:15px;line-height:1.6;color:#1c2333">${intro}</div>
    </td></tr>
${blocks}
${button?.url ? `<tr><td align="center" class="pad" style="padding:6px 34px 26px"><a class="btn" href="${esc(button.url)}">${esc(button.label || 'Open')} &rarr;</a></td></tr>` : ''}${secondary ? `    <tr><td align="center" style="padding:0 34px 22px;font-size:14px;color:#5b6270">or <a href="${esc(url)}" style="color:#f26b1d;font-weight:700;text-decoration:none">Visit our store</a></td></tr>` : ''}
${trust(areas)}
    <tr><td style="background:#fbf1e6;padding:24px 34px 18px" class="pad">
      <table role="presentation" class="foot" width="100%" cellpadding="0" cellspacing="0"><tr>
        <td width="40%" align="center" style="padding-right:18px;border-right:2px solid #f26b1d;vertical-align:middle">
          <a href="${esc(url)}" style="text-decoration:none"><img src="${esc(logo)}" width="200" alt="${esc(s.store_name)}" style="width:200px;max-width:200px;height:auto;margin:0 auto"></a>
        </td>
        <td style="padding-left:22px;vertical-align:middle">
          <b style="font-size:16px;color:#13203f">Need Help?</b>
          <table role="presentation" class="help-list" cellpadding="0" cellspacing="0" style="margin-top:6px">
            <tr><td width="26" valign="top" style="padding:3px 8px 3px 0"><img src="${icon('yd-ic-pin.png')}" width="18" height="18" alt=""></td><td style="padding:3px 0;font-size:14px;color:#1c2333;text-align:left">${esc(s.email_location || 'Yamuna Nagar, India')}</td></tr>
            <tr><td width="26" valign="top" style="padding:3px 8px 3px 0"><img src="${icon('yd-ic-mail.png')}" width="18" height="18" alt=""></td><td style="padding:3px 0;font-size:14px;color:#1c2333;text-align:left"><a href="mailto:${esc(support)}" style="color:#f26b1d;font-weight:700;text-decoration:none">${esc(support)}</a></td></tr>
            <tr><td width="26" valign="top" style="padding:3px 8px 3px 0"><img src="${icon('yd-ic-globe.png')}" width="18" height="18" alt=""></td><td style="padding:3px 0;font-size:14px;color:#1c2333;text-align:left">Service Areas – ${esc(areas)}</td></tr>
          </table>
          ${wa ? `<a href="https://wa.me/${wa}?text=${encodeURIComponent(waMsg)}" style="display:inline-block;margin-top:10px;background:#25d366;color:#ffffff;text-decoration:none;font-weight:700;font-size:14px;padding:9px 16px;border-radius:999px"><img src="${icon('yd-ic-whatsapp.png')}" width="18" height="18" alt="" style="display:inline-block;vertical-align:middle;margin-right:6px">Fast support on WhatsApp</a>` : ''}
        </td>
      </tr></table>
    </td></tr>
    <tr><td align="center" class="pad" style="background:#fbf1e6;padding:0 24px 18px">
      <div style="border-top:1px solid #ecd9c6;padding-top:14px;font-size:13px;line-height:2"><a href="${esc(url)}/pages/return-policy" style="color:#13203f;text-decoration:none;font-weight:600;white-space:nowrap">Return Policy</a><span style="color:#e3b58f"> &middot; </span><a href="${esc(url)}/policies/privacy-policy" style="color:#13203f;text-decoration:none;font-weight:600;white-space:nowrap">Privacy Policy</a></div>
      ${payImg ? `<div style="margin-top:10px"><span style="display:block;font-size:12px;color:#5b6270;margin-bottom:6px">Secure payments</span><img src="${esc(payImg)}" width="300" alt="Secure payments" style="width:300px;max-width:100%;height:auto;margin:0 auto"></div>` : ''}
    </td></tr>
    <tr><td style="background:#13203f;border-radius:0 0 26px 26px;padding:16px 26px" class="pad">
      <table role="presentation" class="foot" width="100%" cellpadding="0" cellspacing="0"><tr>
        <td width="27%" style="color:#ffffff;font-style:italic;font-weight:700;font-size:14px;white-space:nowrap;border-right:1px solid #3a4766">A Taste of Home</td>
        <td width="38%" align="center" style="border-right:1px solid #3a4766"><table role="presentation" cellpadding="0" cellspacing="0" align="center"><tr>
          <td style="color:#ffffff;font-size:14px;font-weight:700;padding-right:10px;white-space:nowrap">Follow Us</td>
          ${social.map(([k, link]) => `<td style="padding:0 4px"><a href="${esc(link || url)}"><img src="${icon(`yd-ic-${k}.png`)}" width="24" height="24" alt="${k}"></a></td>`).join('\n          ')}
        </tr></table></td>
        <td width="35%" align="right" style="color:#c9cfdc;font-size:12px;padding-left:12px">&copy; ${new Date().getFullYear()} ${esc(s.store_name)}. All Rights Reserved.</td>
      </tr></table>
    </td></tr>
  </table>
  </td></tr>
</table>
</td></tr></table>
</body></html>`;
}
