# 4. Orders, payments and invoices

Every order has **two** separate statuses:
- the **order status**: where the parcel is, and
- the **payment status**: whether the money has arrived.

## Order statuses
| Status | Meaning | How it is set |
|---|---|---|
| **New** | Order placed, not paid online (bank transfer / manual) | Automatically at checkout when Stripe is not set up |
| **Pending payment** | The customer is paying on Stripe | Automatically at checkout when Stripe is set up |
| **Confirmed** | Payment received, or the order was accepted | Automatically when paid, or by you |
| **Processing** | You are preparing the order | You |
| **Packed** | Packed and waiting for the courier | You |
| **Shipped** | Handed to the courier | Automatically when you add the first shipment, or by you |
| **Out for delivery** | With the local delivery driver | Automatically from tracking, or by you |
| **Delivered** | Delivered | Automatically when every parcel is delivered, or by you |
| **Cancelled** | Cancelled | You |
| **Refunded** | All money returned | Automatically after a full refund |
| **Failed** | Online payment failed or expired | Automatically from Stripe |

Payment statuses: **Pending · Paid · Failed · Refunded · Partially refunded.**

## The order flow, step by step

### A. Card payment (Stripe set up)
1. The customer pays on Stripe. The order is **Pending payment**. No message is sent yet, because the order is not paid.
2. Stripe tells the store the payment worked, through the webhook or a direct check. The store then:
   - sets the order to **Confirmed + Paid**,
   - reduces stock,
   - creates the invoice number,
   - sends **Order confirmation** (with the PDF invoice) to the customer,
   - sends **New order** to you.
3. You work through Processing → Packed → add a shipment (Shipped) → tracking moves it to Out for delivery → Delivered.

### B. Bank transfer / manual payment (no Stripe)
1. The order is **New**. The customer immediately gets **Order confirmation**, and you get **New order**.
2. Send the customer your bank details, or tell them which payment method to use.
   - The text shown at checkout is in Admin → Settings → Payments → *Manual payment*.
3. When the money is in your bank, open the order → **Payment** → **Record payment**:
   - Type the bank reference, at least 3 characters.
   - **Amount received:** leave it **empty** for the full order total. Only type a number for a part payment. The store rejects an amount that is bigger than the order total.
   - Tick "I checked the payment" and press **Record payment**.
   - The order becomes Paid, the invoice is created, and the customer gets **Payment confirmation**. They do not get a second order confirmation.
4. Continue as in step 3 of flow A.

> **Important:** while Stripe is not set up, customers can place orders **without paying**. For real sales, add your Stripe keys ([guide 2](02-environment-variables.md)), or check every New order for payment before you ship.

## Which message is sent when
| Moment | Customer | You (admin) |
|---|---|---|
| Order placed (manual) or paid (card) | Order confirmation (e-mail, WhatsApp, SMS) | New order e-mail + 🔔 alert |
| Manual payment recorded | Payment confirmation + invoice | 🔔 alert |
| Processing / Packed | E-mail | – |
| Shipped (shipment added) | Shipped, with tracking link (e-mail, WhatsApp, SMS) | – |
| Out for delivery | E-mail, WhatsApp, SMS | – |
| Delivered | E-mail, WhatsApp | – |
| Cancelled | E-mail, WhatsApp | 🔔 alert |
| Refund | Refund confirmation (e-mail, WhatsApp) | – |

- Each message and each channel can be switched on or off in **Admin → Notifications**.
- The wording is set in **E-mail templates** and **Notifications**.
- WhatsApp and SMS are skipped silently while those providers are not set up. They only show as "failed" when you send one by hand.

### Sending a message again
Order → *Messages to the customer* → choose the message → **Send**. The store asks you to confirm first, because this really sends the message again on every channel. Only use it when a customer says they did not receive something.

## Changing the status
Order → **Order status** → choose the next step, or use the big "Mark as …" button.
- "Send the customer a message about this change" is ticked by default.
- **Internal note** is only visible to staff.
- An order cannot go back to New or Pending payment.
- When you cancel a paid order that has not been shipped, the stock goes back automatically.

## Refunds
Order → **Payment** → **Refund**: enter an amount (empty = everything that is left), a reason, and whether to restock.
- **Stripe orders:** the money goes back to the card automatically.
- **Manual orders:** send the money back yourself, then record it here.
- A full refund sets the order to **Refunded**. A part refund sets the payment to **Partially refunded**.

## Invoices
- The invoice number is created when the payment is confirmed: `INV-2026-00001`. The prefix and start number are in Settings.
- Order → **Invoice**: Preview · Print · Download PDF · E-mail to customer · Send on WhatsApp.
- Customers find "View invoice" and "Download PDF" on their order page and in My Account.
- For the logo in the PDF, use a PNG or JPG logo.

## Addresses
- The billing address is the same as the delivery address.
- Addresses show as "street, city, province, ZIP, country". If a customer types the province twice (for example "Ontario Ontario"), it is shown once.

## Order numbers
New orders start with `DS` (Settings → General → *Order number prefix*). Old `YD…` numbers keep working.
