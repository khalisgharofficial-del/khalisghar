# MongoDB Backend + Admin Portal Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Save orders/messages in MongoDB, add a COD/online checkout, and a password-protected `/admin` portal for products, orders, payment methods and messages.

**Architecture:** Next.js 16 Route Handlers (`app/api/**/route.js`) + Mongoose models in `lib/server/`. Pure logic (pricing, validation, auth token) lives in `.mjs` files tested with `node --test`. `proxy.js` guards `/admin` and `/api/admin`. Root layout loads products from DB and hands them to a client `ProductsProvider`, which replaces direct `products` imports in client components.

**Tech Stack:** Next.js 16 (JS, App Router), React 19, Mongoose 8, Node built-in test runner, Web Crypto HMAC.

**Spec:** `docs/superpowers/specs/2026-12-10-mongodb-backend-admin-design.md`

## Global Constraints

- Env vars in `.env.local`: `MONGODB_URI`, `ADMIN_PASSWORD`, `AUTH_SECRET` (>= 32 chars). Add `.env*.local` to `.gitignore`; ship `.env.example`.
- Middleware file is `proxy.js` exporting `proxy(request)` + `config.matcher` (Next 16; `middleware` is deprecated).
- Dynamic route handler params are a Promise: `const { id } = await params`.
- Server never trusts browser prices: totals recomputed from DB products.
- Order status values exactly: `pending | confirmed | shipped | delivered | cancelled`. Payment type exactly `cod | online`.
- Qty 1–99 (`MAX_QTY` from `lib/cart.mjs`). Delivery = 0 ("Free").
- Admin cookie name `kg_admin`, httpOnly, SameSite=Lax, Secure in production, 7-day expiry.
- Public site look unchanged except new `/checkout` page and cart button.
- Project is not a git repo: "commit" steps are skipped unless the user runs `git init`.

## Review Focus

- Product deleted/deactivated while still in a customer's localStorage cart → checkout must drop it (sanitizeCart) and the API must reject it with a clear message, not crash.
- DB unreachable / `MONGODB_URI` missing in dev → public pages still render using `lib/data.js` products as fallback; order POST returns 503 with a readable message.
- Online payment chosen with empty transaction ID → 400 "Transaction ID required" (test in Task 2).
- Phone entered as `0300-1234567`, `+92 300 1234567`, `923001234567` → all accepted and normalized to `923001234567` for the WhatsApp reply link (test in Task 2).
- Expired / tampered admin cookie → `/admin/*` redirects to login, `/api/admin/*` returns 401 (test in Task 3).

---

### Task 1: DB connection, models, seed

**Files:**
- Create: `lib/server/db.js`, `lib/server/models.js`, `scripts/seed.mjs`, `.env.example`
- Modify: `package.json` (deps `mongoose`, scripts `seed`, `test`), `.gitignore`

**Interfaces:**
- Produces: `connectDB(): Promise<mongoose>` (cached on `globalThis._mongoose`; throws `Error("MONGODB_URI missing")` if unset). Models `Product`, `Order`, `PaymentMethod`, `Message`, `Counter`.
  - Product: `slug` (unique, = old `id`), name, short, weight, category, price, oldPrice, badge, rating, reviews, look, img, inStock (true), active (true), timestamps.
  - Order: `orderNo` (String unique, `KG-1001`…), customer {name, phone, city, address, note}, items [{slug, name, weight, price, qty}], subtotal, delivery, total, payment {type, methodName, transactionId, verified=false}, status='pending', adminNote, timestamps.
  - PaymentMethod: name, accountTitle, accountNumber, instructions, enabled=true, sort=0.
  - Message: type ('contact'|'newsletter'), name, phone, email, message, read=false, timestamps.
  - Counter: {_id: 'order', seq} — `nextOrderNo(): Promise<string>` via `findOneAndUpdate($inc, upsert)`, starting 1001.
  - `toProduct(doc)`: maps DB doc to the shape client code uses (`id: slug`, plain numbers, no `_id`).

- [ ] **Step 1:** `npm i mongoose`; add scripts `"seed": "node --env-file=.env.local scripts/seed.mjs"`, `"test": "node --test lib/"`.
- [ ] **Step 2:** Implement `db.js` and `models.js` (guard `mongoose.models.X || mongoose.model(...)` against hot-reload).
- [ ] **Step 3:** `seed.mjs` upserts every `products` entry from `lib/data.js` by slug and inserts EasyPaisa + JazzCash placeholder methods if none exist. Idempotent.
- [ ] **Step 4:** With a real `MONGODB_URI`: `npm run seed` → prints `Seeded 9 products, 2 payment methods`; running again prints the same with no duplicates.

### Task 2: Order pricing + validation (pure, tested)

**Files:**
- Create: `lib/order.mjs`, `lib/order.test.mjs`

**Interfaces:**
- Consumes: `cartProduct`, `MAX_QTY` from `lib/cart.mjs`.
- Produces:
  - `normalizePhone(s): string|null` → `"923001234567"` or null.
  - `validateCheckout(body): { ok: true, data } | { ok: false, error: string }` — data = {customer, payment:{type, methodId, transactionId}, items:{key: qty}}.
  - `priceCart(items, products): { lines:[{slug,name,weight,price,qty}], subtotal, delivery:0, total, missing:[key] }`.

- [ ] **Step 1: Write failing tests** in `lib/order.test.mjs`:
  - `normalizePhone("0300-1234567") === "923001234567"`, same for `"+92 300 1234567"`, `"923001234567"`; `normalizePhone("12345") === null`.
  - `validateCheckout` missing name → `{ok:false, error:"Name is required"}`; online with `transactionId:""` → error `"Transaction ID required"`; cod valid → `ok:true`; qty 0 or 100 → error `"Invalid quantity"`; empty items → `"Cart is empty"`.
  - `priceCart({"pure-1kg":2}, products)` → total 3500; `priceCart({"box:pink-salt-500g|pure-1kg|desi-ghee-1kg":1}, products).total === 1750+450+2800`; unknown key → listed in `missing`, not in total.
- [ ] **Step 2:** `npm test` → FAIL (module not found).
- [ ] **Step 3:** Implement `lib/order.mjs`.
- [ ] **Step 4:** `npm test` → all pass.

### Task 3: Admin auth token + proxy + login/logout

**Files:**
- Create: `lib/auth.mjs`, `lib/auth.test.mjs`, `proxy.js`, `app/api/auth/login/route.js`, `app/api/auth/logout/route.js`, `lib/server/requireAdmin.js`

**Interfaces:**
- Produces:
  - `signToken(secret, expMs): Promise<string>` → `"<exp>.<base64url hmac>"`; `verifyToken(secret, token, now=Date.now()): Promise<boolean>` (Web Crypto, constant-time compare).
  - `requireAdmin(): Promise<Response|null>` — reads cookie via `cookies()`, returns 401 JSON Response if invalid, else null. Every `/api/admin/**` handler starts with it.
  - `POST /api/auth/login {password}` → 200 + cookie, or 401 `{error:"Wrong password"}`. `POST /api/auth/logout` clears cookie.
- `proxy.js` matcher `['/admin/:path*', '/api/admin/:path*']`; lets `/admin/login` through; page → redirect `/admin/login`, API → 401.

- [ ] **Step 1: Failing tests**: valid token verifies; token with altered exp fails; token signed with other secret fails; expired token (now > exp) fails.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implement `auth.mjs`, routes, `requireAdmin`, `proxy.js`.
- [ ] **Step 4:** `npm test` passes. With dev server: `curl -i localhost:3000/api/admin/orders` → 401; `curl -i localhost:3000/admin` → 307 to `/admin/login`.

### Task 4: Public APIs + products from DB on the site

**Files:**
- Create: `app/api/products/route.js`, `app/api/payment-methods/route.js`, `app/api/orders/route.js`, `app/api/messages/route.js`, `lib/server/products.js`, `components/ProductsContext.js`
- Modify: `app/layout.js`, `components/CartContext.js`, `components/ShopGrid.js`, `components/range/RangeHome.js`, `components/ContactForm.js`, `components/Newsletter.js`

**Interfaces:**
- Produces:
  - `getProducts(): Promise<Product[]>` (active only, `toProduct` shape); on DB error/missing URI logs a warning and returns `lib/data.js` products.
  - `<ProductsProvider products>` + `useProducts(): Product[]`.
  - `POST /api/orders` body = `validateCheckout` input → 201 `{orderNo, total}`; 400 `{error}`; 409 `{error:"Some items are no longer available", missing}`; 503 if DB down. Online payments must reference an enabled PaymentMethod (`methodName` copied onto order).
  - `POST /api/messages {type, name?, phone?, email?, message?}` → 201. Newsletter requires valid email; contact requires name + message.
  - `GET /api/payment-methods` → enabled methods sorted by `sort`.

- [ ] **Step 1:** Implement server helpers and routes.
- [ ] **Step 2:** Root layout becomes `async`, calls `getProducts()`, wraps `CartProvider` in `ProductsProvider`. Replace `products` imports in CartContext, ShopGrid (move `catCount` inside component with `useMemo`), RangeHome (`priceOf` uses hook).
- [ ] **Step 3:** ContactForm: POST to `/api/messages` first, show "Message received", keep WhatsApp as secondary link. Newsletter: POST, show existing thank-you on 201, error text otherwise.
- [ ] **Step 4:** Verify: change a price directly in DB → `/shop` and home carousel show new price after reload. `curl -X POST /api/orders` with a tampered client price field → stored total uses DB price.

### Task 5: Checkout page

**Files:**
- Create: `app/checkout/page.js`, `components/Checkout.js`, `app/order/[orderNo]/page.js` (thank-you)
- Modify: `components/CartDrawer.js` (primary button "Checkout" → `/checkout`; WhatsApp button kept below), `components/pages/pages.css` (checkout styles using existing variables)

**Interfaces:**
- Consumes: `useCart()`, `GET /api/payment-methods`, `POST /api/orders`.
- Checkout form fields: name, phone, city, address, note; payment radio **Cash on Delivery (default)** / **Online payment**. Online shows each enabled method card (name, account title, number, instructions) to select + transaction ID input. On 201: clear cart, `router.push('/order/KG-xxxx')`. Thank-you page shows order no., "We'll call/WhatsApp you to confirm", total (loads order by orderNo, showing only orderNo, status, total, payment type — no customer data).

- [ ] **Step 1:** Implement. Clearing cart needs `clear()` added to CartContext value.
- [ ] **Step 2:** Verify in browser: COD order end-to-end; online order without transaction ID shows the error inline; empty cart on `/checkout` shows "Your cart is empty" + Shop link.

### Task 6: Admin portal UI + admin APIs

**Files:**
- Create: `app/admin/login/page.js`, `app/admin/layout.js` (own minimal chrome: hides site Header/Footer via separate route group — see step 1), `app/admin/page.js` (redirect to orders), `app/admin/orders/page.js`, `app/admin/orders/[id]/page.js`, `app/admin/products/page.js`, `app/admin/products/[id]/page.js` (`new` = create), `app/admin/payments/page.js`, `app/admin/messages/page.js`, `components/admin/*.js`, `components/admin/admin.css`
- Create APIs: `app/api/admin/orders/route.js` (GET `?status=`), `app/api/admin/orders/[id]/route.js` (GET, PATCH {status, adminNote, verified}, DELETE), `app/api/admin/products/route.js` (GET all incl. inactive, POST), `app/api/admin/products/[id]/route.js` (PATCH, DELETE), `app/api/admin/payment-methods/route.js` + `[id]/route.js`, `app/api/admin/messages/route.js` + `[id]/route.js` (PATCH read, DELETE).
- Modify: `app/layout.js` → move public chrome into route group `app/(site)/layout.js` so `/admin` has no shop header/cart.

**Interfaces:**
- `waReplyLink(order): string` in `lib/order.mjs` → `https://wa.me/<normalized phone>?text=` Roman Urdu message with orderNo, items, total and status line (e.g. "Aap ka order KG-1001 confirm ho gaya hai."). Add a test in `lib/order.test.mjs`: link starts with `https://wa.me/923001234567?text=` and contains `KG-1001`.
- Invalid ObjectId or unknown id → 404 JSON. PATCH status outside the five values → 400.

- [ ] **Step 1:** Route-group move; confirm all public pages still render identically.
- [ ] **Step 2:** Admin APIs (each starts with `requireAdmin()`).
- [ ] **Step 3:** Admin pages: orders table (orderNo, date, name, phone, total, payment, status badge, filter tabs), order detail (items, customer, payment + transaction ID + "Mark verified", status select, note, Save, Reply on WhatsApp, Delete with confirm), products list + form, payment methods inline CRUD + enable toggle, messages list. Logout button. Mobile-usable.
- [ ] **Step 4:** `npm test` passes; browser walkthrough: login → place COD order on site → appears in admin → set Confirmed → WhatsApp link correct → edit product price → shop shows it → add/disable payment method → checkout reflects it → contact message appears → logout → `/admin/orders` redirects to login.
- [ ] **Step 5:** `npm run build` succeeds.
