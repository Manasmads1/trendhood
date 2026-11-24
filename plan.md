# TrendHood — implementation and design plan

## Scope

Build TrendHood as a responsive Indian fashion and lifestyle boutique for Soni Bala. The first delivery establishes a production-quality customer storefront with reusable product, navigation, trust, and form patterns. The architecture keeps product and order data behind a clear service boundary so Supabase-backed checkout, payment proof, order tracking, and authenticated admin workflows can be added without rewriting the storefront.

## Implementation approach

- Next.js App Router with TypeScript, React Hook Form, Zod, Framer Motion, Lenis-compatible smooth scrolling, Lucide icons, Tailwind CSS, and a small semantic CSS layer for the brand system.
- Local typed product seed data for the initial storefront slice, isolated in `lib/products.ts` and shaped to match the requested database product snapshot. This is intentionally replaceable by a Supabase repository.
- App routes for `/`, `/product/[slug]`, `/checkout`, `/track-order`, and `/admin`. Customer-facing routes share a single site shell; admin uses the same tokens and visual language with denser data presentation.
- Central configuration in `lib/config.ts` for brand, founder, support contacts, delivery fees, payment placeholders, and policy copy. Private credentials are never placed in client code.
- The next backend pass will add `/supabase/migrations/`, secure server actions/API routes, RLS-aware repositories, private payment screenshot handling, order IDs, and authenticated admin sessions. Until the owner supplies Supabase/GitHub/Vercel credentials, the code will not claim those integrations are live.

## Design direction — quiet utility / boutique editorial

### Design movement

1. Quiet utility meets boutique editorial (0.56)
2. Soft neo-brutalist marketplace (0.08)
3. Warm modernist catalog (0.07)

### Core principles

- Make the product image and price the first read, with minimal chrome around it.
- Combine editorial moments with practical commerce controls so browsing feels premium but never vague.
- Use warm neutrals as the canvas and a single terracotta accent for actions and brand memory.
- Keep touch targets generous, motion subtle, and status language plain.

### Color philosophy

The live Two26 reference uses a pale blush field with a high-energy orange accent and small black utility labels. TrendHood keeps that same emotional contrast, using `#F9E2E1` as the editorial canvas, `#FF5400` for action and motion, and charcoal for commerce utility. Pale sage remains reserved for availability and trust states. The supplied watercolor TrendHood logo is the identity anchor in the loader, header, footer, and metadata.

### Layout paradigm

Use a wide editorial canvas with asymmetrical hero composition, a compact horizontal category rail, and product grids that alternate between dense utility and generous breathing room. Product cards sit on bright surfaces with minimal border treatment and image-led hover movement.

### Signature elements

- A terracotta capsule mark beside the TrendHood wordmark.
- Hairline dividers and tiny uppercase metadata labels for boutique catalog rhythm.
- A “quiet confidence” product card: large image, one-line title, rupee price, and one decisive action.

### Interaction philosophy

Interactions should feel immediate but never sharp. The Two26 reference uses oversized editorial staging, marquee rhythm, soft image movement, a clear opening loader, and a visual change when an element is engaged. TrendHood applies those ideas to shopping: cards ease upward and zoom slowly, links use a soft orange tap ring, route changes crossfade vertically, and filters remain instant and functional. Reduced-motion preferences remove transforms and entrance reveals.

### Animation

Use a layered full-viewport orange/blush color-zoom loader inspired by the supplied Lottie reference and Two26's opening identity wipe. Use Framer Motion for route transitions and card lift, a requestAnimationFrame pointer field for magnetic media/parallax, IntersectionObserver for staged section reveals, screen-space click bursts for links/buttons, and CSS for marquee, hover color washes, and loader timing. Keep movement slow and composited with `transform`/`opacity`, avoid layout-triggering effects, and respect `prefers-reduced-motion`.

### Typography system

Use `DM Serif Display` for editorial headlines and `Manrope` for navigation, product metadata, buttons, and body copy. Headings should feel boutique-led while UI text stays highly legible. Scale from 12px labels to 72px hero display on wide screens, stepping through 14, 16, 18, 22, 30, 40, and 56px.

### Brand essence

TrendHood is a warm, accessible Indian boutique for people who want everyday style with a little more personality. Personality: considered, welcoming, spirited.

### Brand voice

Headlines are concise and sensory. CTAs are specific and calm. Example lines: “Small finds. Strong personal style.” and “Shop the pieces that make ordinary days feel new.”

### Wordmark & logo

Use the supplied `public/trendhood-logo.png` watercolor lockup as the primary brand mark, paired with a restrained serif TrendHood wordmark in dense utility contexts. It should read as an expressive boutique label, not a tech startup.

### Signature brand color

`#FF5400` — TrendHood orange.

### Indian commerce layer

The editorial shell is paired with familiar Indian shopping cues: a scrollable category rail, COD/UPI/WhatsApp reassurance, occasion-led edits for weddings and everyday dressing, visible value signals, lightweight customer-social proof, and a floating support island. Skiper UI ideas such as image reveal, drag-and-scroll rails, hover groups, dynamic utility islands, and cursor-led image response are adapted as commerce components rather than copied visually.

## Project structure

- `app/`: App Router pages, route metadata, global styles, and server boundaries.
- `components/`: reusable site shell, product cards, filters, forms, and admin primitives.
- `lib/`: typed catalog/configuration now; Supabase repositories and validation helpers next.
- `public/`: favicon, route manifest, and local static assets.
- `supabase/migrations/`: executable SQL schema/RLS/seed migration in the backend pass.
- `plan.md` and `TODO.md`: implementation truth and acceptance outcomes.

## Serving and delivery

The project runs on managed Preview port 3000. A declared platform dev command will own the runtime. The first checkpoint is the storefront slice; later checkpoints will include database integration and authenticated admin/payment workflows once the required external configuration is available.
