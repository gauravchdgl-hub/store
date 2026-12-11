# 2. Environment variables (secrets)

Secrets are kept in **Hostinger → Websites → your Web App → Environment variables**. Never put them in the code or on GitHub.

How it works:
- A value set as an environment variable **always wins** over the value typed in the admin.
- The admin then shows "✔ set in environment" instead of the value.
- Secrets are never sent to the browser.

After you add or change a variable, **restart / redeploy** the app.

## Required
| Variable | What it is |
|---|---|
| `DATABASE_URL` | `mysql://USER:PASSWORD@127.0.0.1:3306/u178283279_desistores` |
| `APP_SECRET` | 40+ random characters. Signs the login cookies. Do not change it later, or everybody is logged out. |
| `PUBLIC_URL` | `https://desistoreeurope.store`. Used in e-mails, invoices, sitemaps and feeds. |
| `NODE_ENV` | `production` |

## Payments (Stripe)
| Variable | Where to find it |
|---|---|
| `STRIPE_SECRET_KEY` | Stripe → Developers → API keys → Secret key (`sk_live_…`, or `sk_test_…` for tests) |
| `STRIPE_WEBHOOK_SECRET` | Stripe → Developers → Webhooks → your endpoint → Signing secret (`whsec_…`) |

The publishable key (`pk_…`) is not secret. It goes in Admin → Settings → Payments.

## E-mail (SMTP)
| Variable | Hostinger mail value |
|---|---|
| `SMTP_HOST` | `smtp.hostinger.com` |
| `SMTP_PORT` | `465` |
| `SMTP_USER` | `support@desistoreeurope.store` |
| `SMTP_PASS` | the mailbox password |
| `SMTP_FROM` | `support@desistoreeurope.store` |

## WhatsApp Cloud API
| Variable | Where to find it |
|---|---|
| `WHATSAPP_TOKEN` | A **permanent** System User token (see [guide 6](06-notifications.md#whatsapp-cloud-api)). Temporary tokens stop working after 24 hours. |
| `WHATSAPP_PHONE_ID` | Meta → WhatsApp → API setup → *Phone number ID* |
| `WHATSAPP_WABA_ID` | Meta → WhatsApp → API setup → *WhatsApp Business Account ID* |
| `WHATSAPP_VERIFY_TOKEN` | Any text you choose; type the same text in the Meta webhook settings |
| `WHATSAPP_APP_SECRET` | Meta app → Settings → Basic → App secret (checks that webhooks really come from Meta) |

## SMS
| Variable | Value |
|---|---|
| `SMS_PROVIDER` | `twilio`, `vonage` or `http` |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM` | from the Twilio console |
| `VONAGE_API_KEY`, `VONAGE_API_SECRET`, `VONAGE_FROM` | from the Vonage dashboard |
| `SMS_HTTP_URL`, `SMS_HTTP_TOKEN` | any SMS gateway that accepts a POST (for example an Indian DLT gateway) |

## Order tracking
| Variable | What it is |
|---|---|
| `TRACK17_KEY` | 17TRACK API security key (automatic tracking for 3,000+ couriers) |
| `TRACKING_PUSH_SECRET` | A secret you choose. Your own tracking app sends it when it posts updates to `/hooks/tracking`. |

## Marketing
| Variable | What it is |
|---|---|
| `META_CAPI_TOKEN` | Meta Events Manager → your Pixel → Settings → Conversions API → access token |

## AI chat assistant
| Variable | Value |
|---|---|
| `AI_PROVIDER` | `gemini`, `openai` or `anthropic` |
| `AI_API_KEY` | API key from that provider |
| `AI_MODEL` | optional, for example `gemini-3.5-flash-lite`. Leave empty to use the default model. |
| `AI_BASE_URL` | optional, only for OpenAI-compatible providers |

## Mobile app
| Variable | What it is |
|---|---|
| `APP_API_KEY` | optional. When set, `/api/v1` only answers requests that send the header `X-App-Key: <value>`. |

## Not secret (set in the admin)
- **Firebase web config:** apiKey, authDomain, projectId and appId. These are public by design. They go in Admin → Settings → Login.
- Publishable Stripe key, GA4 measurement ID, Meta Pixel ID, store name, logo, contact details.
