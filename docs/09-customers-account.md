# 9. Customers and My Account

## One profile per person
Google, e-mail code and mobile code all lead to the **same** customer. Profiles are matched by Firebase user id → verified phone → verified e-mail. When a signed-in customer adds a phone number, it is linked to the same profile. No duplicates are created.

## Admin → Customers → (customer)
- Name, e-mail (✔ verified), phone (✔ verified), country.
- Shipping and billing addresses.
- Sign-in methods, registration date, last sign-in and last activity.
- Orders, total spent, wishlist, reviews, returns, refunds.
- Chats and contact messages, marketing consent, notes and tags.
- **Send e-mail** to the customer.

## My Account (`/account`)
| Page | What customers can do |
|---|---|
| Dashboard | Latest orders, live tracking of the newest parcel, quick links |
| My Orders | Search and filter. On each order: items, totals, address, live tracking, invoice (PDF), **Buy again**, **Request a return**, Get help |
| Track Order | Track any order by number |
| Addresses | Add, edit, delete, set default. Used at checkout. The first order's address is saved automatically. |
| Returns | Requests and their status |
| My Wishlist | Saved products (kept on the account, so they show on every device) |
| My Reviews | Review delivered products. Reviews appear after you approve them in Admin → Reviews. |
| Payments | Payment and refund history. Cards are never stored. |
| Notifications & Security | WhatsApp, SMS and offer e-mails on/off. Sign out on all devices. |
| Help Center | FAQ, chat, track order, returns, contact |

## Returns
- Customers can ask for a return within **N days** of delivery: Settings → `returns_days`, default 7. Set it to 0 to switch returns off.
- The request appears on the order (Admin → Orders → order → *Returns*). Set it to: Approve → Received → Refunded, or Not accepted, with a message.
  - The customer is e-mailed each time.
- Refund the money with **Payment → Refund** ([guide 4](04-orders-payments.md#refunds)).

## Reviews
- Admin → Catalog → **Reviews**: Publish / Hide / Delete.
- Published reviews update the product's stars.
