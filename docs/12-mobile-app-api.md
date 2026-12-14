# 12. Mobile app, PWA and API

## Installable app (PWA): works today
The store and the admin can both be **installed** like an app.
- **Android (Chrome):** menu → *Install app*. On phones, the store also shows a "Get the Desi Store app" banner, and the admin has an "Install app" button.
- **iPhone (Safari):** Share → *Add to Home Screen*.

The installed app opens full screen, has the Desi Store icon, and shows an offline page when there is no internet.

### Publishing the PWA on Google Play
1. Go to pwabuilder.com and enter `https://desistoreeurope.store`. Download the **Android package**.
2. In Play Console ($25 one-time fee), create an app with package name `com.desistore.europe` and upload the `.aab` file.
3. Paste the `assetlinks.json` content that PWABuilder gives you into Admin → Settings → Advanced → **Mobile apps**. It is served at `/.well-known/assetlinks.json`, which removes the browser bar from the app.

## Native app (Flutter)
A separate Flutter project, `desi_store_app`, uses the same backend through `/api/v1`. It covers:
- home, categories, search, product pages with options,
- cart, checkout, login (e-mail code, phone OTP, Google),
- orders with tracking and invoices, account, chat,
- Firebase Analytics, Crashlytics and push notifications.

Setup is described in that project's README:
- `flutterfire configure --project=yamuna-desi-stor-1774424214078`
- app icons
- Play Store and App Store release

## App API (`/api/v1`)
`GET /api/v1` lists every endpoint.

| Area | Endpoints |
|---|---|
| Config | `GET /api/v1/config`: store name, currency, countries, payment methods, chat on/off |
| Catalog | `GET /api/v1/home`, `/products`, `/products/:handle`, `/categories`, `/brands`, `/suggest?q=` |
| Account / orders | `GET /api/v1/orders`, `/orders/:number` (signed-in customer) |
| Sign-in, cart, checkout, chat | the same `/api/...` endpoints the website uses |

Headers the app sends:
| Header | Purpose |
|---|---|
| `X-Client: app` | sign-in answers include a `token` |
| `Authorization: Bearer <token>` | signed-in requests |
| `X-Cart-Token: <id>` | the cart (returned by the cart endpoints) |
| `X-Country-Code: US` | currency, tax and shipping country |
| `X-App-Key: <APP_API_KEY>` | only if you set `APP_API_KEY` |

Staff app: `POST /api/admin/login` with `X-Client: app` returns a token. Then call `/api/admin/...` with `Authorization: Bearer <token>` and `X-Requested-With: admin`.
