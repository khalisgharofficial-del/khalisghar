# Khalis Ghar: MongoDB backend + Admin portal — Design

Date: 2026-12-10

## Intent / why
Today the site has no backend. Products live in `lib/data.js`, the cart only opens
WhatsApp, the contact form only opens WhatsApp, and newsletter emails are thrown away.
No order is ever recorded. The owner wants orders saved, a login-protected admin
portal to manage products (CRUD) and orders, and a way to answer each customer.

## Goals
1. **Checkout on the website.** Cart → checkout form (name, phone, city, address, note).
   - **Cash on Delivery** selected by default.
   - **Online payment** option: shows the payment accounts the admin has written
     (EasyPaisa, JazzCash, bank, anything — free text: method name, account title,
     account number, optional instructions). Customer enters a **transaction ID**.
   - Order saved to MongoDB; customer sees an order number + thank-you screen.
   - The existing "Order on WhatsApp" button stays as an alternative.
2. **Admin portal at `/admin`**, password login.
   - **Orders:** list (newest first, filter by status), detail view, change status
     `pending → confirmed → shipped → delivered` or `cancelled`, admin note, see
     payment method + transaction ID, mark payment verified. **"Reply on WhatsApp"**
     button opens `wa.me/<customer phone>` with a pre-written message (order no.,
     status). Delete order.
   - **Products:** create / edit / delete; fields: name, short name, weight,
     category, price, old price, badge, image URL, in-stock, active.
   - **Payment methods:** create / edit / delete / enable-disable the online accounts
     shown at checkout.
   - **Messages:** contact-form submissions and newsletter emails saved and listed;
     delete; reply on WhatsApp / email link.
3. **Shop reads products from MongoDB**, so price changes in admin appear on the site.

## Non-goals
- Real payment gateway integration (no API callback from EasyPaisa/JazzCash).
- Customer accounts / customer login / order tracking page.
- Multiple admin users or roles.
- Blog posts, home-page "range" styling, testimonials stay in `lib/data.js`.
- Image upload/storage (admin pastes an image path like `/products/x.webp` or a URL).

## Anti-goals
- Trusting prices sent from the browser. The server recomputes every line and total
  from the database.
- Admin pages or admin APIs reachable without login.
- Changing the look of the public site beyond adding checkout.

## Constraints
- Next.js 16 (App Router, JS not TS). API = Route Handlers `app/api/**/route.js`.
  Request guard = `proxy.js` (the old `middleware` name is deprecated).
- MongoDB via **Mongoose**, connection string in `.env.local` as `MONGODB_URI`.
  Cached connection (serverless-safe).
- Deploy target: Vercel (free) + MongoDB Atlas (free tier).
- Admin secret: `ADMIN_PASSWORD` and `AUTH_SECRET` in `.env.local`.

## Approaches considered
1. **Backend inside this Next.js app via API routes** — one project, one deploy. **Chosen by owner.**
2. Separate Node/Express server — two deploys; only useful if a mobile app comes later. Rejected.

## Decided how
- **Collections:** `products`, `orders`, `paymentmethods`, `messages`
  (`type: contact | newsletter`).
- **Order:** `orderNo` (e.g. `KG-1042`), customer {name, phone, city, address, note},
  items [{productId, name, weight, price, qty}] (snapshot at order time), subtotal,
  delivery, total, payment {type: `cod|online`, methodName, transactionId, verified},
  status, adminNote, timestamps.
- **Gift-box cart keys** (`box:a|b|c`) supported: server rebuilds them with the same
  logic as `lib/cart.mjs`.
- **Public API:** `GET /api/products`, `GET /api/payment-methods` (enabled only),
  `POST /api/orders`, `POST /api/messages`.
- **Admin API** (`/api/admin/**`): full CRUD for products, orders, payment-methods,
  messages; `POST /api/auth/login`, `POST /api/auth/logout`.
- **Auth:** login checks `ADMIN_PASSWORD`; sets an httpOnly, secure, SameSite=Lax
  cookie holding an HMAC-signed expiry (Web Crypto, no extra library). `proxy.js`
  redirects `/admin/*` (except `/admin/login`) and rejects `/api/admin/*` without a
  valid cookie; each admin route handler checks again.
- **Seed script** `npm run seed`: copies current `lib/data.js` products into MongoDB
  once, plus a placeholder EasyPaisa + JazzCash method to edit.
- Customer input validated server-side (required fields, Pakistani phone format,
  qty 1–99, transaction ID required when online).

## Left to the builder
- Admin UI layout and styling (simple, clean, uses existing fonts/colours; mobile
  usable since the owner may manage orders from a phone).
- Exact WhatsApp reply message wording (Roman Urdu like the existing cart message).
- How public pages get products (server component fetch from DB vs. API call), as
  long as the shop, range carousel and cart show DB prices.
- Delivery charge stays "Free" unless the owner says otherwise.
