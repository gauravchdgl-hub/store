# 18 – Cashfree (UPI, cards, net banking)

Cashfree is an extra payment method next to Stripe, Klarna and PayPal. It is meant for **India (INR)** orders.

## 1. Cashfree dashboard
1. Log in at merchant.cashfree.com → **Developers → API Keys**. Copy **App ID** and **Secret key**.
   - Test keys (`cfsk_ma_test_…`) work only in **Sandbox**, live keys (`cfsk_ma_prod_…`) only in **Production**. The store detects this from the key.
2. **Developers → Webhooks → Add endpoint**: `https://YOUR-DOMAIN/cashfree/webhook`
   Events: *Payment success*, *Payment failed*, *Refund status*.
3. If you use IP whitelisting in Cashfree, allow your Hostinger server IP.

## 2. In the store
**Admin → Settings → Payments → Cashfree**: App ID, Secret key (or set `CASHFREE_APP_ID` / `CASHFREE_SECRET_KEY` in Hostinger → Environment variables), Mode, then press **Save & test Cashfree** – it must say "keys work".

- *Currencies*: empty = **INR only**. Add EUR/USD only if Cashfree enabled international payments for your account.
- *Countries*: empty = all countries (but the customer must be shopping in a currency from the list, so normally only Indian/INR customers see it).

## 3. How it works
1. Customer picks "UPI / Cards / Net banking" → Proceed to Payment → our page `/cashfree/pay` opens Cashfree's secure checkout.
2. After paying, Cashfree sends the customer to `/cashfree/return` and also calls the webhook.
3. Both ask Cashfree directly "is this order PAID?" and compare amount + currency. Only then the order is marked paid (stock, invoice, e-mails, ShipGlobal as usual).
4. Unpaid Cashfree orders expire after 2 hours. **Admin → Orders → open order → Check payment with Cashfree** re-checks any time.
5. **Refund…** on a Cashfree order refunds through Cashfree. Refunds made in the Cashfree dashboard are copied to the order by the webhook.

## 4. Test first
Sandbox keys → place a test order in INR (switch the store to India/INR) → pay with the test UPI/card from Cashfree's docs → order must become **Paid**. Then switch to live keys and set Mode to Production.
