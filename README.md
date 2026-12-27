# Red.Line Clothing

Leather jacket Cash on Delivery (COD) storefront built with TanStack Start, React 19, TypeScript, Cloudflare Workers, Cloudflare D1, and Better Auth.

## Quick start (local)

```sh
npm ci
cp .dev.vars.example .dev.vars   # set BETTER_AUTH_SECRET (32+ chars)
npm run db:migrate:local
ADMIN_EMAIL="admin@redlineclothing.pk" ADMIN_PASSWORD="your-strong-password" npm run db:seed:admin -- --local
npm run dev
```

## Updating product images

All image paths live in one config file: `src/data/media.ts`.

1. Drop your Red.Line images into `public/images/` (or upload to R2/CDN and change `MEDIA_BASE_URL`).
2. Update the `file` (and `width`/`height` if different) for each fixed logical key in `mediaConfig`.

No component or product code changes are needed.

## Cloudflare Workers + GitHub App deployment

1. Connect this repository in Cloudflare Dashboard → Workers & Pages and set **Production branch** to `redline`.
2. Create D1 database `redline-orders` and paste its `database_id` into `wrangler.jsonc`.
3. Set Build command to `npm run build` and Deploy command to:
   ```sh
   npx wrangler d1 migrations apply redline-orders --remote && npx wrangler deploy
   ```
4. Configure encrypted **Secrets** in Cloudflare Worker settings:
   - `BETTER_AUTH_SECRET` (32+ random chars)
   - `BETTER_AUTH_URL` (e.g. `https://redlineclothing.store`)
   - `RESEND_API_KEY`, `ORDER_NOTIFY_EMAIL`, `ORDER_FROM_EMAIL` (for order emails)
   - `META_PIXEL_ID`, `META_CAPI_TOKEN` (optional — fires server-side `Purchase` when admin marks an order `confirmed`)
5. Configure public **Variables**:
   - `VITE_SITE_URL` (e.g. `https://redlineclothing.store`)
   - `VITE_META_PIXEL_ID` (optional — client Meta Pixel `PageView`, `ViewContent`, `AddToCart`, `InitiateCheckout`, `Lead`)
   - `VITE_META_DOMAIN_VERIFICATION` (optional — Meta Business Manager domain verification meta tag)
6. Provision your production admin account once:
   ```sh
   ADMIN_EMAIL="admin@redlineclothing.pk" ADMIN_PASSWORD="your-strong-password" npm run db:seed:admin -- --remote
   ```

## Verification

```sh
npm run build
npm run typecheck
npm test
npm run preview -- --host 127.0.0.1 --port 4173
# in another terminal:
npm run test:http -- http://127.0.0.1:4173
```
