# 14. Troubleshooting

## "The customer bought something but got nothing"
Open the order → **Messages to the customer**. Every message is listed there as *sent* or *failed*, with the reason.

| What you see | Cause | Fix |
|---|---|---|
| E-mail **sent**, but the customer cannot find it | Spam folder, or missing SPF/DKIM | Ask them to check spam. Add SPF, DKIM and DMARC ([guide 6](06-notifications.md#e-mail-smtp)). |
| E-mail **failed – SMTP is not set up** | No SMTP settings | Set the `SMTP_*` variables and restart |
| WhatsApp **Authentication Error** | Temporary WhatsApp token expired (they last 24 hours) | Create a **permanent System User token** ([guide 6](06-notifications.md#1-get-a-permanent-token-fixes-whatsapp-authentication-error)) |
| WhatsApp **re-engagement / template** error | Order messages need an approved template | Create and link templates ([guide 6](06-notifications.md#3-templates-needed-for-order-messages)) |
| SMS **No SMS provider set up** | No SMS provider | Set one up, or ignore it. SMS is skipped silently from now on. |
| No messages at all | Card order not paid yet (Pending payment) | Nothing is sent until Stripe confirms the payment |

Also check **Admin → Notifications**: is the event switched on for that channel?

## Shipment stays at "Shipping label created"
The shipment is set to **Automatic (17TRACK)**, but the 17TRACK key is missing. Add `TRACK17_KEY` and the webhook ([guide 5](05-shipping-tracking.md#make-tracking-automatic-17track)), then press **Tracking → Check all now**. Or switch the shipment to **Manual** and add updates yourself.

## "Received" shows a huge amount (for example CAD 31,312 on a CAD 36.56 order)
A wrong number was typed in **Amount received** while recording a manual payment. The store now blocks amounts above the order total. Leave the field empty for the full total.

For an old order that already has a wrong amount, the order is already Refunded. To keep your books clean, add an internal note on the order.

## AI test fails
Admin → Inbox → Chat & AI settings → **Save & test AI** now shows the real reason:
| Message | Fix |
|---|---|
| `API key not valid` | Copy the key again from the provider (no spaces). `AI_API_KEY` in Hostinger wins over the admin field. |
| `model "…" not found` | Wrong model name. Leave **Model** empty to use the default. |
| `quota` / `rate limit` / `billing` | Add billing on the provider, or wait a minute |
| `could not reach the AI provider` | Network problem on the server. Try again. |
| `empty text` | Wrong or unsupported model. Clear the Model field. |

## Google / mobile sign-in error on the website
Open the browser console (F12 → Console) and find the `[Firebase sign-in]` line. The codes and fixes are in [guide 3](03-login-firebase.md#errors-and-what-they-mean). The most common one is `auth/operation-not-allowed`: Google or Phone is not enabled in the Firebase project whose keys are in Admin → Settings → Login.

## "Something went wrong – check the server log"
Hostinger → your Web App → **Logs** (runtime logs) shows the exact error. Send that line to your developer.

## Changes do not show on the site
1. Did `git push` work? Check GitHub.
2. Did Hostinger build? Check the deploy log, and press Redeploy if needed.
3. Hard-refresh with **Ctrl + Shift + R**.
4. On a phone with the installed app: close the app completely and open it again. The service worker loads the new version.

## `git push` rejected
See [guide 1](01-deploy-hostinger.md#if-git-push-is-rejected). Never force-push.

## Forgot the admin password
On the server, or on your PC with the same `DATABASE_URL`, run:
```bash
npm run admin -- you@email.com NewPassword123
```
