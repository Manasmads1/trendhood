-- TrendHood initial schema
-- Monetary values are stored as integer paise.

create extension if not exists pgcrypto;

create sequence if not exists public.order_number_seq start 1001;

create table if not exists public.store_settings (
  id uuid primary key default gen_random_uuid(),
  key text unique not null,
  value jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  is_admin boolean not null default false,
  force_password_change boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  description text,
  category text not null check (category in ('Clothes','Trending Wears','Accessories','Jewellery','Electronics')),
  subcategory text,
  price integer not null check (price >= 0),
  original_price integer check (original_price is null or original_price >= price),
  image_url text,
  additional_images jsonb not null default '[]'::jsonb,
  stock_status text not null default 'in_stock' check (stock_status in ('in_stock','out_of_stock')),
  is_active boolean not null default true,
  is_demo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_id text unique not null,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  product_image text,
  customer_name text not null,
  calling_number text not null,
  whatsapp_number text not null,
  house_flat text not null,
  street text not null,
  landmark text not null,
  city text not null,
  state text not null,
  pincode text not null check (pincode ~ '^[0-9]{6}$'),
  full_address text not null,
  google_maps_link text,
  special_note text,
  item_price integer not null check (item_price >= 0),
  delivery_charge integer not null default 0 check (delivery_charge >= 0),
  total_amount integer not null check (total_amount = item_price + delivery_charge),
  delivery_type text not null check (delivery_type in ('standard','express')),
  payment_method text not null check (payment_method in ('cod','upi')),
  payment_status text not null default 'pending' check (payment_status in ('pending','awaiting_screenshot','proof_submitted','verified','rejected')),
  order_status text not null default 'pending' check (order_status in ('pending','order_received_cod','awaiting_payment_screenshot','payment_proof_submitted','payment_verified','booked_on_meesho','shipped','delivered','cancelled')),
  screenshot_path text,
  utr_number text check (utr_number is null or utr_number ~ '^[0-9]{12}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  status text not null,
  note text,
  changed_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.payment_verifications (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  screenshot_path text,
  utr_number text,
  decision text not null check (decision in ('submitted','verified','rejected')),
  rejection_reason text,
  reviewed_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists products_category_idx on public.products(category);
create index if not exists products_active_idx on public.products(is_active, stock_status);
create index if not exists orders_status_idx on public.orders(order_status, created_at desc);
create index if not exists orders_calling_number_idx on public.orders(calling_number);
create index if not exists order_status_history_order_idx on public.order_status_history(order_id, created_at);

create or replace function public.set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at before update on public.products for each row execute procedure public.set_updated_at();
drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at before update on public.orders for each row execute procedure public.set_updated_at();
drop trigger if exists settings_set_updated_at on public.store_settings;
create trigger settings_set_updated_at before update on public.store_settings for each row execute procedure public.set_updated_at();

create or replace function public.next_order_id() returns text language plpgsql security definer set search_path = public as $$
begin
  return 'ORD-' || nextval('public.order_number_seq')::text;
end;
$$;

create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admin_profiles where user_id = auth.uid() and is_admin = true);
$$;

alter table public.store_settings enable row level security;
alter table public.admin_profiles enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_status_history enable row level security;
alter table public.payment_verifications enable row level security;

drop policy if exists products_public_read on public.products;
create policy products_public_read on public.products for select using (is_active = true);
drop policy if exists products_admin_all on public.products;
create policy products_admin_all on public.products for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists settings_admin_all on public.store_settings;
create policy settings_admin_all on public.store_settings for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists admin_profiles_self_read on public.admin_profiles;
create policy admin_profiles_self_read on public.admin_profiles for select using (user_id = auth.uid());
drop policy if exists orders_admin_all on public.orders;
create policy orders_admin_all on public.orders for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists order_history_admin_all on public.order_status_history;
create policy order_history_admin_all on public.order_status_history for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists payment_verifications_admin_all on public.payment_verifications;
create policy payment_verifications_admin_all on public.payment_verifications for all using (public.is_admin()) with check (public.is_admin());

insert into storage.buckets (id, name, public) values ('product-images', 'product-images', true) on conflict (id) do update set public = true;
insert into storage.buckets (id, name, public) values ('payment-screenshots', 'payment-screenshots', false) on conflict (id) do update set public = false;

drop policy if exists product_images_public_read on storage.objects;
create policy product_images_public_read on storage.objects for select using (bucket_id = 'product-images');
drop policy if exists product_images_admin_write on storage.objects;
create policy product_images_admin_write on storage.objects for all using (bucket_id = 'product-images' and public.is_admin()) with check (bucket_id = 'product-images' and public.is_admin());
drop policy if exists payment_screenshots_admin_only on storage.objects;
create policy payment_screenshots_admin_only on storage.objects for all using (bucket_id = 'payment-screenshots' and public.is_admin()) with check (bucket_id = 'payment-screenshots' and public.is_admin());

insert into public.store_settings (key, value) values
  ('brand', '{"name":"TrendHood","founder":"Soni Bala"}'::jsonb),
  ('delivery', '{"standard_paise":0,"express_paise":5000}'::jsonb),
  ('payment', '{"upi_id":"","payee_name":"TrendHood","qr_image_url":""}'::jsonb),
  ('support', '{"whatsapp":"8510946344","call":"9821266392"}'::jsonb)
on conflict (key) do nothing;

-- Starter catalogue. Replace demo rows through the admin dashboard after connecting Supabase.
insert into public.products (title, slug, description, category, subcategory, price, original_price, image_url, stock_status, is_demo, created_at) values
('Saanjh Printed Kurti','saanjh-printed-kurti','A soft everyday kurti with a hand-block inspired floral rhythm, finished for easy movement and repeat wear.','Clothes','Kurtis',129900,169900,'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=900&q=82','in_stock',true,'2026-11-21T10:30:00+05:30'),
('Gulabi Cotton Saree','gulabi-cotton-saree','An airy cotton saree in a soft rose tone with a restrained border for festive mornings and family dinners.','Clothes','Sarees',189900,229900,'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=82','in_stock',true,'2026-11-20T09:15:00+05:30'),
('Noor Embroidered Suit Set','noor-embroidered-suit-set','An easy three-piece ethnic set with delicate embroidery and a calm, wearable palette.','Clothes','Ethnic Suits',249900,299900,'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=82','in_stock',true,'2026-11-18T11:00:00+05:30'),
('Sia Quilted Overshirt','sia-quilted-overshirt','A light quilted layer for early winter, made to sit over kurtis, tees, and dresses.','Clothes','Winter Wear',199900,239900,'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=900&q=82','in_stock',true,'2026-11-17T14:20:00+05:30'),
('Everyday Linen Co-ord','everyday-linen-co-ord','A relaxed linen-inspired co-ord with a neat silhouette for workdays, errands, and slow Sundays.','Clothes','Casual Wear',219900,259900,'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?auto=format&fit=crop&w=900&q=82','in_stock',true,'2026-11-16T16:45:00+05:30'),
('Cozy Loop Ear Covers','cozy-loop-ear-covers','Plush, foldable ear covers in a warm neutral finish for commutes and cold morning walks.','Trending Wears','Winter Ear Covers',79900,99900,'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=82','in_stock',true,'2026-11-15T08:00:00+05:30'),
('Furry Cloud Ear Muffs','furry-cloud-ear-muffs','Soft faux-fur muffs with a flexible band and playful volume.','Trending Wears','Winter Ear Covers',89900,null,'https://images.unsplash.com/photo-1541101767792-f9b2b1c4f127?auto=format&fit=crop&w=900&q=82','in_stock',true,'2026-11-14T10:10:00+05:30'),
('Mitti Wool Scarf','mitti-wool-scarf','A generous, brushed scarf in earthy ochre with a soft fringe and an easy drape.','Trending Wears','Seasonal Specials',109900,139900,'https://images.unsplash.com/photo-1523779917675-b6ed3a42a561?auto=format&fit=crop&w=900&q=82','in_stock',true,'2026-11-12T12:00:00+05:30'),
('Mogra Mini Tote','mogra-mini-tote','A structured mini tote with a clean handle and enough room for your daily essentials.','Accessories','Handbags',159900,199900,'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=82','in_stock',true,'2026-11-11T15:40:00+05:30'),
('Dune Soft Wallet','dune-soft-wallet','A compact, softly structured wallet with considered pockets and a snap closure.','Accessories','Wallets',69900,89900,'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=900&q=82','in_stock',true,'2026-11-09T09:40:00+05:30'),
('Marigold Claw Set','marigold-claw-set','Three easy hair claws in marigold, cocoa, and ivory for quick styling on busy days.','Accessories','Hair Accessories',49900,null,'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=900&q=82','in_stock',true,'2026-11-08T13:00:00+05:30'),
('Cedar Everyday Belt','cedar-everyday-belt','A slim statement belt with a warm brushed buckle that brings shape to simple outfits.','Accessories','Fashion Accessories',64900,79900,'https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=900&q=82','out_of_stock',true,'2026-11-07T11:30:00+05:30'),
('Chaand Drop Earrings','chaand-drop-earrings','Light-catching drop earrings with a softly sculpted silhouette for day-to-evening wear.','Jewellery','Earrings',89900,119900,'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=900&q=82','in_stock',true,'2026-11-06T17:20:00+05:30'),
('Gulnaar Pearl Necklace','gulnaar-pearl-necklace','A luminous layered necklace that makes a simple kurti or neckline feel finished.','Jewellery','Necklaces',119900,null,'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=900&q=82','in_stock',true,'2026-11-05T14:10:00+05:30'),
('Kajal Stack Bracelets','kajal-stack-bracelets','A three-piece bracelet set with a quiet gleam and just enough everyday sparkle.','Jewellery','Bracelets',74900,99900,'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=900&q=82','in_stock',true,'2026-11-04T10:00:00+05:30'),
('Jhumka Edit Set','jhumka-edit-set','A playful set of three artificial jhumkas to rotate through festive plans and everyday dressing.','Jewellery','Artificial Jewellery',99900,null,'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=900&q=82','in_stock',true,'2026-11-03T09:30:00+05:30'),
('Awaaz Pocket Earphones','awaaz-pocket-earphones','Compact wireless earphones with a pocket-friendly case for music and calls on the move.','Electronics','Earphones',149900,199900,'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=82','in_stock',true,'2026-11-02T12:15:00+05:30'),
('Pocket Glow Lamp','pocket-glow-lamp','A small rechargeable lamp with a warm glow for bedside tables, reading nooks, and travel.','Electronics','Lifestyle Gadgets',129900,159900,'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=82','in_stock',true,'2026-11-01T16:00:00+05:30'),
('Daily Charge Cable Kit','daily-charge-cable-kit','A tidy everyday cable kit with three connectors packed into a slim travel pouch.','Electronics','Everyday Electronics',59900,null,'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=900&q=82','in_stock',true,'2026-10-30T11:10:00+05:30'),
('Sukoon Desk Speaker','sukoon-desk-speaker','A compact speaker with a calm fabric finish for quiet music, podcasts, and desk days.','Electronics','Lifestyle Gadgets',179900,219900,'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=82','in_stock',true,'2026-10-29T09:20:00+05:30'),
('Indigo Day Dress','indigo-day-dress','An easy indigo dress with a clean line and enough movement for a full day out.','Clothes','Casual Wear',179900,219900,'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=82','in_stock',true,'2026-10-28T15:50:00+05:30'),
('Mitti Knit Shrug','mitti-knit-shrug','A softly textured shrug that layers beautifully over dresses, kurtis, and tees.','Clothes','Winter Wear',139900,179900,'https://images.unsplash.com/photo-1548883354-7622d03aca27?auto=format&fit=crop&w=900&q=82','in_stock',true,'2026-10-27T13:25:00+05:30'),
('Riya Beaded Sling','riya-beaded-sling','A petite beaded sling with a festive glint and a crossbody strap for hands-free plans.','Accessories','Handbags',129900,169900,'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?auto=format&fit=crop&w=900&q=82','in_stock',true,'2026-10-25T10:30:00+05:30'),
('Dariya Stone Ring Set','dariya-stone-ring-set','A set of stackable rings with soft stone colour and adjustable comfort.','Jewellery','Artificial Jewellery',59900,null,'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=900&q=82','in_stock',true,'2026-10-24T08:45:00+05:30')
on conflict (slug) do nothing;
