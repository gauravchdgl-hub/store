# 7. Products and variants

## Adding a product
Admin → **Products → Add product**:
- **Title** and **Description**.
- **Media:** upload, choose from the library, or add by URL. The first picture is the main one, and ◀ moves a picture left.
- **Variants & pricing:** see below.
- **Product details**, shown as tabs on the product page: subtitle / pack size, highlights, key points, ingredients, nutrition facts, how to use, specifications.
- **Organization:** status (Active / Draft), category, brand, product type, tags, tax class.
  - Most food uses the **Reduced** tax class.
  - Add the tag `bestseller` to show the "Bestseller" badge.
- **Search engine listing:** title, description, URL handle.
- **◧ Live preview** shows the real product page next to the editor while you type.

## Options and variants
Use options when one product comes in different **weights, sizes, packs, colours, volumes or flavours**.
- A product can have up to **3 options**, for example *Weight* × *Pack*.
- Every combination is one **variant**, with its own price, compare-at price, SKU, barcode, stock and weight.

### Step by step
1. Product → **Variants & pricing**.
2. Press a **Quick add** button, or "+ Other option" for your own name:
   | Quick add | Starts with |
   |---|---|
   | Weight | 100 g, 250 g, 500 g, 1 kg |
   | Pack | Single, Pack of 2, Pack of 3 |
   | Size | S, M, L, XL |
   | Volume | 100 ml, 250 ml, 500 ml, 1 L |
   | Colour | Red, Blue, Green |
   | Flavour | Original, Masala, Mint |
3. Edit the **values**, separated by commas: `500 g, 1 kg, 5 kg`. The chips under the field show what will be created.
4. Press **Create / update variants**. The table gets one row for every combination. For example 3 weights × 3 packs = 9 variants.
   - Rows that already existed **keep** their price, SKU and stock.
   - New rows copy the price of the first variant.
   - Combinations you removed are deleted when you save. The store asks you first.
5. Fill in **Price**, **Compare at** (the old price, for the "% OFF" badge), **SKU**, **Stock** and **Weight (g)** for each row.
   - Delete rows that you do not sell, for example "5 kg / Pack of 3".
6. **Save.**

Prices are in your base currency and **without** tax. Customers see their own currency, with tax added for their country.

### What customers see
- **Product page:** one row of buttons per option (Weight, then Pack…).
  - Each button shows the price it leads to.
  - Sold-out choices are crossed out.
  - Combinations that do not exist are faded.
  - On phones the buttons sit 3 per row.
- **Product cards** (home page, collections, search):
  - **One option** (for example only Weight, up to 6 values): small weight buttons on the card. The price and "Add to Cart" follow the chosen weight.
  - **Two or three options**: the card shows "From $…" and a **Choose options** button that opens the product page.

### Stock
- **Track:** the store counts stock and stops selling at 0.
- **Oversell:** keep selling when stock is 0 (pre-orders).
- Stock goes down when an order is paid, and goes back up when a paid order is cancelled before shipping, or fully refunded with "restock".

## Import
- Admin → Settings → **Import** accepts a Shopify product CSV. Options and variants are imported too.
- For very big files, use the command line: `npm run import -- products_export.csv 1`.

## Bulk actions
In the product list, tick products and use **Active / Draft / Delete**. Use the filters for status, stock (for example *Out of stock*) and category.
