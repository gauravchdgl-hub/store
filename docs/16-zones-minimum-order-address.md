# 16. Zone prices, state tax, minimum order and address suggestions

All four are set in **Admin → Settings → Countries, tax & currency**.

## Price change per country (%)
Each country has a **Price +/- %** column:
- `10` makes every product 10% more expensive in that country (on top of the exchange rate).
- `-5` makes everything 5% cheaper.
- `0` means no change.

The change applies everywhere the customer sees a price: cards, product page, cart, checkout, invoices, Google/Meta feeds and the app API. Shipping fees are **not** changed.

## States / provinces
The card **States / provinces – tax and price change** comes pre-filled with the US states, the Canadian provinces and the Australian states. Pick a country at the top of the card, then set for each state:

| Column | Meaning |
|---|---|
| Tax % | Sales tax / GST-HST for that state. Empty = the country rate. |
| Food tax % | Rate for products with the "Reduced" tax class. Empty = the same as Tax %. |
| Price +/- % | Extra price change for that state, on top of the country change. Example: Canada +10 and Nunavut +5 → 15.5% higher. |
| On | Untick to hide a state you do not ship to |

You can add a state for any other country with **+ Add state / province** (code + name).

> Tax rates are left empty on purpose. Enter the rates your accountant confirms for the states where you must collect tax.

**How customers get the right price**
- **Header → Deliver to:** for countries with states, the drop-down has a **State / Province** picker. Prices on the whole site follow the chosen state.
- **Cart → Shipping to:** a second picker for the state.
- **Checkout:** the State / Province field becomes a required list. The state of the **delivery address** always decides the final price and tax, even if the customer picked another state earlier.

## Minimum order per country
Use the **Min. order** column (base currency; 0 = no minimum).
- The check is made on the product total after discounts. Shipping and tax do not count.
- Below the minimum, the cart shows "The minimum order for Canada is CA$… – add CA$… more", the checkout button is disabled, and the server refuses the order. This also applies to the app and to direct API calls.

## Address suggestions at checkout (Google, like Shopify)
1. **Google Cloud console** (use the same Google account as Firebase if you like):
   1. Choose a project, or create "Desi Store Maps".
   2. **Billing:** link a billing account. Google gives a monthly free credit; small stores usually stay inside it.
   3. **APIs & Services → Library**: enable **Places API (New)** and **Maps JavaScript API**.
   4. **Credentials → Create credentials → API key.** Edit the key:
      - **Website restrictions:** `https://desistoreeurope.store/*` and `https://www.desistoreeurope.store/*`.
      - **API restrictions:** only *Places API (New)* and *Maps JavaScript API*.
2. Admin → Settings → Countries → **Address suggestions at checkout** → paste the key → **Save key**.
3. At checkout, the customer starts typing the street and picks a suggestion. The store then fills in street, apartment, city, state, postcode and country by itself.
   - Suggestions are limited to the chosen country.
   - If the address is in another country you ship to, the checkout switches to that country.

Without a key, the checkout shows the normal address form. Nothing breaks.

> This key is meant to be used in the browser, and it is protected by the website and API restrictions. Do **not** reuse your Firebase key or any server key for it.
