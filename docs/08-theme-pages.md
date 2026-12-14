# 8. Theme, pages and design

## Theme editor (Admin → Online store → Theme editor)
- Edit the **Home page**, **Header**, **Footer**, **Product page** and **Category page**, section by section: banners, product rows, categories, brands, features, newsletter…
- **Logo, colours & store info:** logo, favicon, brand colours, contact details, social links.

### Draft → Preview → Publish
1. Every change goes into a **draft** first. The preview on the right shows it, and only you can see it.
2. **Publish** makes it live for customers.
3. **Reset** throws the draft away.

Products, brands, categories and pages also have a **◧ Live preview** button. There, **Save** publishes straight away.

On the store, `?preview=1` shows drafts, but only to a signed-in admin. A "Preview" bar appears at the bottom; **Exit** closes it.

## Pages (Admin → Online store → Pages)
A page has one of two layouts:
- **Text page:** a title and rich text. Used for Privacy Policy, Terms, Refund Policy and Shipping Policy. The page shows the policy banner with your title on it.
- **Sections:** built like the home page.

| Page | URL | Sections |
|---|---|---|
| Contact Us | `/pages/contact` | Banner · Get in Touch (address, e-mail, phone/WhatsApp, hours) · Send Us a Message form (subject list) · Why Contact Us · help cards |
| Why Choose Us | `/pages/why-choose-us` | World banner · 8 feature cards · highlights · trust numbers (customers, rating, countries) · "Taste of India" banner · trust bar |
| Offers & Deals | `/pages/offers` | Showcase banner · offer hero · Coupon Zone · Top Deals with countdown · offer categories · promo banners · brands · FAQ · newsletter |
| About Us | `/pages/about-us` | Story, values, categories, reviews, brands |
| Brands | `/pages/brands` | All brands A–Z |
| FAQs | `/pages/faqs` | Questions and answers |
| Track Order | `/pages/track-order` | Order number + e-mail → live tracking |

Notes:
- The header **Offers** button opens `/pages/offers`. To use another page, change the link in Theme editor → Header.
- **Coupon Zone:** "Apply now" puts the code on the customer's cart (`/discount/CODE`) and opens the cart. The codes must exist in **Admin → Discounts**.
- **Top Deals:** shows products that have a compare-at price (on sale). If there are fewer than 4, it shows bestsellers instead.
- The `[countries]` placeholder in texts becomes the countries you ship to, for example "USA, Canada & UK". With more than four countries it becomes "USA, Canada, UK & more".
- The Contact form sends the message to Admin → Inbox → *Contact form* and to your e-mail. The customer gets an automatic reply.

## Navigation
Admin → Online store → **Navigation** holds the main menu, the mega menu categories and the footer menus.

## Page banners
Collection, cart, account, brand, about, FAQ and policy pages use banner pictures from `public/t/` (`yd-pbg-*.webp`). Upload new ones with the same size to replace them.

## Mobile
The theme is built mobile-first. On phones:
- the bottom bar has Home · Categories · Offers · Account,
- the WhatsApp button floats on the right,
- the mega menu becomes a slide-out menu.

Option buttons, account pages, the order list and the search page have phone-specific layouts.
