# 17 – ShipGlobal API and payment methods per country

## Part 1: ShipGlobal

The store talks to ShipGlobal directly. It does not need 17TRACK for these parcels.

| What | ShipGlobal API | When |
|---|---|---|
| Create the order | `POST /apiv1/order/add` | Automatically when the payment is confirmed, or with the **Send to ShipGlobal** button on the order |
| Tracking | `POST /apiv1/tools/tracking` | Every 1–12 hours (your choice), with **Refresh now**, and when the customer opens the order page (at most every 20 minutes) |
| Cancel | `POST /apiv1/order/cancelRefundOrder` | With the **Cancel at ShipGlobal** button |

### Setup

1. Add the login to Hostinger → Environment variables:
   - `SHIPGLOBAL_EMAIL` = your app.shipglobal.in e-mail
   - `SHIPGLOBAL_PASSWORD` = your ShipGlobal password

   You can also enter them in Admin → Settings → ShipGlobal. The password is never shown again or sent to the browser.
2. Admin → Settings → ShipGlobal:
   1. Press **Save & test login**.
   2. Set **Service** exactly as it appears in your ShipGlobal account (default `Shipglobal Direct`).
   3. Set the default HSN code and GST rate, the default box size and the packaging weight.
   4. Optional: pickup address nickname, CSB-5, high-value confirmation, IOSS (only sent for EU orders).
   5. Under **Send orders to ShipGlobal**, choose either "only when I press the button" or "automatically when the payment is confirmed".
3. On each product:
   - Organization → **Export / shipping**: enter the HSN code and GST rate. If left empty, the defaults are used.
   - Variants table: enter the **Weight g**.

### What is sent

- **Invoice:** `invoice_no` = invoice number (or order number); `order_reference` = order number. If you cancel and send again, both get `-2`, then `-3`, and so on, because ShipGlobal needs them to be unique.
- **Weight:** product weight × quantity + packaging. You can type a different weight on the order.
- **Box:** taken from the settings, and can be changed on the order.
- **Currency:** the order currency if ShipGlobal accepts it (AED, AUD, CAD, EUR, GBP, INR, SAR, USD). Otherwise the base currency is used.
- **Item prices:** what the customer paid. The order discount is spread over the items.
- **Customer:** name, phone (digits only), e-mail, address lines 1–3 (line 3 = company), city, postcode, state, country.
- **Items:** name, quantity, unit price, HSN, GST rate, SKU.

If an HSN code, weight, phone number or address field is missing, the order is not sent. The order screen and the timeline say what is missing.

### Tracking

1. When the ShipGlobal order is created, the shipment shows **Preparing shipment**. The order is not "shipped" yet and the customer gets no message.
2. At the first pick-up scan (SGE_104 and later), the order becomes **Shipped** and the customer gets "on its way".
3. Out for delivery, delivered, missed delivery and delays follow from the SGE codes.

Customers never see "ShipGlobal", "UPS" and similar names; they see "our delivery partner". Staff see the last-mile link (UPS/USPS…) on the shipment.

| SGE codes | Status |
|---|---|
| 001, 002, 101–103 | Preparing shipment (not picked up yet) |
| 104–107, 201–208, 301, 302, 305 | In transit |
| 303 | Out for delivery |
| 304 | Delivered |
| 403, SGERROR_101–103 | Delivery failed |
| 501 | Ready for pickup |
| 401, 402, 502–506, SGERROR_104 | Exception (delayed / problem) |

ShipGlobal times have no time zone. They are read as India time (+05:30); you can change this in the settings.

### Not confirmed yet

The ShipGlobal docs do not show the exact answer of `order/add`. The store looks for the AWB in fields called `awb…` / `tracking…`, or for a number like `SG…`. If no AWB is found, the order is still saved as sent. In that case, add the AWB on the order as a shipment with "Updates come from: Automatic (ShipGlobal API)".

## Part 2: Payment methods per country

Admin → Settings → Payments. Each method has a country list; leave it empty for all countries. At checkout, customers only see the methods allowed for their **delivery** country.

| Method | Works through | Setup |
|---|---|---|
| Card (Apple Pay, Google Pay) | Stripe | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` |
| Klarna | Your Stripe account | Turn Klarna on in Stripe → Settings → Payment methods, then tick "Show Klarna" |
| PayPal | PayPal REST API | `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, `PAYPAL_WEBHOOK_ID` |
| Bank transfer | You confirm the payment in the admin | Text plus countries; optionally also shown next to online methods |

Example: Card for US and CA; Klarna for DE, AT, NL, SE…; PayPal for all countries; bank transfer only for IN.

### PayPal

1. developer.paypal.com → Apps & Credentials → **Live** → create an app → copy the Client ID and Secret.
2. In the same app → Webhooks → add `https://desistoreeurope.store/paypal/webhook` with these events:
   - Checkout order approved
   - Payment capture completed
   - Payment capture denied
   - Payment capture refunded
   - Payment capture reversed

   Copy the **Webhook ID**.
3. Put all three values in Hostinger, then use **Save & test PayPal**.

How a PayPal payment works:

1. The customer is sent to PayPal.
2. When they come back, the store captures the payment and checks the amount and currency. Only then is the order **paid**.
3. If the customer closes the window before coming back, the webhook finishes the payment.
4. Refunds from the admin go back through PayPal. Refunds made in PayPal are copied to the order.

Supported currencies include USD, CAD, AUD, EUR, GBP, CHF, SEK and others. PayPal does not take INR for international payments, so PayPal is hidden for INR.
