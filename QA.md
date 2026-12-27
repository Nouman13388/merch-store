# Red.Line Clothing — Context & QA Log

## Project Context
- **Branch:** `redline` (`main` untouched, tagged `maison-demo-v1`)
- **Stack:** TanStack Start + React 19 + TypeScript + Cloudflare Workers + Cloudflare D1 + Better Auth (`kysely-d1`, Web Crypto `PBKDF2-SHA256`)
- **Cloudflare Worker:** `redline-store` (`https://redlineclothing.store` / `https://redline-store.m-nabeelakbar030.workers.dev`)
- **Cloudflare Account ID:** `8fc823f6d0dbc83453dbbec20ba149f5`
- **D1 Database:** `redline-orders` (APAC, ID `f86989fb-5686-4c55-8da8-74c892a19a89`, binding `DB`, migrations `0001_init.sql`, `0002_meta_attribution.sql`, `0003_catalog_discounts.sql`, `0004_product_audit_fixes.sql`)
- **Pre-Ads Storefront Audit Fixes (2026-12-27):**
  - Racing collection (6 items) set to `draft` in D1 (Meta Ads safe) and Classic (`Black`) / Grid (`Pink & White`) metadata fixed.
  - Material specs clarified as **Premium PU (faux) leather with quilted polyester lining** across product cards, PDP details, and FAQ.
  - Measurement-based **Size Chart** (S–XL chest, length, shoulder, sleeve in inches) added to every PDP.
  - Transparent nationwide delivery fee: **Rs. 250** flat (**Free over Rs. 10,000**) calculated consistently across Cart Drawer, `/cart`, `/checkout`, `createOrderFn`, Order Confirmation, Order Emails, and Admin Order Detail.
  - Order note persisted in `localStorage` (`redline-note-v1`); Contact form email made optional; Checkout phone field rejects alphabetic input immediately & server-side.
  - Mobile `/cart` items compacted (~135px tall); Mobile `/checkout` uses a 1-line collapsible top summary so delivery form fields appear immediately above the fold.
  - Canonical `www.redlineclothing.store` -> `redlineclothing.store` 301 redirect added in `src/start.ts` (attach `www.redlineclothing.store` Custom Domain in Cloudflare Workers to activate).
- **Rate Limits:** `CHECKOUT_LIMITER` (5 req / 60s), `AUTH_LIMITER` (10 req / 60s)
- **Media Config:** Single source of truth in `src/data/media.ts` (`MEDIA_BASE_URL` + fixed logical keys)
- **Admin Portal (Isolated Shell):** `/admin/*` uses a dedicated Shopify-style Admin Shell (`AdminShell.tsx`, desktop sidebar + mobile slide-out drawer) completely decoupled from storefront `<Header />`, `<Footer />`, and `<CartDrawer />`.
  - `/admin` — Orders queue with search, status filters, CSV export, and COD confirmation.
  - `/admin/products` — Full D1-backed Products CRUD (create/edit/delete, active/draft/archived status, regular & compare-at sale price, stock count, WebP media library picker + external HTTPS image URL support).
  - `/admin/discounts` — Promo/coupon codes (`%` or fixed PKR off, min order, max uses, expiry, pause/activate/delete) + bulk category/storewide % sale helper.
  - `/admin/security` — Signed-in password rotation (`revokeOtherSessions: true`).
- **Order & Stock Flow:** COD orders start as `pending` → admin verifies → `confirmed` (automatically decrements `products.stock_count` in D1 idempotently via `orders.stock_deducted` and fires server-side Meta CAPI `Purchase`) → `processing` → `completed` | `cancelled` (automatically restores stock if previously deducted). Meta Pixel fires `Lead` on COD submit.

## Pending Production Setup (Owner)
- [x] Replace placeholder images in `public/images/` and update filenames in `src/data/media.ts` (all 34 real Red.Line assets converted to sRGB sharp-YUV WebP: `14.17 MB -> 2.00 MB`, 85.9% reduction)
- [ ] Set Cloudflare Worker secrets: `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `RESEND_API_KEY`, `ORDER_NOTIFY_EMAIL`, `ORDER_FROM_EMAIL`, (optional) `META_PIXEL_ID`, `META_CAPI_TOKEN`
- [ ] Set Cloudflare Build variables: `VITE_SITE_URL` (custom domain), (optional) `VITE_META_PIXEL_ID`
- [ ] Run `ADMIN_EMAIL="..." ADMIN_PASSWORD="..." npm run db:seed:admin -- --remote`

## Admin Auth & Password Reset
- **Admin account seeded:** `nouman.nomi1338@gmail.com` (`role = 'admin'`, provisioned in local & remote `redline-orders` D1).
- **Reset Password flows:**
  - Signed-out email reset: `/admin/forgot-password` → `/admin/reset-password?token=...` (30-min single-use Better Auth token via Resend, revokes existing sessions).
  - Signed-in password rotation: `/admin` → **Change password** (`authClient.changePassword` with `revokeOtherSessions: true`).
- **Env template:** `.env.example` (plus `.dev.vars.example`).

---

## Automated Verification Baseline
- `npm run build`: PASS
- `npm run typecheck`: PASS (`tsc --noEmit`, 0 errors)
- `npm test`: PASS (14/14 unit tests: PKR money, cart, catalog, COD schema/totals, WCAG AA contrast, PBKDF2, security headers, CSV injection, media config)
- `npm run test:http`: PASS (24 routes × 2 rounds = 48 responses, `sitemap.xml`, `robots.txt`, `/admin` → `/admin/login` redirect + `no-store`, OWASP headers, JSON-LD, 46 local assets, exact dependency pins)

---

## Live Browser QA — Round 1 (Desktop 1280×800 & Mobile 390×844)
- **Console / Network:** 0 console errors, 0 unexpected failed requests.

| # | Severity | Issue | Status |
| --- | --- | --- | --- |
| 1 | Moderate | Mobile `.mobile-add-bar` had leftover `78px` bottom padding from removed `ThemeSelector` + broken `.product-page ~ .site-footer` selector, causing bar to overlap thumbnails & footer on 390px viewports. | **Fixed** (`padding-bottom: calc(12px + env(safe-area-inset-bottom))`, `body:has(.mobile-add-bar) .site-footer { padding-bottom: 120px }`) |
| 2 | Moderate | Checkout `.form-grid` lacked `align-items: start` (Email field shifted when Phone showed validation error), helper text lacked top margin, and `City` left an orphan half-column. | **Fixed** (`align-items: start`, helper `margin-top: 14px`, `City` `.span-two`) |
| 3 | Moderate | Placeholder template images still active (including ZARA tag in `jacket.jpg`). | **Pending owner assets** (swap via `public/images/` + `src/data/media.ts`) |
| 4 | Minor | `/cart` briefly displayed `Shopping bag (0)` before `localStorage` hydration. | **Fixed** (render count only when `cart.ready`) |
| 5 | Minor | `/robots.txt`, `/sitemap.xml`, canonical & OG URLs emitted `https://redlineclothing.pk`. | **Fixed** (default updated to `https://redlineclothing.store`) |

---

## Live Browser QA — Round 2 (Deep Real-User UX & Interaction Audit — Version `973e51af`)
- **Viewports tested:** Desktop `1280×800`, Tablet `768×1024`, Mobile `390×844`
- **Console / Network:** 0 console errors, 0 failed network requests, 0 horizontal overflow on all pages.
- **Round 1 Fixes Verified:**
  - Mobile sticky Add-to-Bag bar compact (`86.8px`), no thumbnail or footer overlap — **PASS**
  - Desktop `/checkout` Phone/Email top-alignment, clean helper spacing, full-width City — **PASS**
  - `/cart` reload renders exact bag count with zero `(0)` flash — **PASS**

### Prioritized Round 2 Findings

| # | Impact | Area | Finding | Status |
| --- | --- | --- | --- | --- |
| 6 | High | Cart Drawer | With 4+ items, `Subtotal` and `Proceed to COD checkout` scroll below the fold instead of staying pinned at the bottom of a scrollable drawer body. | **Fixed** (sticky `.cart-drawer .drawer-summary`, scrollable `.cart-items`) |
| 7 | High | Pre-order / Coming Soon | Pre-order jackets (`inStock: false`) have no `Pre-order` badge in Cart Drawer, `/cart`, or `/checkout`, and the PDP trust box still shows `"Delivery in 4 to 5 days"` under the `Pre-order` CTA. | **Fixed** (`.preorder-tag` in Cart/Checkout/Confirmation + accurate PDP & drawer pre-order messaging) |
| 8 | High | PDP Colour Selector | Single-colourway jackets (e.g. `Burgundy Leather Jacket`) list multiple colour tags (`Burgundy`, `Brown`) as selectable variants, so picking `Brown` changes the label/cart variant without changing the product photo. | **Fixed** (`colors` holds the jacket's real colourway; `colorTags` powers `/shop` multi-colour filters) |
| 9 | High | Toast & Links | Add-to-bag toast overlaps top-right PDP controls on mobile, and `.text-link` (`min-height: 44px` + `border-bottom`) puts underlines ~15px below text across Toast, `/cart`, Footer, and `/contact`. | **Fixed** (`text-decoration: underline` + `text-underline-offset: 5px` on `.text-link`; bottom-anchored toast above mobile bar) |
| 10 | Medium | Cart Drawer A11y | When Cart Drawer is opened from the Toast's `View bag` button (which unmounts the toast), pressing `Escape` drops focus to `document.body` instead of returning to the header `Bag` button. | **Fixed** (`fallbackFocusSelector=".bag-link"` in `Dialog.tsx` when previous element is disconnected) |
| 11 | Medium | Tablet (`768px`) | On `/checkout`, Email placeholder truncates mid-word and `"4 JACKETS"` wraps onto 2 lines; on PDP, quantity stepper wraps awkwardly above `Add to bag`; on `/`, `"LEATHER JACKETS 2026"` pill wraps onto 2 lines. | **Fixed** (shorter email placeholder, `white-space: nowrap` on summary count & hero pill, inline `.purchase-actions`) |
| 12 | Medium | Contact Success | `"Send on WhatsApp →"` and `"Write another message"` buttons touch vertically with ~0px gap; `/contact` FAQ heading sits tight against its subtitle on tablet. | **Fixed** (`.contact-success-actions` `gap: 12px`, `.contact-faq h2` bottom margin) |
| 13 | Medium | Placeholder Imagery | Template stock photos (and visible `"ZARA BASIC"` tag in `jacket.jpg`) remain until owner swaps Red.Line assets in `public/images/` + `src/data/media.ts`. | **Fixed** (replaced all template JPGs with 34 sRGB-normalized sharp-YUV WebP Red.Line product/model photos) |

---

## Live Custom Domain Audit (`https://redlineclothing.store/`) — SEO, Meta Ads & Insights Fixes
- **Canonical / Sitemap / Robots / OG URLs:** Switched default `siteUrl` in `src/data/site.ts` to `https://redlineclothing.store`; added `og:locale` (`en_PK`), `noIndex` on 404 (`src/routes/$.tsx`), `WebSite` + `ClothingStore` + `MerchantReturnPolicy` + `FAQPage` JSON-LD.
- **Cloudflare Web Analytics Insights + Meta Pixel CSP:** Allowed `https://static.cloudflareinsights.com` (`script-src`), `https://cloudflareinsights.com` (`connect-src`), and `https://www.facebook.com` (`form-action`) in `src/server/security.ts`.
- **Meta Ads Attribution & CAPI EMQ:** Added `migrations/0002_meta_attribution.sql` to store `_fbp`, `_fbc`, `Referer`, client IP, and User-Agent server-side on COD orders and forward them + `contents` in server-side CAPI `Purchase` on admin confirmation; added `VITE_META_DOMAIN_VERIFICATION` meta tag support and `ViewContent` duplicate-fire guard in `src/lib/pixel.ts`.
