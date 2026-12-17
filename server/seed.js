// First-run data: settings, countries, currencies, theme sections, menus, pages, categories.
import fs from 'node:fs';
import path from 'node:path';
import { db, now } from './db.js';
import { ROOT } from './config.js';

export const DEFAULT_SETTINGS = {
  // customer accounts: sign-in needed before checkout (OTP), days to ask for a return (0 = no self-service returns)
  checkout_login: '1', google_places_key: '', returns_days: '7',
  // shipment tracking (Admin → Settings → Tracking). Secrets stay empty until you add them.
  track17_key: '', tracking_push_secret: '', tracking_webhook_url: '', tracking_poll_hours: '6', tracking_show_number: '1',
  tracking_notify: 'shipped,out_for_delivery,delivered,delivery_failed,exception', logistics: '',
  // customer chat + AI assistant (keys go in env: AI_API_KEY / AI_PROVIDER / AI_MODEL)
  chat_enabled: '1', chat_bot: '1', chat_wa_bot: '1', ai_enabled: '1', ai_provider: '', ai_model: '', ai_key: '',
  chat_greeting: 'Namaste! 👋 Ask me about products, prices, shipping or your order.',
  chat_faq: 'Q: Are your products genuine?\nA: Yes – we only sell 100% genuine products, bought directly from the brands or their authorised distributors in India.\n\nQ: How long does delivery take?\nA: Most orders arrive in 6–12 working days. You get a tracking link by e-mail as soon as your parcel ships.\n\nQ: Do you ship to my country?\nA: We deliver across the UK and Europe. Choose your country at the top of the page to see prices in your currency, with tax and shipping.',
  // e-mail design (same look as the store's e-mail templates). Pictures live in /t/email/
  email_support: 'support@desistore.eu', email_location: 'Yamuna Nagar, India', email_areas: 'United Kingdom, Europe', email_header: '/t/email/yd-email-header.jpg?v=ds2', email_logo: '/t/email/yd-email-logo.png?v=ds2', email_payments_image: '',
  social_facebook: '', social_instagram: '', social_youtube: '', social_pinterest: '',
  invoice_prefix: 'INV-{year}-', invoice_start: '1', invoice_yearly: '1', invoice_footer: 'Thank you for shopping with us!',
  store_name: 'Desi Store', public_url: '', menu_auto: '1', hide_empty_categories: '1', geo_google: '1',
  store_tagline: 'Authentic Indian products, delivered across the UK & Europe',
  store_email: '', store_phone: '', whatsapp: '918595553056', store_address: '', tax_number: '',
  logo: '', logo_white: '', favicon: '',
  base_currency: 'USD', default_country: 'US', order_prefix: 'DS', ship_from: 'India',
  color_navy: '#031B3D', color_orange: '#FF6B00', color_cream: '#F7F9FC', color_text: '#172033', card_btn: 'orange',
  free_ship_bar: '1', cart_note: 'Taxes and shipping calculated at checkout.',
  // payments
  stripe_public: '', stripe_secret: '', stripe_webhook: '', manual_payment: '1',
  manual_payment_text: 'Bank transfer – we email you the bank details after the order.',
  // SEO
  seo_title: 'Desi Store – Indian Grocery Store Online in UK & Europe',
  seo_description: 'Authentic Indian groceries delivered across the UK & Europe – atta, rice, dals, spices, snacks, tea & home essentials from brands you trust.',
  og_image: '', google_verification: '', bing_verification: '', robots_extra: '', head_html: '', body_html: '',
  // marketing
  meta_pixel_id: '', meta_capi_token: '', meta_test_code: '', ga4_id: '', gtm_id: '', google_ads_id: '',
  // login (OTP). Firebase web keys are public by design – they only work on the domains you allow in Firebase.
  auth_email_otp: '1', auth_phone_otp: '1', auth_google: '1', login_countries: 'US:+1,CA:+1,GB:+44,IN:+91,AU:+61,NZ:+64,AE:+971,SG:+65,DE:+49,FR:+33,IT:+39,ES:+34,NL:+31,IE:+353,BE:+32,CH:+41,AT:+43,SE:+46,NO:+47,DK:+45,PT:+351,PL:+48',
  firebase_api_key: '', firebase_auth_domain: '', firebase_project_id: '', firebase_app_id: '',
  shopify_url: 'https://yamunadesistore.myshopify.com',
  // email (SMTP)
  smtp_host: '', smtp_port: '465', smtp_user: '', smtp_pass: '', smtp_from: '', notify_email: '',
};

// code, name, currency, tax %, reduced (food) %, tax included in shown price, label, sort
const COUNTRIES = [
  ['US', 'United States', 'USD', 0, 0, 0, 'Sales tax', 1], ['CA', 'Canada', 'CAD', 0, 0, 0, 'GST/HST', 2],
  ['GB', 'United Kingdom', 'GBP', 20, 0, 1, 'VAT', 3], ['AU', 'Australia', 'AUD', 10, 0, 1, 'GST', 4],
  ['NZ', 'New Zealand', 'NZD', 15, 15, 1, 'GST', 5], ['AE', 'United Arab Emirates', 'AED', 5, 5, 1, 'VAT', 6],
  ['SG', 'Singapore', 'SGD', 9, 9, 1, 'GST', 7], ['MY', 'Malaysia', 'MYR', 0, 0, 0, 'SST', 8],
  ['CH', 'Switzerland', 'CHF', 8.1, 2.6, 1, 'VAT', 9], ['NO', 'Norway', 'NOK', 25, 15, 1, 'VAT', 10],
  ['AT', 'Austria', 'EUR', 20, 10, 1, 'VAT'], ['BE', 'Belgium', 'EUR', 21, 6, 1, 'VAT'], ['BG', 'Bulgaria', 'EUR', 20, 9, 1, 'VAT'],
  ['HR', 'Croatia', 'EUR', 25, 5, 1, 'VAT'], ['CY', 'Cyprus', 'EUR', 19, 5, 1, 'VAT'], ['CZ', 'Czechia', 'CZK', 21, 12, 1, 'VAT'],
  ['DK', 'Denmark', 'DKK', 25, 25, 1, 'VAT'], ['EE', 'Estonia', 'EUR', 24, 9, 1, 'VAT'], ['FI', 'Finland', 'EUR', 25.5, 13.5, 1, 'VAT'],
  ['FR', 'France', 'EUR', 20, 5.5, 1, 'VAT'], ['DE', 'Germany', 'EUR', 19, 7, 1, 'VAT'], ['GR', 'Greece', 'EUR', 24, 13, 1, 'VAT'],
  ['HU', 'Hungary', 'HUF', 27, 18, 1, 'VAT'], ['IE', 'Ireland', 'EUR', 23, 13.5, 1, 'VAT'], ['IT', 'Italy', 'EUR', 22, 10, 1, 'VAT'],
  ['LV', 'Latvia', 'EUR', 21, 12, 1, 'VAT'], ['LT', 'Lithuania', 'EUR', 21, 12, 1, 'VAT'], ['LU', 'Luxembourg', 'EUR', 17, 8, 1, 'VAT'],
  ['MT', 'Malta', 'EUR', 18, 7, 1, 'VAT'], ['NL', 'Netherlands', 'EUR', 21, 9, 1, 'VAT'], ['PL', 'Poland', 'PLN', 23, 8, 1, 'VAT'],
  ['PT', 'Portugal', 'EUR', 23, 6, 1, 'VAT'], ['RO', 'Romania', 'RON', 21, 11, 1, 'VAT'], ['SK', 'Slovakia', 'EUR', 23, 5, 1, 'VAT'],
  ['SI', 'Slovenia', 'EUR', 22, 9.5, 1, 'VAT'], ['ES', 'Spain', 'EUR', 21, 10, 1, 'VAT'], ['SE', 'Sweden', 'SEK', 25, 12, 1, 'VAT'],
  ['JP', 'Japan', 'JPY', 10, 8, 1, 'Consumption tax'], ['IN', 'India', 'INR', 0, 0, 1, 'GST'],
];
// code, symbol, rate per 1 USD (approximate – press "Update rates" in admin), decimals
const CURRENCIES = [
  ['USD', '$', 1, 2], ['EUR', '€', 0.92, 2], ['GBP', '£', 0.79, 2], ['CAD', 'CA$', 1.37, 2], ['AUD', 'A$', 1.53, 2],
  ['NZD', 'NZ$', 1.68, 2], ['AED', 'AED ', 3.6725, 2], ['SGD', 'S$', 1.35, 2], ['MYR', 'RM', 4.5, 2], ['CHF', 'CHF ', 0.88, 2],
  ['NOK', 'kr ', 10.8, 2], ['SEK', 'kr ', 10.5, 2], ['DKK', 'kr ', 6.85, 2], ['PLN', 'zł ', 3.95, 2], ['CZK', 'Kč ', 23, 0],
  ['HUF', 'Ft ', 365, 0], ['RON', 'lei ', 4.6, 2], ['JPY', '¥', 150, 0], ['INR', '₹', 84, 0],
];

const readJSON = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'seed', f), 'utf8'));

export async function seed() {
  // add missing settings only – never overwrite what the owner saved
  const have = new Set((await db.all('SELECT k FROM settings')).map((r) => r.k));
  for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) if (!have.has(k)) await db.insert('settings', { k, v });
  if (!(await db.val('SELECT COUNT(*) FROM currencies'))) {
    for (const [code, symbol, rate, decimals] of CURRENCIES) await db.insert('currencies', { code, symbol, rate, decimals, active: 1 });
  }
  if (!(await db.val('SELECT COUNT(*) FROM countries'))) {
    for (const [code, name, currency, tax_rate, tax_reduced, tax_included, tax_label, sort] of COUNTRIES) {
      const eu = !['US', 'CA', 'GB', 'AU', 'NZ', 'AE', 'SG', 'MY', 'CH', 'NO', 'JP', 'IN'].includes(code);
      await db.insert('countries', {
        code, name, currency, tax_rate, tax_reduced, tax_included, tax_label, sort: sort || 50,
        shipping_fee: 14.99, free_over: 99, delivery_days: eu ? '7–12 business days' : '8–12 business days',
        active: ['US', 'CA', 'GB', 'AU', 'DE', 'FR', 'NL', 'IE', 'AE', 'SG', 'NZ'].includes(code) ? 1 : 0,
      });
    }
  }
  if (!(await db.val('SELECT COUNT(*) FROM discounts'))) {
    await db.insert('discounts', { code: 'WELCOME10', type: 'percent', value: 10, first_order_only: 1, active: 1 });
  }
  // theme sections (same as the Shopify theme)
  const tpl = { index: 'index', header: 'header-group', footer: 'footer-group', product: 'product', collection: 'collection', cart: 'cart', search: 'search' };
  for (const [k, f] of Object.entries(tpl)) {
    if (!(await db.get('SELECT k FROM templates WHERE k = ?', [k]))) await db.insert('templates', { k, data: JSON.stringify(readJSON(`theme/${f}.json`)), updated_at: now() });
  }
  // pages with their own section layouts + simple text pages
  if (!(await db.val('SELECT COUNT(*) FROM pages'))) {
    const sp = { 'about-us': ['About Us', 'page.about'], brands: ['Brands', 'page.brands'], contact: ['Contact Us', 'page.contact'], faqs: ['FAQs', 'page.faq'], 'track-order': ['Track Your Order', 'page.track-order'], 'why-choose-us': ['Why Choose Us', 'page.why-choose-us'] };
    for (const [handle, [title, f]] of Object.entries(sp)) await db.insert('pages', { handle, title, template: 'sections', sections: JSON.stringify(readJSON(`theme/${f}.json`)), body: '', updated_at: now() });
    const text = {
      'privacy-policy': 'Privacy Policy', 'terms-of-service': 'Terms of Service', 'refund-policy': 'Refund & Return Policy',
      'shipping-policy': 'Shipping Policy', 'payment-info': 'Payment Information', careers: 'Careers', imprint: 'Imprint / Legal Notice',
    };
    for (const [handle, title] of Object.entries(text)) await db.insert('pages', { handle, title, template: 'page', body: `<p>Edit this page in Admin → Pages → ${title}.</p>`, updated_at: now() });
  }
  if (!(await db.get('SELECT handle FROM pages WHERE handle = ?', ['offers']))) await db.insert('pages', { handle: 'offers', title: 'Offers & Deals', template: 'sections', sections: JSON.stringify(readJSON('theme/page.offer.json')), body: '', updated_at: now() });
  if (!(await db.val('SELECT COUNT(*) FROM categories'))) await seedCategories(readJSON('categories.json'));
  await rebuildMainMenu(false);
}

async function seedCategories(tree) {
  const walk = async (nodes, parent, level) => {
    let sort = 0;
    for (const n of nodes) {
      const id = await db.insert('categories', { parent_id: parent, title: n.name, handle: n.handle, level, sort: sort++, description: n.description || '' });
      if (n.children) await walk(n.children, id, level + 1);
    }
  };
  await walk(tree, null, 1);
}

/** main-menu = category tree (3 levels). Run again after categories change if "auto" is on. */
export async function rebuildMainMenu(force = true) {
  const has = await db.get('SELECT handle FROM menus WHERE handle = ?', ['main-menu']);
  if (has && !force) return;
  const hide = (await db.val("SELECT v FROM settings WHERE k = 'hide_empty_categories'")) !== '0';
  const cats = await db.all(`SELECT id, parent_id, title, handle FROM categories${hide ? ' WHERE product_count > 0' : ''} ORDER BY level, sort, title`);
  const by = new Map(cats.map((c) => [c.id, { title: c.title, url: `/collections/${c.handle}`, items: [] }]));
  const top = [];
  for (const c of cats) (c.parent_id && by.get(c.parent_id) ? by.get(c.parent_id).items : top).push(by.get(c.id));
  await db.upsert('menus', { handle: 'main-menu', title: 'Main menu', items: JSON.stringify(top) }, ['handle']);
}
