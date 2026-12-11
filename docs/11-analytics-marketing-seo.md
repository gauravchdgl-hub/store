# 11. Analytics, marketing and SEO

## Built-in analytics (no cookies, no outside scripts)
- **Dashboard (Admin home):**
  - greeting and yesterday's visitors, earnings and orders,
  - today's orders,
  - monthly earnings and visitor value (vs last month),
  - things to do (orders to ship, chats waiting, reviews),
  - revenue chart, top products, stock by category, brand share, recent activity, top countries.
- **Performance:** sales, orders, visits, conversion rate, average order, the shopping funnel, where visitors come from.
- **Analytics:**
  - traffic sources (channel, source/medium, referrers),
  - products (views, add to cart, sold, sales),
  - pages, countries and devices, campaigns (UTM),
  - **Live**: who is on the site now.
- Every order shows where it came from: Google, Facebook ad, WhatsApp, e-mail campaign…

Bots are not counted. Raw visit data is kept for 13 months.

Add UTM tags to ads and WhatsApp links so campaigns show up:
`https://desistoreeurope.store/?utm_source=facebook&utm_medium=paid_social&utm_campaign=diwali`

## Google Analytics 4
1. Admin → Settings → **Marketing & Ads** → GA4 Measurement ID. Yours is `G-ZG5C6NSPSS`.
2. The store sends these e-commerce events: `page_view`, `view_item`, `add_to_cart`, `begin_checkout`, `purchase` (with the order number), `search` and `add_to_wishlist`.

## Google Search Console
1. Admin → Settings → **SEO** → the verification code.
2. In Search Console, submit `https://desistoreeurope.store/sitemap.xml`.

Every product, collection and page has its own title, description and handle. Structured data is added automatically.

## Meta (Facebook / Instagram) Ads
1. Admin → Settings → Marketing & Ads → **Pixel ID**.
2. Events Manager → Pixel → Settings → Conversions API → **Generate access token**. Put it in `META_CAPI_TOKEN`.
   - Browser and server events are de-duplicated automatically.
3. While testing, use the **Test event code** and check Events Manager → Test events. Remove the code afterwards.
4. **Catalog feed:** Commerce Manager → Catalog → Data source → **Scheduled feed** → `https://desistoreeurope.store/feeds/meta.csv?country=US`. Make one feed per market by changing `country=`.

## Discounts (coupon codes)
Admin → Sales → **Discounts**. Click a row to edit it.

| Option | What it does |
|---|---|
| Type | Percentage, fixed amount (base currency) or free shipping |
| Maximum discount | Caps a percentage code, for example 20% off but at most $15 |
| Minimum order | The products must add up to at least this amount (base currency) |
| Applies to | All products, or only chosen **categories**, **brands** or **products** (paste product links or handles) |
| Only for delivery to | Country codes, for example `US, CA`. Empty = every country |
| Total usage limit | The code stops after this many orders |
| Starts / Ends | The end date counts the whole day |
| First order only | Only customers with **no earlier order**, matched by account, e-mail **or** phone. Bank-transfer orders count too, even before they are paid |
| Once per customer | Each customer (account, e-mail or phone) can use the code once |
| Active | Switch the code on or off |

**How usage is counted:** every order with the code, except unpaid card attempts, failed orders and cancelled orders. The "Used" column shows this live.

**At checkout:** if a code no longer applies (for example a second order with WELCOME10), the order is **not** placed silently without the discount. The customer sees the reason ("This code is for your first order only. Remove the code to continue.") and decides.

Codes can be shared as links: `https://desistoreeurope.store/discount/SAVE10?redirect=/cart` puts the code on the cart.
