# 20. Domain change + where every key comes from

## Change the store domain (e.g. to desistore.eu)
1. Buy the domain. In Hostinger: Websites → your Node app → **Domains** → add `desistore.eu` (+ `www`), turn on **SSL**.
   Keep the old domain connected to the same app – it redirects (301) to the new one.
2. Admin → Settings → General → **Store domain** → type `https://desistore.eu` → **Change domain**.
   - Every link the store makes now uses it: pages, SEO tags, sitemap, Google/Meta feeds, e-mails, invoices, tracking pages, chat, mobile app API.
   - Links to the old domain saved in pages, theme, menus, e-mail templates, products are rewritten.
   - Tick "Also change e-mail addresses" only when `support@desistore.eu` etc. really exist.
3. `.env` → `PUBLIC_URL=https://desistore.eu` → restart (the admin value is used first; this keeps them equal).
4. Outside the store (cannot be changed from the admin):
   - Firebase → Authentication → Settings → Authorized domains → add `desistore.eu`
   - Google Cloud → Credentials → your key → HTTP referrers → `https://desistore.eu/*`
   - Search Console → add property `desistore.eu` → submit `https://desistore.eu/sitemap.xml` → old property: Settings → **Change of address**
   - Meta Commerce Manager / Google Merchant Center → feed URL `https://desistore.eu/feeds/meta.csv?country=DE`
   - Webhooks: Stripe `…/stripe/webhook`, PayPal `…/paypal/webhook`, Cashfree `…/cashfree/webhook`, WhatsApp `…/hooks/whatsapp` → new domain
     (until then the old domain keeps receiving them – webhooks are never redirected)

## .env (Hostinger → Web app → Environment variables) — secrets only
An env value always wins over the same field in the admin.

| Variable | Where to get it |
|---|---|
| `DATABASE_URL` | Hostinger → Databases → MySQL → create DB + user → `mysql://USER:PASSWORD@HOST:3306/DBNAME` |
| `APP_SECRET` | Make it yourself: 40+ random characters (e.g. a password generator). Never change after launch |
| `PUBLIC_URL` | Your domain, `https://desistore.eu` |
| `NODE_ENV` / `PORT` | `production` / what Hostinger shows (usually 3000) |
| `SMTP_HOST/PORT/USER/PASS/FROM` | Hostinger → Emails → your mailbox → Configuration (host `smtp.hostinger.com`, port 465) |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | dashboard.stripe.com → Developers → API keys (secret key) · Webhooks → add endpoint → signing secret |
| `PAYPAL_CLIENT_ID/SECRET/WEBHOOK_ID` | developer.paypal.com → Apps & Credentials → Live app · Webhooks → ID |
| `CASHFREE_APP_ID`, `CASHFREE_SECRET_KEY` | merchant.cashfree.com → Developers → API Keys |
| `META_CAPI_TOKEN` | business.facebook.com → Events Manager → your Pixel → Settings → Conversions API → Generate access token |
| `WHATSAPP_*` | developers.facebook.com → your app → WhatsApp → API setup (phone ID, WABA ID); token from a **System User** in Business settings |
| `TRACK17_KEY` | 17track.net → API (Tracking API) → key |
| `SHIPGLOBAL_EMAIL/PASSWORD` | your app.shipglobal.in login |
| `AI_PROVIDER/AI_API_KEY` | e.g. `gemini` + key from aistudio.google.com, or `openai` / `anthropic` |
| `EXCHANGE_RATE_API_KEY` | optional – exchangerate-api.com → free sign-up → key (removes the footer credit) |
| `APP_API_KEY` | optional – make it yourself; the mobile app sends it as `X-App-Key` |

## Admin (not .env) — public IDs
| Where in admin | What | Where to get it |
|---|---|---|
| Settings → Marketing & Ads | GA4 Measurement ID `G-…` | analytics.google.com → Admin → Data streams → Web → your site |
| Settings → Marketing & Ads | Meta Pixel ID | Events Manager → Data sources → your Pixel |
| Settings → SEO | Search Console verification code | search.google.com/search-console → add property → HTML tag → copy the `content` value |
| Markets → Google Maps card | Google API key | console.cloud.google.com → APIs & Services → enable **Places API, Geocoding API, Geolocation API** → Credentials → API key → restrict to `https://desistore.eu/*` |
| Settings → Login | Firebase web config (apiKey, authDomain, projectId, appId) | console.firebase.google.com → Project settings → Your apps → Web app |
| E-mail templates → Design | Facebook / Instagram page links (also used by the store) | your page URLs |
