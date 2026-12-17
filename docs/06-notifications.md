# 6. Notifications: e-mail, WhatsApp, SMS and admin alerts

Two admin pages control what is sent and what it says:
- **Admin → Notifications:** every event (order confirmation, shipped, delivered, refund, OTP, contact form…) × every channel (E-mail, WhatsApp, SMS, Admin alert), each with an on/off switch. It also holds the sent log and the provider status.
- **Admin → E-mail templates:** the designed e-mails. Each one has subject, heading, ribbon, message, button, icon and blocks, a live preview (desktop/mobile, with a real order), an on/off switch and "Send test".

Variables can be clicked into any text: `{{customer_name}} {{first_name}} {{order_number}} {{order_date}} {{order_status}} {{tracking_number}} {{tracking_url}} {{subtotal}} {{discount}} {{shipping}} {{tax}} {{total}} {{currency}} {{shipping_address}} {{store_name}} {{store_url}}` …

**Sent log:** every message is listed as **sent** or **failed**, with the reason. The order page shows the same list under *Messages to the customer*.

## E-mail (SMTP)
1. Hostinger → Emails → create `support@desistoreeurope.store`.
2. Set the environment variables:
   - `SMTP_HOST=smtp.hostinger.com`
   - `SMTP_PORT=465`
   - `SMTP_USER=support@desistoreeurope.store`
   - `SMTP_PASS=…`
   - `SMTP_FROM=support@desistoreeurope.store`
3. Restart, then Admin → Settings → E-mail → **Send test e-mail**.
4. To reach inboxes instead of spam, add these DNS records for your domain in hPanel → Domains → DNS:
   - **SPF:** Hostinger shows the value under Emails → *Connect domain*.
   - **DKIM:** turn it on in Hostinger Emails.
   - **DMARC:** `_dmarc` TXT `v=DMARC1; p=none; rua=mailto:support@desistoreeurope.store`.
5. Admin e-mails (new orders, chats, returns) go to the address in **E-mail templates → Header, footer & contact → Admin alerts go to**.

## WhatsApp Cloud API
You need a Meta Business account, a Meta app with the WhatsApp product, and a phone number registered for the WhatsApp Business Platform.

### 1. Get a permanent token (fixes "WhatsApp: Authentication Error")
The token on Meta → WhatsApp → *API setup* is **temporary and stops working after 24 hours**. After that, every message fails with *Authentication Error*. Use a permanent token instead:
1. business.facebook.com → **Business settings → Users → System users → Add**. Give it a name, role **Admin**.
2. Select the system user → **Add assets** → Apps → your app → **Full control**. Also add your WhatsApp account with full control.
3. **Generate new token**:
   - App: your app.
   - Expiry: **Never**.
   - Permissions: `whatsapp_business_messaging` and `whatsapp_business_management`.
4. Copy the token into Hostinger as `WHATSAPP_TOKEN`, then restart.

### 2. Other values
| Variable | Where |
|---|---|
| `WHATSAPP_PHONE_ID` | WhatsApp → API setup → Phone number ID |
| `WHATSAPP_WABA_ID` | WhatsApp → API setup → WhatsApp Business Account ID |
| `WHATSAPP_VERIFY_TOKEN` | any text you choose |
| `WHATSAPP_APP_SECRET` | App → Settings → Basic → App secret |

### 3. Templates (needed for order messages)
WhatsApp only lets a business start a conversation with an **approved template**.
1. Meta → WhatsApp Manager → **Message templates → Create**.
   - Category **Utility**. Use the same text as in Admin → Notifications, with `{{1}}`, `{{2}}` … in place of the variables.
2. Wait for approval. This usually takes minutes.
3. Admin → Notifications → the event → WhatsApp → **Edit** → enter the template name and language.

Inside 24 hours after a customer writes to you, normal text replies work without a template. That is how the Inbox works.

### 4. Incoming messages (Inbox)
Meta → WhatsApp → Configuration → **Webhook**:
- URL: `https://desistoreeurope.store/hooks/whatsapp`
- Verify token: your `WHATSAPP_VERIFY_TOKEN`
- Subscribe to **messages**.

### Error messages you may see
| Error | Fix |
|---|---|
| *Authentication Error* / code 190 | Token expired → create the permanent token (step 1) |
| Recipient not in allowed list (131030) | The test number only sends to numbers you added under API setup → add the number, or go live with your real number |
| Re-engagement / 24 hours (131047) | Use an approved template for this message |
| Template does not exist (132001) | Name or language does not match the approved template |

## SMS
Choose one provider and set the environment variables ([guide 2](02-environment-variables.md#sms)):
- **Twilio:** international, simple. Buy a number that can send to your countries.
- **Vonage:** international.
- **HTTP:** any SMS gateway with an HTTP API. The store sends a POST with the number and the text.

While no SMS provider is set up, SMS messages are simply skipped. They are not shown as errors any more.

## Admin alerts
- 🔔 in the top bar shows new orders, payments, returns, contact messages and chats waiting for a person.
- The same alerts are also e-mailed to the "Admin alerts go to" address.

## Customers decide
In My Account → **Notifications & Security**, customers can switch off WhatsApp and SMS updates. Order e-mails are always sent.
