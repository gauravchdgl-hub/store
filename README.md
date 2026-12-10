# Yamuna Desi Store – apna khud ka e-commerce (Node.js + React)

Shopify jaisa poora store, lekin **aapka apna code**. Koi monthly app fee nahi.

- **Frontend:** React. Har page server pe render hota hai, isliye Google/SEO ke liye best hai. Uske baad app ki tarah fast chalta hai.
- **Design:** wahi Yamuna Shopify theme, same CSS aur same sections.
- **Backend:** Node.js, bina kisi framework ke.
- **Database:** MySQL (Hostinger). Apne computer pe test ke liye SQLite.
- **Countries:** worldwide. Har country ki apni currency + tax (VAT / GST / Sales tax).
- **Speed:** 100,000 products pe test kiya. Har page 80 ms ke andar ban jata hai.

---

## Kya kya hai

### Store
- Home page ke saare Yamuna sections:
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
cd yamuna-store
git init
git add .
git commit -m "Yamuna Desi Store"
git branch -M main
git remote add origin https://github.com/<username>/yamuna-store.git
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
   - "Yamuna brand list" tick karo.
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
6. **Settings → Authorized domains** → `yamunadesistore.com` (aur `www.` wala) add karo.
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
2. Admin → **Settings → Tracking** → key paste karo. 17TRACK dashboard → Webhook URL: `https://yamunadesistore.com/hooks/17track`.
3. Usi page pe **Logistics partners** list edit karo (naam sirf admin ko dikhte hain).
4. Apne app ke liye ek lamba random **secret** daalo. App se bhejo:
```
POST https://yamunadesistore.com/hooks/tracking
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
src/shop/      React storefront (Yamuna sections + pages)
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
