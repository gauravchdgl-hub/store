# 19. Automatic currencies (base USD)

- **Base currency is always USD.** Every price in the admin, reports and invoices totals in base are USD. The setting can no longer be changed.
- **Every European country** is set up with its currency (EUR area incl. Bulgaria, GBP, CHF, SEK, NOK, DKK, PLN, CZK, HUF, RON, ISK, RSD, BAM, MKD, ALL, MDL, UAH, TRY …) – see `EUROPE` in `server/fx.js`. Added once on the first start; switch a country off in Markets and it stays off.
- **Rates update every 12 hours** inside the app (`server/fx.js`). Sources, in order:
  1. ExchangeRate-API with `EXCHANGE_RATE_API_KEY` (if set)
  2. ExchangeRate-API open endpoint (no key – shows "Rates By Exchange Rate API" in the footer, as their terms ask)
  3. Frankfurter / European Central Bank
- **Safety:** a rate is replaced only by a valid new value. A jump of more than 25 % in one step is ignored (old rate kept). If every service fails, the last saved rates stay in use and the job tries again after 1 hour.
- **Several app processes:** only one of them runs the update; the others reload the new rates within 15 minutes.
- **Admin → Markets & Pricing → Currency:** shows last update, source, next update, warnings, and an "Update rates now" button. Rates are read-only.
- **Server cron instead of the built-in job** (optional): set `FX_AUTO=0` and add
  `0 */12 * * *  cd /path/to/store && npm run fx >> fx.log 2>&1`

## Visitor country → currency
Order: country the customer picked → CDN country header (Cloudflare etc.) → **Google Geolocation API** (no pop-up) → browser time zone → primary market.
Google: Markets → Customer country → "Google location detection" (on by default) + the Google key in the Google Maps card.
In Google Cloud enable **Geolocation API** and **Geocoding API** for that key and restrict the key to your domain (HTTP referrers: `https://desistore.eu/*`).
Each visitor's answer is cached on their device for 30 days (about one Google call per new visitor).

## Mobile app
- `GET /api/v1/currencies` → base, live rates, country→currency map, last update.
- `GET /api/v1/config` → the visitor's currency incl. `rate` and `updated_at`.
- Send `X-Country-Code: DE` (from the phone's location / SIM) and every price in the API comes back in that country's currency.
