-- Make real storefront order capture reliable on projects where the initial
-- migration was partially applied, and enable the admin realtime order feed.

create sequence if not exists public.order_number_seq start 1001;

create or replace function public.next_order_id()
returns text
language plpgsql
security definer
set search_path = public
as $$
begin
  return 'ORD-' || nextval('public.order_number_seq')::text;
end;
$$;

grant execute on function public.next_order_id() to anon, authenticated, service_role;

grant usage, select on sequence public.order_number_seq to anon, authenticated, service_role;

do $$
begin
  alter publication supabase_realtime add table public.orders;
exception
  when duplicate_object then null;
  when undefined_object then null;
end;
$$;
