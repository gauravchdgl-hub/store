# 13. Daily admin guide

A simple routine for every day.

## Morning check (5 minutes)
1. **Dashboard:** look at yesterday's orders and earnings, and the "things to do" cards.
2. 🔔 **Bell:** new orders, payments, returns, contact messages and chats.
3. **Inbox → Waiting for team:** reply to chats where customers asked for a person.
4. **Tracking → Needs attention:** parcels that are delayed or had a failed delivery.

## A new order, from start to finish
1. **Orders → (order)**. Check the items, the address and the **payment status**.
   - **Paid:** go to step 2.
   - **Pending / New (bank transfer):** wait for the money. Then **Payment → Record payment**: bank reference, amount empty, tick the box. See [guide 4](04-orders-payments.md#b-bank-transfer--manual-payment-no-stripe).
2. **Mark as Processing** while you collect the products. The customer gets an e-mail.
3. **Mark as Packed** when the box is ready.
4. **Shipments → Add shipment:** logistics partner + AWB number + *Automatic (17TRACK)*. The order becomes **Shipped**, and the customer gets the tracking link by e-mail, WhatsApp and SMS.
5. With 17TRACK, nothing else is needed: Out for delivery and **Delivered** happen by themselves. Without 17TRACK, add updates by hand (*Add an update by hand*), and mark the order Delivered at the end.

## Customer wants to cancel
- **Not shipped yet:** set the status to **Cancelled** (stock goes back), then **Payment → Refund**.
- **Already shipped:** wait for delivery and handle it as a return.

## Return request
Order → **Returns** → Approve, and tell the customer how to send it back → **Received** when it arrives → **Payment → Refund** → set the return to **Refunded**.

## Adding stock or new products
- **Products → (product) → Variants:** change **Stock** and save.
- **Products → Add product.** For weights, sizes or packs, use **Quick add** and **Create / update variants**. See [guide 7](07-products-variants.md).

## Changing the website
- Banners, home page sections, header and footer: **Theme editor**. Edit, preview, then **Publish**.
- Text pages (policies): **Pages**.
- Offers and coupons: create the codes in **Discounts**, then edit Coupon Zone on the Offers page.

## Weekly
- **Analytics:** best sources, best products, countries.
- **Products → Out of stock:** re-order or hide.
- **Reviews:** publish new reviews.
- Back up the database (hPanel → phpMyAdmin → Export), or check that Hostinger's automatic backups are on.
