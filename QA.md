# Red.Line Clothing — Context & QA Log

## Project Context
- **Branch:** `redline` (`main` untouched, tagged `maison-demo-v1`)
- **Stack:** TanStack Start + React 19 + TypeScript + Cloudflare Workers + Cloudflare D1 + Better Auth (`kysely-d1`, Web Crypto `PBKDF2-SHA256`)
- **Cloudflare Worker:** `redline-store` (`https://redline-store.m-nabeelakbar030.workers.dev`)
- **Cloudflare Account ID:** `8fc823f6d0dbc83453dbbec20ba149f5`
- **D1 Database:** `redline-orders` (APAC, ID `f86989fb-5686-4c55-8da8-74c892a19a89`, binding `DB`, migration `migrations/0001_init.sql` applied remotely)
- **Rate Limits:** `CHECKOUT_LIMITER` (5 req / 60s), `AUTH_LIMITER` (10 req / 60s)
- **Media Config:** Single source of truth in `src/data/media.ts` (`MEDIA_BASE_URL` + fixed logical keys)
- **Order Flow:** COD orders start as `pending` → admin verifies → `confirmed` → `processing` → `completed` | `cancelled`. Meta Pixel fires `Lead` on COD submit; server-side Meta CAPI fires `Purchase` only when admin sets `confirmed`.

## Pending Production Setup (Owner)
- [ ] Replace placeholder images in `public/images/` and update filenames in `src/data/media.ts`
- [ ] Set Cloudflare Worker secrets: `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `RESEND_API_KEY`, `ORDER_NOTIFY_EMAIL`, `ORDER_FROM_EMAIL`, (optional) `META_PIXEL_ID`, `META_CAPI_TOKEN`
- [ ] Set Cloudflare Build variables: `VITE_SITE_URL` (custom domain), (optional) `VITE_META_PIXEL_ID`
- [ ] Run `ADMIN_EMAIL="..." ADMIN_PASSWORD="..." npm run db:seed:admin -- --remote`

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
| 5 | Minor | `/robots.txt` and `/sitemap.xml` emit default `https://redlineclothing.pk` until `VITE_SITE_URL` is configured. | **Expected** (resolves once `VITE_SITE_URL` is set) |

---

## Live Browser QA — Round 2 (Deep Real-User UX & Interaction Audit)
*In progress after deploying Round 1 fixes...*
