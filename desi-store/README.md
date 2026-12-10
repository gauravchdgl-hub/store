# Desi Store – apna khud ka e-commerce (Node.js + React)

Shopify jaisa poora store, lekin **aapka apna code**. Koi monthly app fee nahi.

- **Frontend:** React. Har page server pe render hota hai, isliye Google/SEO ke liye best hai. Uske baad app ki tarah fast chalta hai.
- **Design:** wahi purana Shopify theme, same CSS aur same sections.
- **Backend:** Node.js, bina kisi framework ke.
- **Database:** MySQL (Hostinger). Apne computer pe test ke liye SQLite.
- **Countries:** worldwide. Har country ki apni currency + tax (VAT / GST / Sales tax).
- **Speed:** 100,000 products pe test kiya. Har page 80 ms ke andar ban jata hai.

---

## Kya kya hai

### Store
- Home page ke saare theme sections:
  - hero banners, features, categories, promo banners
  - bestsellers, trending, brands, reviews
  - story, India strip, newsletter, footer, mobile bottom bar
- Category pages (3 levels). Filters: brand, price slider, in-stock, discount. Sort aur page numbers bhi.
- Brand pages, all-brands A–Z page, search jisme live suggestions aate hain.
- Product page:
  - gallery aur variants (500 g / 1 kg…)
  - highlights, tabs (ingredients, nutrition, specs, reviews)
  - WhatsApp button, brand card, related products
- Cart drawer, cart page, coupon code, free-shipping bar.
- Country selector: price us country ki currency + tax ke saath dikhta hai.
- Checkout:
  - Stripe se card, Apple Pay, Google Pay, Klarna, iDEAL…
  - ya bank transfer (manual)
- Order page / invoice (print / PDF). Order email jaata hai, aur shipped hone pe email + tracking.
- Customer account (login, register, orders), wishlist, track order, contact, FAQ, about pages.

### Admin – `/admin`
- **Dashboard:** sales chart, orders, to-ship, top products, sales by country, low stock.
- **Orders:**
  - status: paid / processing / shipped / delivered / cancelled / refunded
  - tracking, timeline
  - Stripe refund automatic
  - cancel/refund karne pe stock wapas
- **Products:**
  - search aur filters, bulk active/draft/delete
  - editor: rich text, pictures upload, variants table, product details, Google preview, SEO
- **Categories:** tree, add/edit, reorder, banners, SEO.
- **Brands:** logo, banner, about, SEO.
- **Customers, Discounts:**
  - discount types: %, fixed, free shipping
  - min order, first order only, dates, usage limit
- **Theme editor:** Shopify customizer jaisa.
  - Home, Header, Footer, Product page aur Category page ke sections add/remove/reorder kar sakte ho.
  - Har setting change kar sakte ho, saath mein live preview (desktop/mobile).
- **Pages:** text pages ya section pages.
- **Navigation:** menus. Main menu categories se auto banta hai.
- **Settings:**
  - store, logo, colours
  - Stripe
  - SEO
  - Meta Pixel + Conversions API, Google Analytics / Ads / Tag Manager
  - email (SMTP), custom code
- **Countries, tax & currency:** har country on/off, tax %, food tax %, tax price mein include ya alag, shipping fee, free-shipping limit. Currency rates ek click mein update hote hain.
- **Redirects** (purane links), **Staff accounts**, **Import** (Shopify CSV).

### SEO (Google)
- Har product, category, brand aur page ka apna title, description aur URL.
- Server-rendered HTML. Canonical, Open Graph aur Twitter tags.
- Google structured data: Product (price, stock, brand, rating), Breadcrumb, Organization, Search, FAQ.
- `sitemap.xml` 100k+ products ke liye parts mein banta hai. `robots.txt` bhi hai.
- Shopify wale purane links (`/collections/x/products/y`) automatic redirect hote hain. Baaki ke liye Redirects page hai.

### Meta Ads (Facebook / Instagram)
- Pixel aur Conversions API (server-side) dono lagaye hain. Events: PageView, ViewContent, AddToCart, InitiateCheckout, Purchase.
- Browser + server events same event_id se jaate hain, isliye double count nahi hote. Ad-blocker hone pe bhi Purchase Meta tak pahunchta hai.
- Product catalog feed (har country ki currency mein): `https://aapka-domain.com/feeds/meta.csv?country=US`
- Google Merchant feed: `https://aapka-domain.com/feeds/google.tsv?country=US`

---

## 1. GitHub pe daalo
```bash
cd store
git init
git add .
git commit -m "Desi Store"
git branch -M main
git remote add origin https://github.com/<username>/store.git
git push -u origin main
```
Repo **Private** rakho. `.env` aur `data/` git mein nahi jaate.

## 2. Hostinger pe deploy
hPanel menu ke naam thode alag ho sakte hain, lekin steps yahi rahenge.

1. **Database:** hPanel → Databases → MySQL Databases.
   - Naya database, user aur password banao.
   - Teeno note kar lo (naam `u123456789_store` jaisa hoga).
2. **Node.js app:** hPanel → Websites → **Add website → Node.js Apps** (Web Apps).
   - Option chuno: **Import Git repository**. GitHub connect karo aur repo + branch `main` chuno.
   - Node version: **22** (kam se kam 20).
   - Build command: `npm run build`
   - Start command: `npm start` (entry file `server/index.js`)
3. **Environment variables** (app settings mein):

   | Variable | Value |
   |---|---|
   | `DATABASE_URL` | `mysql://USER:PASSWORD@localhost:3306/DATABASE` |
   | `APP_SECRET` | koi bhi lamba random text (40+ characters) |
   | `PUBLIC_URL` | `https://aapka-domain.com` |
   | `NODE_ENV` | `production` |

   Password mein `@ # : /` jaise characters ho to unhe URL-encode karo (`@` → `%40`).
4. **Deploy** dabao. Pehli baar app khud saari tables bana deta hai.
5. **Domain + SSL:** domain ko app se connect karo aur free SSL on karo.
6. `https://aapka-domain.com/admin` kholo → **Create your admin account**.
7. Admin → **Import:**
   - Shopify export CSV upload karo.
   - "brand list" tick karo.
   - Price factor = 1 (agar base currency USD hai).

Har `git push` ke baad Hostinger pe **Redeploy** dabao, ya auto-deploy on kar do. Data (MySQL) aur uploaded pictures (MySQL mein save hoti hain) safe rehte hain.

> **100k products + ads traffic:** shared hosting pe start ho jayega. Bade traffic ke liye **Hostinger VPS (KVM 2)** lo, wahan `pm2 start server/index.js -i max` se saare CPU cores use hote hain. Test machine pe ek core pe ~140 pages/second bane, jo lagbhag 5 lakh page views/hour hai.

## 3. Payment (Stripe)
1. stripe.com pe account banao (business details + bank).
2. Admin → Settings → Payments → publishable key + secret key daalo. Pehle **test** keys daalo.
3. Stripe → Developers → Webhooks → Add endpoint.
   - URL: `https://aapka-domain.com/stripe/webhook`
   - Events: `checkout.session.completed` aur `checkout.session.async_payment_succeeded`
   - Jo signing secret (`whsec_…`) mile, wo Admin mein daalo.
4. Test card `4242 4242 4242 4242` se order karo. Order "Paid" ho jayega aur stock kam hoga.

## 4. Meta Ads
1. Admin → Settings → Marketing & Ads → **Pixel ID** daalo.
2. Events Manager → Pixel → Settings → Conversions API → **Generate access token** → token Admin mein daalo.
3. Testing ke time "Test event code" daalo aur Events Manager → Test events mein check karo. Baad mein code hata do.
4. Commerce Manager → Catalog → Data source → **Scheduled feed** → URL `…/feeds/meta.csv?country=US`. Har market ke liye alag feed, `country=` badal ke.

## 5. Email
Admin → Settings → E-mail. Hostinger mailbox ke liye:
- host `smtp.hostinger.com`, port `465`, apna email + password
- "Send test e-mail" dabao.

Order confirmation, shipped email aur owner ke liye new-order alert yahin se jaate hain.

## 6. Launch se pehle (zaroori)
- **Countries, tax & currency:** jahan bechna hai wo countries on karo. Tax rates accountant se confirm karo. Kuch rules dhyan mein rakho:
  - EU: IOSS (€150 tak)
  - UK: £135 tak VAT seller collect karta hai
  - Australia aur Norway ke low-value import rules
  - US/CA: sales tax
- **Pages:** Privacy, Terms, Refund, Shipping, Imprint bharo.
- Settings → General → **Store website** (`https://…`) daalo.
- Google Search Console mein `sitemap.xml` submit karo.
- Food products: ingredients/allergen info English mein.

## 7. Mobile OTP login (Firebase) – naya project
Code mein OTP pehle se bana hai (email code, mobile SMS, Google). Sirf naye Firebase project ki keys daalni hain.
1. console.firebase.google.com → **Create a project** (Analytics zaroori nahi).
2. **Upgrade → Blaze plan** (asli SMS ke liye zaroori). Google Cloud Billing mein budget alert laga do.
3. Project Overview → **`</>` Web app** → register → `apiKey`, `authDomain`, `projectId`, `appId` copy karo.
4. **Security/Build → Authentication → Sign-in method** → **Phone** enable (aur chaho to **Google**).
5. **Authentication → Settings → SMS region policy** → **United States** aur **Canada** allow karo (naye project mein koi country allowed nahi hoti).
6. **Settings → Authorized domains** → `desistoreeurope.store` (aur `www.` wala) add karo.
7. Test ke liye: Sign-in method → Phone → **Phone numbers for testing** (fake number + 6-digit code, SMS free).
8. Store Admin → **Settings → Login (OTP)** → chaaro keys paste karo → Save. Purani `yamuna-desi-store` project ki keys yahin badal jaati hain.

## 8. Order tracking – multiple logistics
Har order mein ek se zyada shipment (parcel) ho sakte hain, har ek alag logistics partner ka. Customer ko sirf aapka apna tracking page dikhta hai – **courier ka naam kahin nahi** (updates mein se naam hata kar "our delivery partner" likha jaata hai).

Updates 3 tarah se aate hain (har shipment ke liye chuno):
| Source | Kab use karein |
|---|---|
| **Automatic (17TRACK)** | DHL, FedEx, UPS, USPS, Canada Post, Aramex, India Post, DTDC… 3,000+ couriers. Number daalo, baaki khud. |
| **Apna app (webhook)** | Aapka ShipGlobal tracking app (Render wala) updates `/hooks/tracking` pe bhejta hai. |
| **Haath se** | Admin mein status + text khud daalo. |

Setup:
1. 17track.net → API → account → **Security key** copy karo.
2. Admin → **Settings → Tracking** → key paste karo. 17TRACK dashboard → Webhook URL: `https://desistoreeurope.store/hooks/17track`.
3. Usi page pe **Logistics partners** list edit karo (naam sirf admin ko dikhte hain).
4. Apne app ke liye ek lamba random **secret** daalo. App se bhejo:
```
POST https://desistoreeurope.store/hooks/tracking
Authorization: Bearer <secret>
Content-Type: application/json

{ "order": "YD12AB34", "number": "AWB123", "carrier": "shipglobal",
  "status": "in_transit", "eta": "2026-12-20",
  "events": [{ "time": "2026-12-12T10:00:00Z", "description": "Departed origin hub", "location": "Delhi" }] }
```
   Pehli baar `order` bhejne se shipment khud ban jaata hai; baad mein sirf `number` kaafi hai. Status: `info_received, in_transit, out_for_delivery, available_for_pickup, delivery_failed, delivered, exception`.
5. (Optional) **Send every tracking change to** → apne WhatsApp bot ka URL. Har change pe JSON jaata hai (`shipment.shipped`, `shipment.out_for_delivery`, `shipment.delivered`…), header `X-Signature` = HMAC-SHA256(body, secret).

Roz ka kaam:
- Order kholo → **Shipments → Add shipment** → partner + AWB → Add. Order khud **Shipped** ho jaata hai aur customer ko email jaata hai.
- Saare parcel deliver hote hi order khud **Delivered**.
- Admin → **Tracking** page: saare active parcels, "Out for delivery", "Needs attention" (delay / missed delivery), "Check all now".
- Customer: order page / My Account / Track Order page pe progress bar, expected date, saare updates aur Refresh button.
- Emails: shipped, out for delivery, delivered, missed delivery, delay (Settings → Tracking mein on/off).

## 9. Admin dashboard + analytics
- **Home:** sales, orders, visits, visitors, conversion rate, average order (pichhle period se % badlav), sales/visits chart, visitor kahan se aaye, shopping funnel, top products, recent orders, live visitors.
- **Analytics:** Traffic sources (channel, source/medium, referring websites), Products (views, add to cart, sold, sales), Pages (landing + most viewed), Countries & devices, Campaigns (utm), Live.
- **Orders list + order page:** har order ka source (Google, Facebook ad, WhatsApp, email campaign…).
- Apna tracking hai – koi cookie nahi, koi bahar ki script nahi (EU/GDPR ke liye theek). Bots gine nahi jaate.
- Ads / WhatsApp links pe UTM lagao taaki campaign dikhe: `https://desistoreeurope.store/?utm_source=facebook&utm_medium=paid_social&utm_campaign=diwali`
- Country visitor ke browser region se aata hai (approx). Cloudflare lagaoge to exact country milega. Orders ka country hamesha shipping address se.
- Raw data 13 mahine rakha jaata hai, phir khud delete.

## Apne computer pe chalana (test)
```bash
npm install
npm run build
npm run dev            # http://localhost:3000  (DATABASE_URL khali ho to SQLite use hota hai)
```

## Useful commands (server pe ya apne PC pe)
```bash
npm run import -- products_export.csv 1     # 50k+ products ka import (browser time-out nahi hota)
npm run admin -- you@email.com NewPass123   # admin password bhool gaye? naya set karo
```

## Folder
```
server/        Node backend: server, database, catalog, cart, orders, Stripe, Meta CAPI, SEO, admin API, import
src/shop/      React storefront (theme sections + pages)
src/admin/     React admin dashboard
src/shared/    icons, price maths (same on server + browser)
public/t/      theme CSS + pictures (WebP)
seed/          categories, brands, category map, theme section settings
scripts/       build, import, admin password
```

## Backup
- Hostinger hPanel → Databases → **phpMyAdmin → Export**, ya automatic backups.
- Pictures bhi database mein hain, isliye ek backup mein sab aa jata hai.

## 10. Customer accounts (Shopify-style)

- Sign-in with email code, mobile SMS (Firebase) or Google – no passwords.
- **Checkout needs sign-in** (Admin → Settings → Login → *Customer accounts*; switch off to allow guest checkout).
- **My Account**: Dashboard · My Orders (search + filters) · order detail page (items, totals, address, live tracking, **Buy again**, **Request a return**, Get help) · Track Order · **Addresses** (add / edit / delete / default – filled in at checkout; the first order's address is saved automatically) · **Returns** · My Wishlist · My Profile · Logout.
- Old Shopify links `/account/orders` and `/account/addresses` open the right tab.
- **Returns**: customers can ask within *N* days of delivery (setting `returns_days`, default 7, 0 = off). The request shows on the order in Admin → Orders → (order) → *Returns*: Approve / Received / Refunded / Not accepted, with a message – the customer is e-mailed each time. Refund the money with the order status *Refunded*.
- New table `returns` is created automatically on start (MySQL and SQLite).

## 11. Update v3 – orders, invoice, notifications, live preview

### Order status (11) + payment status (alag se)
- Order: New · Pending payment · Confirmed · Processing · Packed · Shipped · Out for delivery · Delivered · Cancelled · Refunded · Failed
- Payment: Pending · Paid · Failed · Refunded · Partially refunded
- Purane orders ka status "paid" apne aap **Confirmed + Paid** ban jaata hai (pehli baar server start hone pe).
- **Order sirf asli proof se paid hota hai:** Stripe webhook ya Stripe se seedha check (customer wapas aaye to), ya bank transfer ke liye admin reference number + "maine check kiya" tick karke. Har payment / refund `payments` table mein transaction ID ke saath save hota hai.
- Refund: Admin → Order → Payment → Refund (poora ya thoda). Stripe orders ka paisa Stripe se wapas jaata hai.

### Invoice
- Payment confirm hote hi invoice number banta hai: `INV-2026-00001` (Settings mein `invoice_prefix`, `invoice_start` badal sakte ho).
- Admin → Order → Invoice: Preview · Print · Download PDF · E-mail · WhatsApp.
- Customer: order page aur My Account mein "View invoice" + "Download PDF".
- PDF mein logo PNG/JPG chahiye (WebP/SVG logo ho to same naam ki .png/.jpg use hoti hai, warna store ka naam likha aata hai).

### Notifications – Admin → Notifications
- Har event (order confirmation, payment, processing, packed, shipped + tracking, out for delivery, delivered, cancel, refund, OTP, welcome, sign-in link, returns, contact form, chat) × har channel (E-mail, WhatsApp, SMS, Admin alert) – on/off switch.
- Har message ka text edit karo, side mein **live preview** (asli order ke data ke saath), "Send test".
- Variables: `{{name}} {{order_number}} {{tracking_number}} {{tracking_url}} {{products}} {{store_name}} {{total}}` … (editor mein click karke daalo).
- "Sent log" mein har bheja / fail hua message dikhta hai. Order page pe bhi "Messages to the customer".
- Admin ke upar 🔔 bell: naye order, payment, return, contact form.

### Live preview: Draft → Preview → Publish
- **Theme editor** (home page, header, footer, product page, category page) aur naya **"Logo, colours & store info"**: badlaav pehle *draft* mein jaate hain, right side preview mein sirf aapko dikhte hain. **Publish** dabao to customer ko dikhega, **Reset** se draft hat jaata hai.
- Products, Brands, Categories, Pages: upar **◧ Live preview** button – left mein edit, right mein store ka page. **Save** = publish.
- Store pe `?preview=1` sirf logged-in admin ke liye kaam karta hai. Neeche "Preview" patti aati hai – Exit se band.

### Pictures – Admin → Files
- Har picture field mein **thumbnail picker** (Uploaded / Product pictures / Brand logos), search, drag & drop upload. File naam yaad rakhne ki zaroorat nahi.

### Secrets – sirf Environment variables mein (Hostinger → Web app → Environment variables)
Jo env mein set hai woh hamesha jeet-ta hai, database mein nahi jaata, browser/GitHub tak nahi pahunchta. Admin mein "✔ set in environment" dikhega.

| Kaam | Variable |
|---|---|
| Database | `DATABASE_URL` = `mysql://USER:PASS@127.0.0.1:3306/u178283279_desistores` |
| Cookies | `APP_SECRET` (32+ random characters) |
| Store URL | `PUBLIC_URL` = `https://desistoreeurope.store` |
| Stripe | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` |
| E-mail (Hostinger mail) | `SMTP_HOST=smtp.hostinger.com` `SMTP_PORT=465` `SMTP_USER=support@desistoreeurope.store` `SMTP_PASS=…` `SMTP_FROM=support@desistoreeurope.store` |
| WhatsApp Cloud API | `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_ID`, `WHATSAPP_WABA_ID`, `WHATSAPP_VERIFY_TOKEN`, `WHATSAPP_APP_SECRET` |
| SMS | `SMS_PROVIDER=twilio` + `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM` (ya `vonage` + `VONAGE_API_KEY/SECRET/FROM`, ya `http` + `SMS_HTTP_URL`, `SMS_HTTP_TOKEN`) |
| Meta CAPI | `META_CAPI_TOKEN` |
| 17TRACK | `TRACK17_KEY`, `TRACKING_PUSH_SECRET` |
| AI chatbot | `AI_PROVIDER` (anthropic / openai / gemini), `AI_API_KEY`, `AI_MODEL` |
| Mobile app API | `APP_API_KEY` |

Firebase web keys public hote hain (browser ke liye bane hain) – woh Settings → Login mein hi rehte hain; phone OTP login waise hi chalta hai.

**Stripe webhook events** (Stripe dashboard → Webhooks → `https://desistoreeurope.store/stripe/webhook`): `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`, `refund.created`, `refund.updated`, `charge.refunded`.

**WhatsApp:** business pehla message sirf **approved template** se bhej sakta hai. Meta Business Manager mein template banao (same text, `{{1}} {{2}}…`), phir Admin → Notifications → WhatsApp → Edit mein template ka naam daalo.

## 12. Update v3 part 2 – chat + AI, shipping methods, account, app API

### Customer chat + AI assistant (Admin → Inbox)
- Har page pe neeche-right **chat bubble**. Assistant turant jawab deta hai: products (price + stock ke saath card), shipping, returns, payment, FAQ, aur **order status** (sign-in customer ke apne orders, ya guest order number + e-mail dekar).
- AI key ke bina bhi chalta hai (simple rules). **AI_API_KEY** daalo (Anthropic / OpenAI / Gemini) to har sawal samajhta hai – lekin sirf aapke store ka asli data use karta hai, kuch invent nahi karta.
- Customer "talk to a person" likhe → chat "Waiting for team" mein, aapko 🔔 alert + e-mail. Admin → Inbox se reply karo. "Let the assistant answer" se bot wapas.
- **WhatsApp:** Meta → WhatsApp → Configuration → Webhook URL `https://desistoreeurope.store/hooks/whatsapp`, verify token = `WHATSAPP_VERIFY_TOKEN`, "messages" subscribe karo. Customer ke WhatsApp messages bhi Inbox mein aate hain, assistant jawab deta hai, aap Inbox se reply kar sakte ho.
- Admin → Inbox → Chat & AI settings: greeting, FAQ (Q:/A:), on/off, AI test.

### Shipping methods (Settings → Shipping methods)
- Standard / Express … countries ki list (ya `*` sab), fixed price + per kg (variant weight se), "free over", delivery days. Checkout mein customer method chunta hai; order pe method ka naam save hota hai.
- Koi method nahi banaya → pehle jaisa country ka shipping fee.

### My Account – naye pages
My Reviews (delivered products ka review, admin approve kare tab product page pe dikhta hai + stars update), Payments (payment/refund history; card save nahi hote), Notifications & Security (WhatsApp/SMS/offers on-off, sab devices se sign out), Help Center (FAQ + chat + track + returns).
- Admin → Catalog → **Reviews**: Publish / Hide / Delete.

### Mobile app API (Android / iOS)
- `GET /api/v1` – saare endpoints ki list. Catalog: `/api/v1/products`, `/products/:handle`, `/categories`, `/brands`, `/home`, `/config`, `/suggest`.
- Sign-in, cart, checkout, account, chat – wahi `/api/...` jo website use karti hai. App bheje: `X-Client: app` (login pe `token` milta hai), phir `Authorization: Bearer <token>`, cart ke liye `X-Cart-Token`, currency ke liye `X-Country-Code`.
- Staff app: `POST /api/admin/login` (`X-Client: app`) → token, phir `/api/admin/...` with `Authorization: Bearer` + `X-Requested-With: admin`.
- `APP_API_KEY` env set karo to `/api/v1` ko `X-App-Key` header chahiye.

## 13. Update v4 – login fix, customer profile, e-mail templates

### "Google / Mobile sign-in is not available" (pehle: "This sign-in method is switched off in Firebase")
Ye message Firebase khud bhejta hai – code mein nahi, **Firebase console** mein switch on karna padta hai (project `yamuna-desi-store`):
1. Firebase → **Authentication → Sign-in method** → **Google** → Enable → support e-mail chuno → Save. **Phone** → Enable → Save.
2. **Authentication → Settings → Authorized domains** → Add domain → `desistoreeurope.store` aur `www.desistoreeurope.store`.
3. Phone SMS ke liye project **Blaze plan** pe hona chahiye (Firebase → ⚙ Usage and billing → Modify plan). Phir Authentication → Settings → **SMS region policy** mein apne countries allow karo.
4. Google Cloud → APIs & Services → Credentials → Browser key → website restriction ho to `https://desistoreeurope.store/*` add karo.
Admin → Settings → Login (OTP) → **Check Firebase** button batata hai domain allowed hai ya nahi.
Customer ko ab saaf message dikhta hai ("…use your e-mail instead"), technical reason browser console mein.

### Ek customer = ek profile
Google, e-mail code, mobile code – sab se same customer milta hai (Firebase user id → verified phone → verified e-mail). Logged-in customer apna phone add kare to woh bhi usi profile se judta hai. Duplicate nahi banta.
Admin → Customers → customer: naam, e-mail + verified, phone + verified, country, shipping + billing address, sign-in methods, registration, last sign-in, last activity, orders, total spent, wishlist, reviews, returns, refunds, chats + contact messages, marketing consent, notes/tags.

### E-mail templates (Admin → E-mail templates)
Saari e-mails aapke v15 template design mein (header picture, icon, heading + orange ribbon, order summary with pictures, addresses, totals, trust icons, "Need help?" footer). Pictures `public/t/email/` mein hain.
Welcome, E-mail OTP, Sign-in link (password reset), Order confirmation, Payment confirmation, Invoice, Processing, Packed, Shipped, Tracking update, Out for delivery, Delivered, Cancelled, Refund, Customer support e-mail, New order (admin), Payment failed, Returns, Contact form.
Har ek: Edit (subject, heading, ribbon, message, button, icon, blocks) · live preview (asli order ke saath, desktop/mobile) · on/off · send test. "Header, footer & contact" tab mein support e-mail, location, areas, social links.
Variables: `{{customer_name}} {{first_name}} {{last_name}} {{email}} {{phone}} {{order_number}} {{order_date}} {{order_status}} {{tracking_number}} {{tracking_url}} {{subtotal}} {{discount}} {{shipping}} {{tax}} {{total}} {{currency}} {{shipping_address}} {{billing_address}} {{store_name}} {{store_url}}` …

SMTP: Hostinger env – `SMTP_HOST=smtp.hostinger.com`, `SMTP_PORT=465`, `SMTP_USER=support@desistoreeurope.store`, `SMTP_PASS=…`, `SMTP_FROM=support@desistoreeurope.store`. "Admin alerts go to" (new-order e-mail) E-mail templates → Header, footer & contact mein.

### Hostinger build settings
Framework preset **Express** (Next.js NAHI), Node 22.x, Build command `npm run build`, Entry file `server.js`, Output directory khaali.

## 14. Update v5 – naya Dashboard + mobile app

### Dashboard (Admin → Dashboard, admin ka pehla page)
Aurora e-commerce dashboard jaisa layout, store ke asli data se: Good morning + kal ke visitors/earnings/orders, aaj ke orders (product photo ke saath), Monthly Earnings aur Visitor Value (% vs last month + chart), kaam ki cards (orders to ship, chats waiting, reviews…), Revenue Generated (this year vs last year, 7 din / mahina / 3 mahine / saal), Top products (search, brand, sold, stock badge), Stock by category, Brand share (donut), Recent activities, Most clients (countries).
Purana "Home" ab **Performance** mein hai (funnel, sources).

### App (Android + iPhone) – PWA
- Store aur Admin dono **install ho jaate hain**: phone pe Chrome → menu → Install app (iPhone: Safari → Share → Add to Home Screen). Mobile pe store neeche "Get the Desi Store app" dikhata hai, admin ke upar "Install app".
- **Play Store**: pwabuilder.com → `https://desistoreeurope.store` → Android package → Play Console mein upload. Jo `assetlinks.json` milta hai woh Settings → Advanced → Mobile apps mein paste karo.
- Native app (React Native) ke liye `/api/v1` already ready hai (README section 12).


## 11. Desi Store rebrand (Yamuna → Desi Store)
- Naya logo (bag + "D"), app icons, favicon, e-mail logo/header aur saare banners jinme purana logo tha – sab `public/t/` mein badal diye.
- Code aur theme ke default text mein "Desi Store". Live database mein jo pehle se save tha (settings, theme sections, pages, menus, e-mail/SMS templates, products/brands/categories ka text) – server pehli baar start hote hi **ek baar** khud badal deta hai (`counters.rebrand_desi_store`).
- Naye order numbers **DS…** se shuru (purane YD… waise hi chalte hain).
- Purana uploaded logo (naam mein "yamuna") settings/theme se hata diya jaata hai, taaki naya built-in logo dikhe.
- Pictures ab `?v=ds1` ke saath load hoti hain, isliye browsers naya logo turant dikhate hain.
- Firebase project ka ID (`yamuna-desi-store`) Google ke paas hai – use badla nahi ja sakta. Google sign-in window mein apna domain dikhane ke liye: Admin → Settings → Login → **authDomain = desistoreeurope.store**, aur Google Cloud → Credentials → OAuth client (Web) → Authorized redirect URI `https://desistoreeurope.store/__/auth/handler` add karo. (Server `/__/auth/` ko Firebase tak pahuncha deta hai.)

## 12. Google Analytics 4 + Search Console
- Admin → Settings → **Marketing & Ads** → GA4 Measurement ID (`G-…`). Store ab GA4 ke e-commerce events bhejta hai: page_view, view_item, add_to_cart, begin_checkout, purchase (order number ke saath), search, add_to_wishlist.
- Admin → Settings → **SEO** → Google Search Console verification code. Sitemap: `https://desistoreeurope.store/sitemap.xml`.
