-- Store one inventory count per catalogue product; never create duplicate product rows.
alter table public.products add column if not exists stock_quantity integer not null default 10;

update public.products
set stock_quantity = 10
where stock_quantity is null or stock_quantity < 0;

alter table public.products drop constraint if exists products_stock_quantity_check;
alter table public.products add constraint products_stock_quantity_check check (stock_quantity >= 0);
