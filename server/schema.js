// Database tables. Same structure on MySQL and SQLite.
import { db, driver } from './db.js';

export async function migrate() {
  const my = driver === 'mysql';
  const ID = my ? 'BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY' : 'INTEGER PRIMARY KEY AUTOINCREMENT';
  const S = (n = 191) => `VARCHAR(${n})`;
  const TXT = my ? 'MEDIUMTEXT' : 'TEXT';
  const BLOB = my ? 'LONGBLOB' : 'BLOB';
  const M = 'DECIMAL(12,2)';
  const E = my ? ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci' : '';
  const tables = [
    `CREATE TABLE IF NOT EXISTS settings (k ${S(100)} PRIMARY KEY, v ${TXT})${E}`,
    `CREATE TABLE IF NOT EXISTS admins (id ${ID}, email ${S()} NOT NULL UNIQUE, name ${S(120)}, password_hash ${S(255)} NOT NULL, role ${S(20)} NOT NULL DEFAULT 'owner', created_at DATETIME)${E}`,
    `CREATE TABLE IF NOT EXISTS sessions (id ${S(64)} PRIMARY KEY, kind ${S(10)} NOT NULL, user_id BIGINT NOT NULL, expires_at DATETIME NOT NULL)${E}`,
    `CREATE TABLE IF NOT EXISTS customers (id ${ID}, email ${S()} NOT NULL UNIQUE, first_name ${S(100)}, last_name ${S(100)}, phone ${S(40)}, password_hash ${S(255)}, accepts_marketing TINYINT NOT NULL DEFAULT 0, country ${S(2)}, addresses TEXT, note TEXT, orders_count INT NOT NULL DEFAULT 0, total_spent ${M} NOT NULL DEFAULT 0, created_at DATETIME)${E}`,
    `CREATE TABLE IF NOT EXISTS categories (id ${ID}, parent_id BIGINT NULL, title ${S(200)} NOT NULL, handle ${S()} NOT NULL UNIQUE, level TINYINT NOT NULL DEFAULT 1, sort INT NOT NULL DEFAULT 0, description TEXT, image ${S(600)}, banner ${S(600)}, banner_mobile ${S(600)}, seo_title ${S(255)}, seo_description ${S(500)}, product_count INT NOT NULL DEFAULT 0)${E}`,
    `CREATE TABLE IF NOT EXISTS brands (id ${ID}, name ${S(200)} NOT NULL, handle ${S()} NOT NULL UNIQUE, tagline ${S(255)}, description TEXT, logo ${S(600)}, banner ${S(600)}, data TEXT, seo_title ${S(255)}, seo_description ${S(500)}, product_count INT NOT NULL DEFAULT 0)${E}`,
    `CREATE TABLE IF NOT EXISTS products (id ${ID}, handle ${S()} NOT NULL UNIQUE, title ${S(255)} NOT NULL, body_html ${TXT}, brand_id BIGINT NULL, category_id BIGINT NULL, product_type ${S(120)}, tags TEXT, status ${S(10)} NOT NULL DEFAULT 'active', tax_class ${S(10)} NOT NULL DEFAULT 'standard', info ${TXT}, option_names TEXT, seo_title ${S(255)}, seo_description ${S(500)}, image ${S(600)}, image_alt ${S(255)}, price_min ${M} NOT NULL DEFAULT 0, price_max ${M} NOT NULL DEFAULT 0, compare_max ${M} NULL, available TINYINT NOT NULL DEFAULT 1, total_stock INT NOT NULL DEFAULT 0, variant_count INT NOT NULL DEFAULT 1, sold INT NOT NULL DEFAULT 0, rating DECIMAL(3,2) NULL, rating_count INT NOT NULL DEFAULT 0, search_text TEXT, created_at DATETIME, updated_at DATETIME)${E}`,
    `CREATE TABLE IF NOT EXISTS variants (id ${ID}, product_id BIGINT NOT NULL, title ${S(200)} NOT NULL, option1 ${S(120)}, option2 ${S(120)}, option3 ${S(120)}, sku ${S(120)}, barcode ${S(60)}, price ${M} NOT NULL DEFAULT 0, compare_at ${M} NULL, cost ${M} NULL, stock INT NOT NULL DEFAULT 0, track TINYINT NOT NULL DEFAULT 1, continue_selling TINYINT NOT NULL DEFAULT 0, weight_g INT NOT NULL DEFAULT 0, image ${S(600)}, sort INT NOT NULL DEFAULT 0)${E}`,
    `CREATE TABLE IF NOT EXISTS product_images (id ${ID}, product_id BIGINT NOT NULL, url ${S(600)} NOT NULL, alt ${S(255)}, sort INT NOT NULL DEFAULT 0)${E}`,
    `CREATE TABLE IF NOT EXISTS product_categories (product_id BIGINT NOT NULL, category_id BIGINT NOT NULL, PRIMARY KEY (category_id, product_id))${E}`,
    `CREATE TABLE IF NOT EXISTS menus (handle ${S(100)} PRIMARY KEY, title ${S(120)}, items ${TXT})${E}`,
    `CREATE TABLE IF NOT EXISTS pages (id ${ID}, handle ${S()} NOT NULL UNIQUE, title ${S(255)} NOT NULL, body ${TXT}, template ${S(40)} NOT NULL DEFAULT 'page', sections ${TXT}, seo_title ${S(255)}, seo_description ${S(500)}, published TINYINT NOT NULL DEFAULT 1, updated_at DATETIME)${E}`,
    `CREATE TABLE IF NOT EXISTS templates (k ${S(60)} PRIMARY KEY, data ${TXT}, updated_at DATETIME)${E}`,
    `CREATE TABLE IF NOT EXISTS countries (code CHAR(2) PRIMARY KEY, name ${S(80)} NOT NULL, currency CHAR(3) NOT NULL DEFAULT 'USD', tax_rate DECIMAL(5,2) NOT NULL DEFAULT 0, tax_reduced DECIMAL(5,2) NOT NULL DEFAULT 0, tax_included TINYINT NOT NULL DEFAULT 0, tax_label ${S(30)} NOT NULL DEFAULT 'Tax', shipping_fee ${M} NOT NULL DEFAULT 0, free_over ${M} NOT NULL DEFAULT 0, delivery_days ${S(40)}, active TINYINT NOT NULL DEFAULT 1, sort INT NOT NULL DEFAULT 100)${E}`,
    `CREATE TABLE IF NOT EXISTS currencies (code CHAR(3) PRIMARY KEY, symbol ${S(8)} NOT NULL, rate DECIMAL(16,6) NOT NULL DEFAULT 1, decimals TINYINT NOT NULL DEFAULT 2, rounding ${S(10)} NOT NULL DEFAULT 'none', active TINYINT NOT NULL DEFAULT 1)${E}`,
    `CREATE TABLE IF NOT EXISTS discounts (code ${S(60)} PRIMARY KEY, type ${S(20)} NOT NULL DEFAULT 'percent', value ${M} NOT NULL DEFAULT 0, min_subtotal ${M} NOT NULL DEFAULT 0, first_order_only TINYINT NOT NULL DEFAULT 0, usage_limit INT NOT NULL DEFAULT 0, used INT NOT NULL DEFAULT 0, starts_at DATETIME NULL, ends_at DATETIME NULL, active TINYINT NOT NULL DEFAULT 1)${E}`,
    `CREATE TABLE IF NOT EXISTS carts (id ${S(64)} PRIMARY KEY, customer_id BIGINT NULL, items TEXT, discount_code ${S(60)}, updated_at DATETIME)${E}`,
    `CREATE TABLE IF NOT EXISTS orders (id ${ID}, number ${S(30)} NOT NULL UNIQUE, token ${S(40)} NOT NULL, customer_id BIGINT NULL, email ${S()} NOT NULL, phone ${S(40)}, status ${S(20)} NOT NULL DEFAULT 'pending', country CHAR(2) NOT NULL, currency CHAR(3) NOT NULL, fx_rate DECIMAL(16,6) NOT NULL DEFAULT 1, subtotal ${M} NOT NULL, discount ${M} NOT NULL DEFAULT 0, shipping ${M} NOT NULL DEFAULT 0, tax ${M} NOT NULL DEFAULT 0, total ${M} NOT NULL, total_base ${M} NOT NULL DEFAULT 0, tax_included TINYINT NOT NULL DEFAULT 0, discount_code ${S(60)}, shipping_address TEXT, note TEXT, payment_method ${S(30)}, payment_ref ${S(120)}, tracking ${S(120)}, carrier ${S(60)}, ip ${S(60)}, user_agent ${S(255)}, fbp ${S(120)}, fbc ${S(255)}, created_at DATETIME, paid_at DATETIME NULL)${E}`,
    `CREATE TABLE IF NOT EXISTS order_items (id ${ID}, order_id BIGINT NOT NULL, product_id BIGINT NULL, variant_id BIGINT NULL, title ${S(255)} NOT NULL, variant_title ${S(200)}, sku ${S(120)}, image ${S(600)}, qty INT NOT NULL, price ${M} NOT NULL, tax_rate DECIMAL(5,2) NOT NULL DEFAULT 0, total ${M} NOT NULL)${E}`,
    `CREATE TABLE IF NOT EXISTS order_events (id ${ID}, order_id BIGINT NOT NULL, kind ${S(30)} NOT NULL, message TEXT, created_at DATETIME)${E}`,
    `CREATE TABLE IF NOT EXISTS redirects (from_path ${S()} PRIMARY KEY, to_path ${S(600)} NOT NULL, code SMALLINT NOT NULL DEFAULT 301)${E}`,
    `CREATE TABLE IF NOT EXISTS files (id ${S(40)} PRIMARY KEY, name ${S(255)}, mime ${S(60)} NOT NULL, size INT NOT NULL, data ${BLOB} NOT NULL, created_at DATETIME)${E}`,
    `CREATE TABLE IF NOT EXISTS subscribers (email ${S()} PRIMARY KEY, source ${S(40)}, created_at DATETIME)${E}`,
    `CREATE TABLE IF NOT EXISTS otp_codes (k ${S()} PRIMARY KEY, code_hash ${S(80)} NOT NULL, tries INT NOT NULL DEFAULT 0, expires_at DATETIME NOT NULL)${E}`,
    `CREATE TABLE IF NOT EXISTS jobs (k ${S(60)} PRIMARY KEY, status ${S(20)}, done INT NOT NULL DEFAULT 0, total INT NOT NULL DEFAULT 0, message TEXT, updated_at DATETIME)${E}`,
    `CREATE TABLE IF NOT EXISTS shipments (id ${ID}, order_id BIGINT NOT NULL, carrier ${S(40)} NOT NULL DEFAULT 'other', carrier_code INT NULL, number ${S(120)}, source ${S(12)} NOT NULL DEFAULT 'manual', registered TINYINT NOT NULL DEFAULT 0, status ${S(30)} NOT NULL DEFAULT 'info_received', sub_status ${S(60)}, eta ${S(40)}, last_event TEXT, events ${TXT}, providers TEXT, notified ${S(200)}, last_sync DATETIME NULL, delivered_at DATETIME NULL, created_at DATETIME, updated_at DATETIME)${E}`,
    `CREATE TABLE IF NOT EXISTS visits (sid ${S(40)} PRIMARY KEY, vid ${S(24)}, started DATETIME NOT NULL, last_seen DATETIME NOT NULL, source ${S(80)}, medium ${S(40)}, campaign ${S(120)}, channel ${S(30)}, ref_host ${S(120)}, landing ${S(255)}, country CHAR(2) NULL, device ${S(10)}, browser ${S(20)}, os ${S(20)}, pages INT NOT NULL DEFAULT 0, product_views INT NOT NULL DEFAULT 0, carts INT NOT NULL DEFAULT 0, checkout TINYINT NOT NULL DEFAULT 0, order_id BIGINT NULL, revenue ${M} NULL)${E}`,
    `CREATE TABLE IF NOT EXISTS hits (id ${ID}, sid ${S(40)} NOT NULL, ts DATETIME NOT NULL, type ${S(12)} NOT NULL, path ${S(255)}, product_id BIGINT NULL, value ${M} NULL)${E}`,
    `CREATE TABLE IF NOT EXISTS returns (id ${ID}, order_id BIGINT NOT NULL, customer_id BIGINT NULL, items TEXT, reason ${S(80)}, note TEXT, reply TEXT, status ${S(20)} NOT NULL DEFAULT 'requested', created_at DATETIME, updated_at DATETIME)${E}`,
    `CREATE TABLE IF NOT EXISTS payments (id ${ID}, order_id BIGINT NOT NULL, provider ${S(30)} NOT NULL, kind ${S(12)} NOT NULL DEFAULT 'charge', status ${S(20)} NOT NULL, amount ${M} NOT NULL DEFAULT 0, currency CHAR(3), txn_id ${S(120)}, note ${S(500)}, raw TEXT, by_admin ${S(191)}, created_at DATETIME)${E}`,
    `CREATE TABLE IF NOT EXISTS notify_templates (event ${S(40)} NOT NULL, channel ${S(12)} NOT NULL, active TINYINT NOT NULL DEFAULT 1, subject ${S(255)}, body ${TXT}, wa_template ${S(120)}, wa_lang ${S(12)}, PRIMARY KEY (event, channel))${E}`,
    `CREATE TABLE IF NOT EXISTS notify_log (id ${ID}, event ${S(40)}, channel ${S(12)}, recipient ${S(191)}, order_id BIGINT NULL, status ${S(12)} NOT NULL, error ${S(500)}, provider_id ${S(191)}, created_at DATETIME)${E}`,
    `CREATE TABLE IF NOT EXISTS admin_notices (id ${ID}, event ${S(40)}, title ${S(255)}, body TEXT, link ${S(255)}, seen TINYINT NOT NULL DEFAULT 0, created_at DATETIME)${E}`,
    `CREATE TABLE IF NOT EXISTS drafts (k ${S(80)} PRIMARY KEY, data ${TXT}, updated_at DATETIME, updated_by ${S(191)})${E}`,
    `CREATE TABLE IF NOT EXISTS conversations (id ${ID}, token ${S(64)} NOT NULL UNIQUE, channel ${S(12)} NOT NULL DEFAULT 'web', status ${S(10)} NOT NULL DEFAULT 'bot', customer_id BIGINT NULL, name ${S(120)}, email ${S()}, phone ${S(40)}, last_text ${S(191)}, unread INT NOT NULL DEFAULT 0, assigned ${S(191)}, last_at DATETIME, created_at DATETIME)${E}`,
    `CREATE TABLE IF NOT EXISTS chat_messages (id ${ID}, conv_id BIGINT NOT NULL, sender ${S(10)} NOT NULL, body TEXT, meta TEXT, created_at DATETIME)${E}`,
    `CREATE TABLE IF NOT EXISTS shipping_methods (id ${ID}, name ${S(120)} NOT NULL, description ${S(255)}, countries TEXT, price ${M} NOT NULL DEFAULT 0, per_kg ${M} NOT NULL DEFAULT 0, free_over ${M} NOT NULL DEFAULT 0, min_days INT NOT NULL DEFAULT 0, max_days INT NOT NULL DEFAULT 0, active TINYINT NOT NULL DEFAULT 1, sort INT NOT NULL DEFAULT 0)${E}`,
    `CREATE TABLE IF NOT EXISTS reviews (id ${ID}, product_id BIGINT NOT NULL, customer_id BIGINT NULL, name ${S(120)}, rating TINYINT NOT NULL, title_text ${S(150)}, body TEXT, status ${S(12)} NOT NULL DEFAULT 'pending', created_at DATETIME)${E}`,
    `CREATE TABLE IF NOT EXISTS counters (k ${S(40)} PRIMARY KEY, n BIGINT NOT NULL DEFAULT 0)${E}`,
    `CREATE TABLE IF NOT EXISTS messages (id ${ID}, name ${S(120)}, email ${S()}, phone ${S(40)}, subject ${S(200)}, body TEXT, created_at DATETIME)${E}`,
  ];
  for (const t of tables) await db.exec(t);
  // columns added after the first release (existing databases get them here)
  const addColumn = async (table, col, def) => {
    const has = my
      ? await db.val('SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = ? AND column_name = ?', [table, col])
      : (await db.all(`PRAGMA table_info(${table})`)).some((c) => c.name === col);
    if (!has) await db.exec(`ALTER TABLE ${table} ADD COLUMN ${col} ${def}`);
  };
  await addColumn('orders', 'visit_sid', S(40) + ' NULL');
  await addColumn('products', 'markets', S(20) + " NOT NULL DEFAULT 'EU,UK'"); // EU / UK / both / '' = hidden
  await addColumn('products', 'verify_visible', 'TINYINT NOT NULL DEFAULT 0'); // shown while Verification Mode is ON
  await addColumn('files', 'storage', S(10) + ' NULL'); // NULL = picture in this database, r2 = in Cloudflare R2
  await addColumn('files', 'sizes', 'INTEGER NULL');
  await addColumn('files', 'source', S(300) + ' NULL'); // picture's original path (2025/01/abc.jpg) – zip re-upload / replace
  await addColumn('files', 'hash', S(64) + ' NULL');    // sha256 of the uploaded bytes – same picture again = nothing to do
  await addColumn('subscribers', 'name', S(120) + ' NULL'); // launch / coming-soon sign-ups // 1 = smaller copies are in R2 too (for the public CDN address)
  await addColumn('orders', 'payment_status', S(20) + " NOT NULL DEFAULT 'pending'");
  await addColumn('orders', 'invoice_number', S(40) + ' NULL');
  await addColumn('orders', 'invoice_date', 'DATETIME NULL');
  await addColumn('orders', 'billing_address', 'TEXT NULL');
  await addColumn('orders', 'shipping_method', S(120) + ' NULL');
  await addColumn('notify_templates', 'opts', 'TEXT NULL');
  await addColumn('customers', 'notify_whatsapp', 'TINYINT NOT NULL DEFAULT 1');
  for (const [col, def] of [['email_verified', 'TINYINT NOT NULL DEFAULT 0'], ['phone_verified', 'TINYINT NOT NULL DEFAULT 0'], ['firebase_uid', S(128) + ' NULL'], ['login_methods', S(60) + ' NULL'], ['last_login_method', S(20) + ' NULL'], ['last_login_at', 'DATETIME NULL'], ['last_seen_at', 'DATETIME NULL'], ['billing_address', 'TEXT NULL'], ['wishlist', 'TEXT NULL'], ['tags', S(255) + ' NULL']]) await addColumn('customers', col, def);
  // customers created before these columns: whoever has an order or a real e-mail signed in with it
  await db.run("UPDATE customers SET login_methods = CASE WHEN email LIKE '%@phone.local' THEN 'phone' WHEN password_hash IS NOT NULL THEN 'password' ELSE 'email' END WHERE login_methods IS NULL");
  await db.run("UPDATE customers SET email_verified = 1 WHERE email_verified = 0 AND login_methods IN ('email','google') AND email NOT LIKE '%@phone.local'");
  await db.run("UPDATE customers SET phone_verified = 1 WHERE phone_verified = 0 AND phone IS NOT NULL AND phone <> '' AND login_methods LIKE '%phone%'");
  await addColumn('customers', 'notify_sms', 'TINYINT NOT NULL DEFAULT 1');
  // account status: active · blocked · disabled (enforced on the server for every sign-in and order)
  await addColumn('customers', 'status', "VARCHAR(12) NOT NULL DEFAULT 'active'");
  await addColumn('customers', 'status_note', 'VARCHAR(255) NULL');
  await addColumn('customers', 'status_at', 'DATETIME NULL');
  // order status history: who/what made each change
  await addColumn('order_events', 'source', 'VARCHAR(20) NULL');
  // shipments: manual tracking fields
  await addColumn('shipments', 'tracking_url', 'VARCHAR(600) NULL');
  // zones: price change in % per country and per state/province, state tax, minimum order per country
  await addColumn('countries', 'price_adjust', 'DECIMAL(6,2) NOT NULL DEFAULT 0');
  // coupons: once per customer, maximum discount, countries, only some categories / brands / products
  await addColumn('discounts', 'once_per_customer', 'TINYINT NOT NULL DEFAULT 0');
  await addColumn('discounts', 'max_discount', 'DECIMAL(12,2) NOT NULL DEFAULT 0');
  await addColumn('discounts', 'countries', 'VARCHAR(255) NULL');
  await addColumn('discounts', 'applies_to', "VARCHAR(12) NOT NULL DEFAULT 'all'");
  await addColumn('discounts', 'target_ids', 'TEXT NULL');
  await addColumn('discounts', 'note', 'VARCHAR(255) NULL');
  await addColumn('countries', 'min_order', 'DECIMAL(12,2) NOT NULL DEFAULT 0');
  await db.run(`CREATE TABLE IF NOT EXISTS regions (country CHAR(2) NOT NULL, code VARCHAR(10) NOT NULL, name VARCHAR(80) NOT NULL, tax_rate DECIMAL(5,2) NULL, tax_reduced DECIMAL(5,2) NULL, price_adjust DECIMAL(6,2) NOT NULL DEFAULT 0, active TINYINT NOT NULL DEFAULT 1, PRIMARY KEY (country, code))${E}`).catch((e) => console.error('regions', e.message));
  if (!Number(await db.val('SELECT COUNT(*) FROM regions').catch(() => 1))) {
    // names only – tax rates stay empty (= the country rate) until you enter them in Admin → Countries
    for (const [country, code, name] of [['US','AL','Alabama'],['US','AK','Alaska'],['US','AZ','Arizona'],['US','AR','Arkansas'],['US','CA','California'],['US','CO','Colorado'],['US','CT','Connecticut'],['US','DE','Delaware'],['US','DC','District of Columbia'],['US','FL','Florida'],['US','GA','Georgia'],['US','HI','Hawaii'],['US','ID','Idaho'],['US','IL','Illinois'],['US','IN','Indiana'],['US','IA','Iowa'],['US','KS','Kansas'],['US','KY','Kentucky'],['US','LA','Louisiana'],['US','ME','Maine'],['US','MD','Maryland'],['US','MA','Massachusetts'],['US','MI','Michigan'],['US','MN','Minnesota'],['US','MS','Mississippi'],['US','MO','Missouri'],['US','MT','Montana'],['US','NE','Nebraska'],['US','NV','Nevada'],['US','NH','New Hampshire'],['US','NJ','New Jersey'],['US','NM','New Mexico'],['US','NY','New York'],['US','NC','North Carolina'],['US','ND','North Dakota'],['US','OH','Ohio'],['US','OK','Oklahoma'],['US','OR','Oregon'],['US','PA','Pennsylvania'],['US','RI','Rhode Island'],['US','SC','South Carolina'],['US','SD','South Dakota'],['US','TN','Tennessee'],['US','TX','Texas'],['US','UT','Utah'],['US','VT','Vermont'],['US','VA','Virginia'],['US','WA','Washington'],['US','WV','West Virginia'],['US','WI','Wisconsin'],['US','WY','Wyoming'],['US','PR','Puerto Rico'],['CA','AB','Alberta'],['CA','BC','British Columbia'],['CA','MB','Manitoba'],['CA','NB','New Brunswick'],['CA','NL','Newfoundland and Labrador'],['CA','NS','Nova Scotia'],['CA','NT','Northwest Territories'],['CA','NU','Nunavut'],['CA','ON','Ontario'],['CA','PE','Prince Edward Island'],['CA','QC','Quebec'],['CA','SK','Saskatchewan'],['CA','YT','Yukon'],['AU','ACT','Australian Capital Territory'],['AU','NSW','New South Wales'],['AU','NT','Northern Territory'],['AU','QLD','Queensland'],['AU','SA','South Australia'],['AU','TAS','Tasmania'],['AU','VIC','Victoria'],['AU','WA','Western Australia']]) await db.insert('regions', { country, code, name, price_adjust: 0, active: 1 }).catch(() => {});
  }
  await addColumn('shipments', 'shipped_at', 'DATETIME NULL');
  // every tracking event once (audit trail; the shipment keeps a merged copy for fast display)
  await db.run(`CREATE TABLE IF NOT EXISTS shipment_events (id ${ID}, shipment_id BIGINT NOT NULL, order_id BIGINT NOT NULL, status VARCHAR(30), description VARCHAR(500), location VARCHAR(160), event_time VARCHAR(40), provider VARCHAR(20), ref CHAR(40) NOT NULL, created_at DATETIME)${E}`).catch((e) => console.error('shipment_events', e.message));
  await db.run('CREATE UNIQUE INDEX idx_shipev_ref ON shipment_events (shipment_id, ref)').catch(() => {});
  // password sign-in was replaced by one-time codes; old self-registered passwords could be set without
  // proving the e-mail address, so they are cleared once (customers sign in with a code instead)
  if (!(await db.get("SELECT k FROM counters WHERE k = 'clear_customer_passwords'"))) {
    await db.run('UPDATE customers SET password_hash = NULL WHERE password_hash IS NOT NULL').catch(() => {});
    await db.insert('counters', { k: 'clear_customer_passwords', n: 1 });
  }
  await addColumn('carts', 'ship_method', 'BIGINT NULL');
  // market pricing rules: extra % for a category or a brand in one country (on top of country + state %)
  await db.run(`CREATE TABLE IF NOT EXISTS market_rules (id ${ID}, country CHAR(2) NOT NULL, kind VARCHAR(12) NOT NULL, target_id BIGINT NOT NULL, pct DECIMAL(6,2) NOT NULL DEFAULT 0, active TINYINT NOT NULL DEFAULT 1, created_at DATETIME)${E}`).catch((e) => console.error('market_rules', e.message));
  await db.run('CREATE INDEX idx_market_rules_country ON market_rules (country)').catch(() => {});
  await addColumn('countries', 'redirect', 'TINYINT NOT NULL DEFAULT 1');
  await addColumn('countries', 'label', 'VARCHAR(80) NULL');
  // export data for shipping partners (ShipGlobal needs an HSN code + GST rate per item)
  await addColumn('products', 'hsn', 'VARCHAR(20) NULL');
  await addColumn('products', 'gst_rate', 'DECIMAL(5,2) NULL');
  // orders sent to a shipping partner's system (ShipGlobal) – request, answer, AWB
  await db.run(`CREATE TABLE IF NOT EXISTS carrier_orders (id ${ID}, order_id BIGINT NOT NULL, provider VARCHAR(20) NOT NULL, status VARCHAR(20) NOT NULL DEFAULT 'created', reference VARCHAR(80), awb VARCHAR(80), request ${TXT}, response ${TXT}, error VARCHAR(500), by_admin VARCHAR(190), created_at DATETIME, updated_at DATETIME)${E}`).catch((e) => console.error('carrier_orders', e.message));
  await db.run('CREATE INDEX idx_carrier_orders_order ON carrier_orders (order_id)').catch(() => {});
  // older orders: "paid" was both a payment and an order status – split it once
  await db.run("UPDATE orders SET payment_status = 'paid' WHERE paid_at IS NOT NULL AND payment_status = 'pending'");
  await db.run("UPDATE orders SET payment_status = 'refunded' WHERE status = 'refunded' AND paid_at IS NOT NULL");
  await db.run("UPDATE orders SET status = 'confirmed' WHERE status = 'paid'");
  // one-time rebrand: "Yamuna Desi Store" → "Desi Store" in everything the shop already saved
  if (!(await db.get("SELECT k FROM counters WHERE k = 'rebrand_desi_store'"))) {
    const swaps = [
      ['"word_1":"Yamuna","word_2":"Desi Store"', '"word_1":"Desi","word_2":"Store"'],
      ['"word_1": "Yamuna", "word_2": "Desi Store"', '"word_1": "Desi", "word_2": "Store"'],
      ['Yamuna Desi Store', 'Desi Store'], ['Yamuna Store', 'Desi Store'], ['YamunaDesi', 'DesiStore'],
      ['Yamuna kitchen', 'Desi Store kitchen'], ['Yamuna app', 'Desi Store app'],
      ['yamunadesistore@gmail.com', 'support@desistore.eu'], ['support@yamunadesistore.com', 'support@desistore.eu'],
      ['https://yamunadesistore.com', 'https://desistore.eu'],
    ];
    const cols = { settings: ['v'], templates: ['data'], drafts: ['data'], pages: ['title', 'body', 'sections', 'seo_title', 'seo_description'], menus: ['items'],
      notify_templates: ['subject', 'body'], products: ['title', 'body_html', 'seo_title', 'seo_description', 'info'], brands: ['description', 'tagline', 'seo_title', 'seo_description', 'data'],
      categories: ['description', 'seo_title', 'seo_description'] };
    for (const [t, list] of Object.entries(cols)) for (const c of list) for (const [from, to] of swaps) {
      try { await db.run(`UPDATE ${t} SET ${c} = REPLACE(${c}, ?, ?) WHERE ${c} LIKE ?`, [from, to, `%${from}%`]); } catch { /* column not in this table */ }
    }
    try { await db.run("UPDATE settings SET v = 'Desi Store' WHERE k = 'app_short_name' AND v IN ('Yamuna', 'Yamuna Store')"); } catch {}
    try { await db.run("UPDATE settings SET v = 'DS' WHERE k = 'order_prefix' AND v = 'YD'"); } catch {} // new orders DS…, old YD… numbers keep working
    // an old uploaded Yamuna logo (e.g. from the Shopify import) → back to the built-in Desi Store logo
    const oldPic = (v) => typeof v === 'string' && /yamuna/i.test(v) && /\.(png|jpe?g|webp|svg|gif)(\?|$)/i.test(v);
    for (const [k, nv] of [['logo', ''], ['logo_white', ''], ['favicon', ''], ['email_logo', '/t/email/yd-email-logo.png?v=ds2'], ['email_header', '/t/email/yd-email-header.jpg?v=ds2']]) {
      try { const r = await db.get('SELECT v FROM settings WHERE k = ?', [k]); if (r && oldPic(r.v)) await db.run('UPDATE settings SET v = ? WHERE k = ?', [nv, k]); } catch {}
    }
    const scrub = (x) => (Array.isArray(x) ? x.map(scrub) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, oldPic(v) ? '' : scrub(v)])) : x);
    for (const t of ['templates', 'drafts']) {
      try {
        for (const r of await db.all(`SELECT k, data FROM ${t} WHERE data LIKE ?`, ['%amuna%'])) {
          try { const n = JSON.stringify(scrub(JSON.parse(r.data))); if (n !== r.data) await db.run(`UPDATE ${t} SET data = ? WHERE k = ?`, [n, r.k]); } catch {}
        }
      } catch {}
    }
    // new pictures at the same address: add ?v= so e-mail clients and browsers load the new logo
    for (const f of ['/t/email/yd-email-header.jpg', '/t/email/yd-email-logo.png', '/t/yd-logo.webp', '/t/yd-logo.png', '/t/yd-logo-white.webp', '/t/yd-logo-icon-filled.png']) {
      try { await db.run('UPDATE settings SET v = ? WHERE v = ?', [`${f}?v=ds2`, f]); } catch {}
    }
    await db.insert('counters', { k: 'rebrand_desi_store', n: 1 });
  }
  const idx = [
    ['idx_products_status_sold', 'products', 'status, sold'],
    ['idx_products_brand', 'products', 'brand_id, status'],
    ['idx_products_cat', 'products', 'category_id'],
    ['idx_products_price', 'products', 'price_min'],
    ['idx_products_created', 'products', 'created_at'],
    ['idx_pc_product', 'product_categories', 'product_id'],
    ['idx_variants_product', 'variants', 'product_id'],
    ['idx_variants_sku', 'variants', 'sku'],
    ['idx_images_product', 'product_images', 'product_id, sort'],
    ['idx_categories_parent', 'categories', 'parent_id, sort'],
    ['idx_orders_created', 'orders', 'created_at'],
    ['idx_orders_customer', 'orders', 'customer_id'],
    ['idx_orders_email', 'orders', 'email'],
    ['idx_orders_status', 'orders', 'status'],
    ['idx_payments_order', 'payments', 'order_id'],
    ['idx_payments_txn', 'payments', 'txn_id'],
    ['idx_nlog_order', 'notify_log', 'order_id'],
    ['idx_reviews_product', 'reviews', 'product_id, status'],
    ['idx_customers_phone', 'customers', 'phone'],
    ['idx_customers_uid', 'customers', 'firebase_uid'],
    ['idx_chatmsg_conv', 'chat_messages', 'conv_id, id'],
    ['idx_conv_status', 'conversations', 'status, last_at'],
    ['idx_conv_phone', 'conversations', 'phone'],
    ['idx_items_order', 'order_items', 'order_id'],
    ['idx_events_order', 'order_events', 'order_id'],
    ['idx_sessions_exp', 'sessions', 'expires_at'],
    ['idx_ship_order', 'shipments', 'order_id'],
    ['idx_returns_order', 'returns', 'order_id'],
    ['idx_returns_customer', 'returns', 'customer_id'],
    ['idx_visits_started', 'visits', 'started'],
    ['idx_visits_seen', 'visits', 'last_seen'],
    ['idx_hits_ts', 'hits', 'ts, type'],
    ['idx_hits_prod', 'hits', 'type, product_id, ts'],
    ['idx_hits_sid', 'hits', 'sid'],
    ['idx_ship_number', 'shipments', 'number'],
    ['idx_ship_status', 'shipments', 'status, last_sync'],
  ];
  for (const [name, table, cols] of idx) {
    if (my) {
      const exists = await db.val('SELECT COUNT(*) FROM information_schema.statistics WHERE table_schema = DATABASE() AND table_name = ? AND index_name = ?', [table, name]);
      if (!exists) await db.exec(`CREATE INDEX ${name} ON ${table} (${cols})`);
    } else await db.exec(`CREATE INDEX IF NOT EXISTS ${name} ON ${table} (${cols})`);
  }
  if (my) {
    const ft = await db.val("SELECT COUNT(*) FROM information_schema.statistics WHERE table_schema = DATABASE() AND table_name = 'products' AND index_name = 'ft_products'");
    if (!ft) await db.exec('CREATE FULLTEXT INDEX ft_products ON products (title, search_text)');
  }
}
