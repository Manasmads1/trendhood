# TrendHood

TrendHood is a warm, editorial Indian fashion and lifestyle boutique founded by Soni Bala. The current build includes the responsive storefront, catalogue filters, 24-product starter catalogue, product detail pages, validated checkout UI, order tracking surface, and owner dashboard preview.

## Run locally

```bash
pnpm install
pnpm dev
```

The app runs on port 3000. `pnpm typecheck`, `pnpm lint`, and `pnpm build` are the current verification commands.

## Configuration

Copy `.env.example` to `.env.local`. The storefront works in preview mode without Supabase, but live order persistence requires `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` on the server. Never expose the service-role key in browser code.

Store-facing configuration is centralized in `lib/config.ts` until the `store_settings` table is connected. UPI ID and QR image values are intentionally blank placeholders until the owner provides them.

## Supabase setup

Run `supabase/migrations/202611240001_trendhood.sql` in a fresh Supabase SQL Editor. It creates the product/order schema, status history, payment verification records, admin profiles, RLS policies, order number sequence, storage buckets, and demo product seed rows. The payment screenshot bucket is private by design.

## Honest current status

GitHub, Vercel, Supabase Auth, real payment-proof uploads, and admin CRUD are not claimed as live until their respective external credentials and project connections are supplied. The app keeps those boundaries explicit rather than hardcoding owner passwords or pretending preview data was persisted.
