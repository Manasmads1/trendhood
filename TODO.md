# TrendHood delivery checklist

## Storefront foundation

- [ ] The home route is a mobile-first storefront branded TrendHood, founded by Soni Bala, with a premium responsive navigation containing logo, search, category discovery, Track Order, cart affordance, and responsive mobile behavior. The homepage now has functional mobile navigation, category links, and a bag animation target; homepage search/cart parity with SiteHeader remains open.
- [x] The homepage contains a hero/promotional section, featured categories, trending products, new arrivals, winter collection, featured ethnic wear, all-products discovery, customer support/trust content, and footer without overloading the page.
- [x] The product catalogue displays responsive product cards with product image, name, INR selling price, optional original price/discount, category badge, stock state, and Buy Now behavior; out-of-stock products cannot be purchased.
- [x] Search matches product names, descriptions, categories, and subcategories. Category, subcategory, price, newest, and availability controls update the visible catalogue.
- [x] Seeded catalogue data includes at least 20 realistic products across Clothes, Trending Wears, Accessories, Jewellery, and Electronics, with IDs, slugs, descriptions, categories, prices, imagery, stock state, and timestamps.

## Product and checkout flows

- [x] Product detail pages show large imagery, title, price/discount, description, category, stock, and a working Buy Now path.
- [x] Checkout captures required name, calling number, WhatsApp number, same-number toggle, complete shipping address, optional maps link, optional special note/variant, delivery speed, and live item/delivery/total price breakdown.
- [x] Indian mobile numbers and six-digit pincodes are validated, and delivery fees are integer-safe and configurable.
- [x] COD and UPI are presented as explicit payment choices; UPI messaging clearly states manual verification and uses owner-supplied configuration placeholders until configured.
- [ ] Receipt and order tracking routes exist with customer-safe status language, support links, and screenshot-friendly summaries. Live receipts/tracking require configured Supabase; unavailable persistence now fails honestly instead of fabricating an order.

## Admin and data foundation

- [x] Admin routes use secure Supabase Auth bearer sessions and `admin_profiles.is_admin` authorization rather than client-side password comparison; local preview mode remains available when no session is configured.
- [x] Admin overview loads product and order summary data from Supabase for an approved admin session, with a local browser fallback for preview.
- [ ] Admin product management supports create, edit, archive/delete-safe behavior, image upload/URL fallback, and stock toggling. Shared create/edit/archive/stock and URL fallback are delivered; direct image upload remains open.
- [ ] Admin order management supports filtering/search, customer contact actions, CSV export, private screenshot viewing, payment verification/rejection, and status history.
- [x] Supabase migration creates products, orders, admin profiles/roles, status history, payment verification records, store settings, RLS policies, storage buckets, and concurrency-safe order IDs.

## Validation and handoff

- [x] The supplied TrendHood watercolor logo replaces the earlier text mark in the storefront identity surfaces and favicon metadata.
- [x] The storefront includes a Two26-inspired opening loader, soft route transitions, staged scroll reveals, smooth card/image hover movement, and orange click/tap feedback while preserving reduced-motion behavior.
- [x] TypeScript, lint, and production build pass.
- [ ] Preview is verified at desktop and mobile widths with no horizontal overflow or inaccessible controls. Source/runtime smoke checks pass; a full visual browser acceptance pass remains open.
- [x] External Supabase, GitHub, and Vercel status is reported honestly; no secrets, passwords, private customer data, or real payment screenshots are committed.

## Motion system upgrade

- [ ] The attached interaction reference was analyzed and translated into a cohesive TrendHood motion system: squash/stretch on purchase feedback; anticipation on the Buy Now icon; staged focus on hovered product cards; pose-to-pose card settling; follow-through on arrows and support actions; slow-in/slow-out editorial image motion; a homepage product-to-bag arc target; secondary icon actions; sub-200ms utility controls; and amplified bag landing/hover feedback. Product-page arc wiring and full browser verification remain open.
- [x] Motion remains origin-aware, avoids blocking functional navigation, and includes `prefers-reduced-motion` fallbacks that remove arcs, staging blur, exaggerated feedback, and decorative animation without hiding content. Buy Now navigation is immediate and card focus clears on pointer leave.
