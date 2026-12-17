# 15. Production audit – December 2026

## How the audit was done
- The code was read flow by flow.
- The important flows were **actually run** against a local copy of the server, using two test customers (Alice and Bob) and an admin. Each test used real API calls, the same calls an attacker could send.
- Two automated test scripts were used:
  - **security:** 31 checks,
  - **order + tracking end-to-end:** 24 checks.
- Pages were checked at 390 px (phone) and 1300–1400 px (desktop).

What could **not** be tested here, because this test environment has no internet access to the providers:
- real SMS through Firebase,
- real e-mail delivery,
- real WhatsApp delivery,
- the live 17TRACK API (the webhook was tested with correctly signed test events),
- Stripe,
- MySQL (tests ran on SQLite; both use the same schema code).

These must be checked once on the live site (see "Before launch").

## Result

| Area | Result | Note |
|---|---|---|
| **PROJECT STATUS** | **NOT READY** for a public repository · **READY** for production deploy after the "Before launch" list | Code fixes are done; the open items are accounts and keys only you can set |
| SECURITY | PASS | 31/31 attack tests pass after the fixes below |
| AUTHENTICATION | PASS | OTP hashed, 10-minute expiry, 5 tries, rate limits; password sign-up removed (it was an account-takeover hole) |
| CUSTOMER ACCOUNT | PASS | Every customer API is scoped to the signed-in customer |
| ORDER CREATION | PASS | Totals, items, customer, statuses checked; double submit now returns the same order |
| ORDER DETAILS | PASS | All data comes from the database |
| ORDER STATUS | PASS | History kept, with source (staff / customer / payment / tracking) |
| CUSTOMER MESSAGES | PASS | Contact details always come from the order itself |
| WHATSAPP | **FAIL (setup)** | Code is ready. The live token has expired → needs a permanent token and the app secret |
| SHIPPING | PASS | Carrier-independent: many partners, many parcels per order |
| TRACKING | PASS | Fixed a bug that stopped every shipping message (see bug 1) |
| 17TRACK READINESS | PASS (code) | Signed webhook, duplicates ignored, wrong numbers ignored. Needs `TRACK17_KEY` |
| MANUAL TRACKING | PASS | Status, event, place, time, link, shipped / ETA / delivered dates |
| ADMIN | PASS | Every admin API needs an admin session, a custom header and the same origin |
| CUSTOMER BLOCKING | PASS | New: Active / Blocked / Disabled, enforced on the server |
| DATABASE | PASS | Indexed; automatic migrations; new tables `shipment_events` and status columns |
| API SECURITY | PASS | No object-level access to other customers' data |
| SEO | PASS | Unique titles and descriptions, canonical URLs, one H1, OG tags, noindex on private pages |
| SITEMAP | PASS | Dynamic index plus parts; only public canonical URLs |
| ROBOTS.TXT | PASS | Blocks admin, api, cart, checkout, account, orders, search, filter URLs; points to the sitemap |
| STRUCTURED DATA | PASS | Organization, WebSite + SearchAction, Product + Offer, BreadcrumbList. Stars only from verified reviews |
| GOOGLE SEARCH CONSOLE READINESS | PASS | Verification field in Admin → Settings → SEO |
| SSL/HTTPS | PASS | Secure cookies, HSTS, www → main domain; turn on Hostinger "Force HTTPS" |
| PERFORMANCE | PASS (with notes) | Server pages in 4–11 ms; page HTML is 18–25 KB gzipped; theme CSS is large (see "Improve later") |
| MOBILE | PASS | No horizontal scroll on store, account or admin pages |
| PRODUCTION BUILD | PASS | `npm run build` with no errors |
| GIT/GITHUB SECURITY | **FAIL (until you finish the steps below)** | No secrets in the current code. Git history must be scanned on your PC, and keys shared earlier must be rotated |

## Security issues found and fixed
1. **Account takeover (critical).** The old `POST /api/account/register` set a password on **any** existing account by e-mail address, without proving the address. It then signed the attacker in and attached that e-mail's orders to them.
   - Password sign-up and password login are now switched off (HTTP 410).
   - All old customer passwords are cleared once, so customers sign in with one-time codes only.
2. **Fake WhatsApp webhooks.** Without `WHATSAPP_APP_SECRET`, anyone could post fake "customer messages". The bot then answered real phone numbers.
   - Unsigned webhooks are now refused.
3. **Admin origin check.** A look-alike domain (for example `evil-desistoreeurope.store`) passed the "same site" test.
   - It now has to be exactly your domain.
4. **17TRACK events.** An event can now only change the shipment whose tracking number it carries.
5. **Security headers** on every response: `nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `Strict-Transport-Security` on HTTPS. www → main domain redirect.
6. **Fake-looking ratings.** Google star ratings came from review lines typed in by staff. Now only approved customer reviews count.

## Bugs found and fixed
1. **No shipping messages were ever sent (critical).**
   - In `tracking.js`, an option called `notify` had the same name as the function that sends messages.
   - Every "Shipped / Out for delivery / Delivered" message crashed with `notify is not a function`.
   - This is why customers got nothing after shipping. Fixed and tested: each step now creates its message.
2. **"Automatic (17TRACK)" without a key** froze shipments at "label created". Such shipments now become *Manual*, and a note is added to the order.
3. **Duplicate orders:** a double click or network retry could create two orders. Fixed with a per-cart lock plus "same order again" for 2 minutes.
4. **Product pages without a description** had no meta description. One is now generated per product.
5. **Relative image URLs** in Open Graph tags and Product schema are now absolute.
6. From the earlier rounds:
   - payment amount above the order total is blocked,
   - duplicate order confirmation removed,
   - "Ontario Ontario" address shown once,
   - unset SMS/WhatsApp channels skipped silently.

## Added
- **Customer blocking:** Admin → Customers → filter by status.
  - Customer page → **Account status**: Block / Unblock / Disable, with a reason.
  - When blocked: every session ends at once, a valid OTP is refused, and every customer API answers "signed out". Checkout is refused, also as a guest with the same e-mail or phone. Orders are kept.
- **Order history source:** each timeline entry shows whether it came from staff, the customer, the payment or tracking.
- **Tracking audit table** `shipment_events`: status, description, location, time, provider and a unique reference. A webhook sent twice is stored once.
- **Manual tracking fields:** tracking link (https only), shipped date, expected delivery, delivered date. A manual update can also set the ETA.
- **WhatsApp delivery reports:** "delivered", "read" and "failed" (with the reason) update the message log.
- `.env.example` with placeholders for every variable; a stricter `.gitignore` (env files, databases, keys, service-account JSON, build output).

## Simple explanation of how it works

1. **Order system.** The order (`orders`) is separate from the items (`order_items`), the money (`payments`), the parcels (`shipments` + `shipment_events`), the history (`order_events`) and the messages (`notify_log`).
2. **Creating an order.**
   - Cart → `POST /api/checkout`.
   - The server recalculates all prices, tax and shipping itself, so prices from the browser are never trusted.
   - It saves the order and items in one transaction and gives it a number like `DS…` plus a secret 32-character link token.
3. **Customer ↔ order.**
   - Signed in: `customer_id` is taken from the session cookie, never from the request.
   - Guest: e-mail and phone from the checkout form. When that person later signs in with a verified code, guest orders with the same e-mail are linked.
4. **Name and phone for messages.** They come from the order row itself (e-mail, phone, delivery address name). This is why a message can never go to another customer.
5. **Sending messages.** `notify(event, { order })` picks the channels switched on in Admin → Notifications (e-mail, WhatsApp, SMS, admin).
   - It fills the template with that order's data and sends it.
   - Each try is logged with its status and error.
   - It runs in the background: a failed message never breaks or rolls back the order.
6. **Status updates.** Admin → order → status → saved in `orders.status` + a new `order_events` row (history is never overwritten) → customer message.
7. **Order Details page** (`/orders/<token>` and My Account) is built by the server from the database on every visit. It shows status, items, totals, payment and parcels with all events.
8. **Tracking storage.** One `shipments` row per parcel:
   - carrier, carrier code, number, source, status, sub-status, ETA, link, shipped / delivered dates, last check,
   - a merged event list for fast display,
   - plus every event once in `shipment_events`.
9. **17TRACK integration.** Adding a shipment registers the number with 17TRACK (carrier code from the partner list, or auto-detect).
10. **Automatic updates.** Yes. 17TRACK calls `https://desistoreeurope.store/hooks/17track` on every change, signed with your key. The store also checks every 3, 6 or 12 hours in case a webhook is late or lost.
11. **API → database.** Webhook → check signature → find the shipment by tracking number → merge new events (duplicates skipped) → update status and ETA.
12. **Events → Order Details.** After the shipment is saved, the order status follows the parcels (all delivered → Delivered). The customer page shows it on the next load or when they press Refresh.
13. **Customer notifications** fire once per step per parcel (`shipments.notified`): shipped, out for delivery, delivered, failed delivery, delay.
14. **Manual tracking** writes the same fields and events through Admin → order → Shipments, so it works with no API at all.
15. **Another shipping company.**
   - With 17TRACK coverage: add it under Settings → Tracking → Logistics partners (name, tracking link, 17TRACK carrier code). No code changes.
   - Without it: their system can post to `/hooks/tracking` with your push secret.
16. **Blocking** is checked on the server at sign-in, on every request with a session, and at checkout.
17. **Admin authorization.** A separate admin session cookie (`asid`, HttpOnly, Secure, SameSite=Lax) plus the `X-Requested-With: admin` header plus an exact origin match. Customer tokens never work on `/api/admin`. Roles: owner (everything) and staff (everything except staff management).
18. **SEO** is built on the server: title, description, canonical URL, OG/Twitter tags and JSON-LD per page. Private pages are `noindex`.
19. **sitemap.xml** is an index of `sitemap-pages`, `sitemap-collections`, `sitemap-brands` and `sitemap-products-N`. It is built live from the database, so new products appear automatically.
20. **robots.txt** allows everything public, blocks private and filter URLs, and lists the sitemap.
21. **Search Console:** add the property for `https://desistoreeurope.store` → copy the HTML-tag code into Admin → Settings → SEO → verify → submit `sitemap.xml`.
22. **HTTPS:** Hostinger's free SSL plus **Force HTTPS** in hPanel. In production the app adds HSTS and Secure cookies. Set `FORCE_HTTPS=1` only if Hostinger's redirect is off.

## Before launch – your list
1. **Rotate every secret that was ever pasted in a chat, e-mail or commit.** This includes the GitHub personal access token shared earlier.
   - GitHub → Settings → Developer settings → Tokens → **Delete**.
   - Create new keys for Stripe, SMTP, WhatsApp and AI if they were ever shared.
2. **Scan the Git history on your PC** before making the repository public:
   ```powershell
   winget install gitleaks
   cd C:\Users\Gaurav\Downloads\yamuna-store
   gitleaks detect --source . --log-opts="--all" -v
   ```
   If it finds anything:
   - rotate that key first,
   - then remove it from history with `git filter-repo` (or BFG),
   - then `git push --force` once.

   **Safest option:** keep this repository private, and for a public version create a **new** repository from a clean copy, without history.
3. Remove the build output from Git (it is in `.gitignore` now): `git rm -r --cached dist public/build`, then commit.
4. Hostinger environment variables:
   - `APP_SECRET`, `PUBLIC_URL`, `DATABASE_URL`, `SMTP_*`,
   - **`STRIPE_SECRET_KEY` + `STRIPE_WEBHOOK_SECRET`** (without them customers can order without paying),
   - **`TRACK17_KEY`**,
   - **`WHATSAPP_TOKEN` (permanent) + `WHATSAPP_APP_SECRET`**.
5. hPanel → SSL → **Force HTTPS** on.
6. 17TRACK dashboard → webhook URL `https://desistoreeurope.store/hooks/17track`.
7. Test once on the live site, with your own e-mail and phone:
   - sign in with an e-mail code and a phone code,
   - place an order,
   - add a shipment,
   - check that the e-mail, WhatsApp and tracking updates arrive.
8. Search Console: verify and submit the sitemap.

## Improve later (not blocking launch)
- **Theme CSS** is 107 KB gzipped and loads before the page shows. Splitting the CSS per page would improve LCP on slow phones.
- **Content-Security-Policy header:** needs the inline scripts (GA4, Pixel) moved out first.
- **Automatic retry** for failed WhatsApp/SMS. Today failures are logged and you press "Send again".
- **Staff roles with finer permissions,** for example packing staff who cannot refund.
- **Run Lighthouse / PageSpeed Insights** on the live site for real Core Web Vitals.
