# 3. Customer login (Firebase)

Customers never need a password. They can sign in with:
- **E-mail code:** a 6-digit code sent by your own SMTP. It works without Firebase.
- **Mobile number:** an SMS code sent by Firebase Phone Auth.
- **Google:** through Firebase.

The same person always gets **one** customer profile, whichever method they use. The profile is matched by:
1. the Firebase user id,
2. then a verified phone number,
3. then a verified e-mail address.

## Your Firebase project
| | |
|---|---|
| Project name | Desi Store Europe |
| Project ID | `yamuna-desi-stor-1774424214078` |
| Plan | Blaze (needed for real SMS) |

## Setup (one time)
1. **Get the web config:** Firebase console → ⚙ Project settings → General → *Your apps* → the Web app (`</>`). If there is none, use **Add app → Web**. Copy `apiKey`, `authDomain`, `projectId` and `appId`.
2. **Paste it in the store:** Admin → Settings → **Login (OTP)** → Firebase card → paste the four values → **Save**.
3. **Turn on the sign-in methods:** Firebase → Authentication → **Sign-in method**.
   - **Google:** Enable. Set the public-facing name to "Desi Store", choose a support e-mail, then **Save**.
   - **Phone:** Enable, then **Save**.
4. **Allow your domain:** Authentication → Settings → **Authorized domains** → add `desistoreeurope.store` and `www.desistoreeurope.store`.
5. **Allow SMS countries:** Authentication → Settings → **SMS region policy** → allow the countries you sell to. A new project allows none.
6. **API key restrictions (optional):** Google Cloud console → APIs & Services → Credentials → Browser key. If "Website restrictions" are on, add `https://desistoreeurope.store/*`.
7. **Test:** Admin → Settings → Login → **Check Firebase**. Then try "Continue with Google" on `/account/login`.

For testing without paying for SMS: Sign-in method → Phone → **Phone numbers for testing**. Add a fake number with a fixed code.

## Errors and what they mean
The store shows customers a friendly message. The exact reason is written in the browser console (F12 → Console) on a line that starts with `[Firebase sign-in]`.

| Console code | Meaning | Fix |
|---|---|---|
| `auth/operation-not-allowed` | Google or Phone is switched off in **this** Firebase project | Step 3. Also check that Admin → Settings → Login holds the keys of the project you enabled. |
| `auth/unauthorized-domain` | The domain is not in Authorized domains | Step 4 |
| `auth/api-key-not-valid` / `auth/invalid-api-key` | Wrong apiKey, or the key is restricted | Step 2 / step 6 |
| `auth/billing-not-enabled` / `auth/quota-exceeded` | SMS needs the Blaze plan, or the daily SMS limit was reached | Upgrade, or raise the limit |
| `auth/invalid-phone-number` | Number without the country code | Customers type `+1…`, `+44…` and so on |
| `auth/popup-blocked` | The browser blocked the Google popup | The store automatically falls back to a full-page redirect |

## Showing your own domain in the Google window
The Google popup says "continue to yamuna-desi-stor-1774424214078.firebaseapp.com". To show `desistoreeurope.store` instead:
1. Admin → Settings → Login → set **authDomain** to `desistoreeurope.store`.
2. Google Cloud → Credentials → OAuth 2.0 client (Web) → add `https://desistoreeurope.store/__/auth/handler` as an authorised redirect URI.

The server passes `/__/auth/…` on to Firebase.

## Checkout and sign-in
Admin → Settings → Login → **Customer accounts** decides whether customers must sign in before checkout. Switch it off to allow guest checkout.
