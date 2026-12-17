# 21. Pictures on Cloudflare R2

For a big catalog (20,000+ products ≈ 1 lakh+ pictures, 10–20 GB) keep pictures in **Cloudflare R2** instead of the MySQL database.
R2 has 10 GB free storage per month, then a small price per GB, and no charge for downloads.

Picture links do not change (`/files/<id>.webp`): the store reads the picture from R2, resizes it for the width asked,
and Cloudflare caches the answer – so R2 is read about once per picture and size.

## Setup (one time)
1. Cloudflare dashboard → **R2 Object Storage** → (first time: add a payment method – the free tier still applies) → **Create bucket**
   - Name: `desistore-pictures`, Location: Automatic (or EU). Keep it **private** – it does not need public access.
2. R2 → **Manage R2 API tokens** (or Account API tokens) → **Create API token**
   - Permission: **Object Read & Write**, only for the bucket `desistore-pictures`
   - Copy: **Access Key ID**, **Secret Access Key** (shown once), and your **Account ID** (R2 overview page, right side)
3. Hostinger → Node app → **Environment variables**:
   ```
   R2_ACCOUNT_ID=<account id>
   R2_ACCESS_KEY_ID=<access key id>
   R2_SECRET_ACCESS_KEY=<secret access key>
   R2_BUCKET=desistore-pictures
   ```
   Restart the app.
4. Admin → Settings → Import → **Picture storage: Cloudflare R2** → **Test R2** (should say "R2 works ✓").
5. Same card → **Move database pictures to R2** (runs in the background; Stop button; press again to continue).
   Or on the server: `npm run r2-move`.

From now on every new picture (uploads, "Copy all pictures", /img cache) goes straight to R2.

## Good to know
- Deleting pictures or "Delete all products" also deletes them from R2.
- If R2 is unreachable, pictures already cached by Cloudflare keep showing; the rest come back when R2 answers.
- Back-up: R2 keeps the pictures, the database keeps the list. Back up both (R2: Cloudflare dashboard or `rclone`).
- To stop using R2: remove the four variables. New pictures go to the database again; pictures already in R2 still need R2.

## Pictures from a CDN address (cdn.desistore.eu)

1. Cloudflare → R2 → bucket → **Settings → Custom Domains → Connect domain** → `cdn.desistore.eu` (Cloudflare adds the DNS record itself).
2. Server environment: `R2_PUBLIC_URL=https://cdn.desistore.eu` → Redeploy.
3. Admin → Settings → Import → Picture storage: press **Move pictures to R2** (it also makes the smaller copies 200–1600 px for every picture).
4. Press **Use CDN links**. Pictures on the shop now load from `https://cdn.desistore.eu/files/<id>-w400.webp` straight from Cloudflare.
   New pictures get their smaller copies automatically. **Turn off** switches back to `/files/…` on the shop's own domain at once.
