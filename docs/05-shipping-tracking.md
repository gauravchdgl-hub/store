# 5. Shipping and live tracking

## Shipping prices
There are two ways to price shipping.

1. **Per country** (simple): Admin → Settings → **Countries, tax & currency** → each country has a shipping fee and a "free over" amount.
2. **Shipping methods** (more control): Admin → Settings → **Shipping methods**.
   - Create methods such as *Standard* and *Express*.
   - For each method, set the countries (`*` = all), a fixed price, a price per kg (from the variant weight), "free over", and the delivery days.
   - The customer picks a method at checkout, and its name is saved on the order.
   - When no method exists, the per-country fee is used.

Give every variant a **weight in grams** (Products → Variants → *Weight (g)*) so the per-kg prices are correct.

## How tracking works
Each order can have **one or more shipments** (parcels), each with its own logistics partner and tracking (AWB) number.
- Customers only ever see **your** tracking page. Courier names are removed from the updates and replaced with "our delivery partner".
- When the first shipment is added, the order becomes **Shipped**. When every parcel is delivered, the order becomes **Delivered** automatically.

Each shipment gets its updates from one of three sources:

| Source | When to use it | Updates are |
|---|---|---|
| **Automatic (17TRACK)** | DHL, FedEx, UPS, USPS, Canada Post, Royal Mail, Aramex, India Post, DTDC… (3,000+ couriers) | **Automatic**: 17TRACK pushes every change to the store, and the store also checks every few hours |
| **Your own app (webhook)** | Your ShipGlobal tracking app, or any system that can send JSON | Automatic, sent by your app |
| **Manual** | Couriers without online tracking | Typed by you in the admin |

### Make tracking automatic (17TRACK)
**Without the 17TRACK key, an "Automatic (17TRACK)" shipment never changes.** That is why your test order stayed at "Shipping label created".

1. Create an account at **17track.net → API** and copy the **Security key**.
2. Put it in Hostinger → Environment variables as `TRACK17_KEY`, or in Admin → Settings → **Tracking**. Then restart.
3. In the 17TRACK dashboard → **Webhook**, set the URL to `https://desistoreeurope.store/hooks/17track` and save.
4. Admin → Settings → Tracking:
   - **Back-up check:** every 3, 6 or 12 hours, for parcels without news.
   - **Logistics partners:** the list is only visible to staff.
   - Choose which tracking e-mails to send.
5. Shipments that were added before the key existed are registered automatically on the next check. To do it straight away, open **Admin → Tracking** and press **Check all now**.

From then on: add a shipment with the AWB number, and every scan appears on the customer's tracking page by itself. Customers also get e-mails for Shipped, Out for delivery, Delivered, Delivery failed and Delay.

### Your own tracking app (webhook)
1. Admin → Settings → Tracking → set a long random **push secret**, or use the env var `TRACKING_PUSH_SECRET`.
2. Your app sends:
```http
POST https://desistoreeurope.store/hooks/tracking
Authorization: Bearer <push secret>
Content-Type: application/json

{ "order": "DS12AB34", "number": "AWB123", "carrier": "shipglobal",
  "status": "in_transit", "eta": "2026-12-20",
  "events": [{ "time": "2026-12-12T10:00:00Z", "description": "Departed origin hub", "location": "Delhi" }] }
```
- The first message with `order` creates the shipment. After that, `number` alone is enough.
- Allowed `status` values: `info_received`, `in_transit`, `out_for_delivery`, `available_for_pickup`, `delivery_failed`, `delivered`, `exception`.

### Sending tracking changes to another system
Settings → Tracking → **Send every tracking change to**: add a URL, for example your WhatsApp bot.
- Every change is posted as JSON: `shipment.shipped`, `shipment.out_for_delivery`, `shipment.delivered`…
- The `X-Signature` header holds HMAC-SHA256 of the body with your push secret.

## Daily use
1. Open the order → **Shipments** → **Add shipment**.
2. Choose the logistics partner and enter the AWB number.
3. Under "Updates come from", choose **Automatic (17TRACK)** if the key is set, otherwise **Manual**.
4. Press **Add shipment**. The order becomes Shipped and the customer gets the e-mail with the tracking link.
5. **Manual shipments only:** use **Add an update by hand** (status, what happened, place, time). Customers see this text on their tracking page.
6. **Admin → Tracking** lists every active parcel, with "Out for delivery" and "Needs attention" (delays, failed deliveries).

Customers follow their parcel on:
- the order page,
- My Account → Orders, and
- **Track Order** (`/pages/track-order`, with order number + e-mail).

Each place shows a progress bar, the expected date, every update and a Refresh button.
