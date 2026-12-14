# Desi Store

Desi Store is a complete online store, built for the shop at **https://desistoreeurope.store**. It sells authentic Indian groceries and household products worldwide.

- **Storefront:** React 19, rendered on the server and then hydrated in the browser.
- **Backend:** Node.js 22 (`node:http`, no framework) with MySQL. SQLite is used for local tests.
- **Admin dashboard:** at `/admin`.
- **App API:** `/api/v1`, for the Android and iOS apps.

Everything runs as one Node process: the store, the admin, the payments, the e-mails, the order tracking and the chat.

---

## Documentation

| # | Guide | What it covers |
|---|---|---|
| 1 | [Deploy on Hostinger](docs/01-deploy-hostinger.md) | First install, build settings, updating the live site, backups |
| 2 | [Environment variables](docs/02-environment-variables.md) | Every secret and where to put it |
| 3 | [Customer login (Firebase)](docs/03-login-firebase.md) | E-mail codes, phone OTP and Google sign-in, plus fixes for common errors |
| 4 | [Orders, payments and invoices](docs/04-orders-payments.md) | Order flow, statuses, marking orders paid, refunds, invoices, and which message is sent when |
| 5 | [Shipping and live tracking](docs/05-shipping-tracking.md) | Shipping prices, shipping methods, automatic tracking with 17TRACK, your own tracking app, manual updates |
| 6 | [Notifications](docs/06-notifications.md) | E-mail (SMTP), e-mail templates, WhatsApp Cloud API, SMS (Twilio, Vonage, HTTP), admin alerts |
| 7 | [Products and variants](docs/07-products-variants.md) | Products, options (weight, size, pack, colour…), variants, stock, import |
| 8 | [Theme, pages and design](docs/08-theme-pages.md) | Theme editor, drafts and live preview, pages (Contact, Why Choose Us, Offers…), banners, menus |
| 9 | [Customers and My Account](docs/09-customers-account.md) | Customer profiles, account pages, returns, reviews, wishlist |
| 10 | [Chat, AI assistant and Inbox](docs/10-chat-ai-inbox.md) | Chat bubble, AI providers, talking to a person, WhatsApp inbox |
| 11 | [Analytics, marketing and SEO](docs/11-analytics-marketing-seo.md) | Dashboard, GA4, Meta Pixel and Conversions API, feeds, Search Console |
| 12 | [Mobile app, PWA and API](docs/12-mobile-app-api.md) | Installable app, Play Store, `/api/v1`, Flutter app |
| 13 | [Daily admin guide](docs/13-daily-admin-guide.md) | Step by step: from a new order to delivery |
| 14 | [Troubleshooting](docs/14-troubleshooting.md) | "Customer got nothing", WhatsApp errors, AI errors, sign-in errors, and more |
| 15 | [Production audit](docs/15-production-audit.md) | Security / SEO / tracking audit results, what was fixed, launch checklist |
| 16 | [Zone prices, state tax, minimum order, address suggestions](docs/16-zones-minimum-order-address.md) | Price +/- % per country and state, state tax, minimum order per country, Google address suggestions at checkout |
| 17 | [ShipGlobal API + payment methods per country](docs/17-shipglobal-and-payments.md) | Send orders to ShipGlobal (HSN, weight, address), automatic tracking, cancel; Card / Klarna / PayPal / bank transfer per country |

---

## Quick start

### Run it on your own computer
```bash
npm install
npm run build
npm run dev        # http://localhost:3000 – uses SQLite when DATABASE_URL is empty
```
Open `http://localhost:3000/admin` and create the first admin account.

### Live site (Hostinger)
| Setting | Value |
|---|---|
| Framework preset | **Express** |
| Node version | 22.x |
| Build command | `npm run build` |
| Entry file | `server.js` |
| Output directory | leave empty |

The full steps are in [docs/01-deploy-hostinger.md](docs/01-deploy-hostinger.md).

### Updating the live site
1. Put the changed files in your local project folder (for example `C:\Users\Gaurav\Downloads\yamuna-store`).
2. Push them to GitHub:
   ```powershell
   git pull
   git add -A
   git commit -m "Describe the change"
   git push
   ```
3. Hostinger builds and restarts the app. If auto-deploy is off, press **Redeploy** in hPanel.
4. Press **Ctrl + Shift + R** on the site to load the new version.

> Never commit `.env`, passwords or API keys. Secrets belong in Hostinger → Environment variables (see [guide 2](docs/02-environment-variables.md)).

---

## Main features

**Store**
- Home page built from sections, collections with filters, search with suggestions, and product pages with options (weight, size, pack…).
- Cart and checkout in 40+ countries, with local currency, tax and shipping per country.
- Pages: Contact, Why Choose Us, Offers & Deals, About, Brands, FAQ, Track Order and policy pages.
- Customer accounts: orders, live tracking, invoices, returns, reviews, wishlist, addresses and notification settings.
- Chat bubble with an AI store assistant and hand-over to your team.
- Installable as an app (PWA) on Android and iPhone.

**Admin (`/admin`)**
- Dashboard and analytics: sales, visitors, sources, products, countries and live visitors.
- Orders: 11 order statuses, with payment status kept separate. Also payments, refunds, invoices (PDF), shipments and live tracking.
- Customers: one profile per person, whether they sign in by Google, phone or e-mail.
- Notifications: e-mail, WhatsApp, SMS and admin alerts. Every template can be edited, with live preview.
- Inbox: website chat, WhatsApp messages and contact-form messages.
- Catalog: products with options and variants, categories, brands, reviews and a file library.
- Online store: theme editor with draft → preview → publish, pages and navigation.
- Settings: payments (Stripe), login (Firebase), tracking (17TRACK), SEO, marketing, e-mail, countries / tax / currency, shipping methods, redirects, staff and import.

---

## Project folders
```
server/        Node backend: HTTP server, database, catalog, cart, checkout, orders, payments,
               invoices, notifications, tracking, chat + AI, admin API, app API
src/shop/      React storefront (theme sections and pages)
src/admin/     React admin dashboard
src/shared/    Code used by both server and browser (icons, prices, order statuses, defaults)
public/t/      Theme CSS, pictures and e-mail images
seed/          Starting data: categories, brands, theme section settings, page templates
scripts/       Build, CSV import, reset an admin password
docs/          This documentation
```

## Useful commands
```bash
npm run import -- products_export.csv 1     # import a big Shopify CSV from the command line
npm run admin -- you@email.com NewPass123   # set a new admin password
```
