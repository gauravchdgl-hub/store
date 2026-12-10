// Order + payment statuses, shared by the server, the admin and the storefront.
// Order status = where the order is in fulfilment. Payment status = money (kept separately).
export const ORDER_STATUSES = {
  new: 'New',
  pending: 'Pending payment',
  confirmed: 'Confirmed',
  processing: 'Processing',
  packed: 'Packed',
  shipped: 'Shipped',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  refunded: 'Refunded',
  failed: 'Failed',
};
export const PAYMENT_STATUSES = { pending: 'Pending', paid: 'Paid', failed: 'Failed', refunded: 'Refunded', partially_refunded: 'Partially refunded', cod: 'Cash on delivery' };
// orders that count as a sale (money received or committed)
export const SALE = ['confirmed', 'processing', 'packed', 'shipped', 'out_for_delivery', 'delivered'];
// still to be sent out
export const TO_SHIP = ['confirmed', 'processing', 'packed'];
// on the way
export const IN_TRANSIT = ['shipped', 'out_for_delivery'];
export const OPEN = ['new', 'pending', ...TO_SHIP, ...IN_TRANSIT];
export const CLOSED = ['cancelled', 'refunded', 'failed'];
// progress steps the customer sees
export const STEPS = ['confirmed', 'processing', 'packed', 'shipped', 'out_for_delivery', 'delivered'];
export const sqlList = (a) => `(${a.map((x) => `'${x}'`).join(',')})`;
