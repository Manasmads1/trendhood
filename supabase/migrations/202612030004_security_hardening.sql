-- Security hardening: keep privileged helpers out of the PostgREST public API.
set search_path = public;

-- next_order_id is called only by the server-side service-role route.
revoke execute on function public.next_order_id() from public, anon, authenticated;
revoke all on sequence public.order_number_seq from public, anon, authenticated;
grant usage, select on sequence public.order_number_seq to service_role;
grant execute on function public.next_order_id() to service_role;

-- Keep the admin helper callable by RLS, but move it outside the exposed public schema.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated, service_role;
create or replace function private.is_admin() returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.admin_profiles where user_id = auth.uid() and is_admin = true);
$$;
grant execute on function private.is_admin() to anon, authenticated, service_role;
revoke all on function public.is_admin() from public, anon, authenticated, service_role;

-- Replace policies so RLS retains admin authorization without exposing public.is_admin via RPC.
drop policy if exists products_admin_all on public.products;
create policy products_admin_all on public.products for all using (private.is_admin()) with check (private.is_admin());
drop policy if exists settings_admin_all on public.store_settings;
create policy settings_admin_all on public.store_settings for all using (private.is_admin()) with check (private.is_admin());
drop policy if exists orders_admin_all on public.orders;
create policy orders_admin_all on public.orders for all using (private.is_admin()) with check (private.is_admin());
drop policy if exists order_history_admin_all on public.order_status_history;
create policy order_history_admin_all on public.order_status_history for all using (private.is_admin()) with check (private.is_admin());
drop policy if exists payment_verifications_admin_all on public.payment_verifications;
create policy payment_verifications_admin_all on public.payment_verifications for all using (private.is_admin()) with check (private.is_admin());
drop policy if exists product_images_admin_write on storage.objects;
create policy product_images_admin_write on storage.objects for all using (bucket_id = 'product-images' and private.is_admin()) with check (bucket_id = 'product-images' and private.is_admin());
drop policy if exists payment_screenshots_admin_only on storage.objects;
create policy payment_screenshots_admin_only on storage.objects for all using (bucket_id = 'payment-screenshots' and private.is_admin()) with check (bucket_id = 'payment-screenshots' and private.is_admin());

-- Pin the trigger helper search path against search_path hijacking.
create or replace function public.set_updated_at() returns trigger
language plpgsql set search_path = public
as $$
begin new.updated_at = now(); return new; end;
$$;

-- The current guest checkout intentionally has no user_id. Public tables remain
-- RLS-protected and guest operations are available only through validated server routes.
