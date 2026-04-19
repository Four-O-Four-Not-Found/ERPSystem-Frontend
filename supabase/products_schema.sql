create table if not exists public.products (
  product_id bigint primary key,
  sku text not null unique,
  product_name text not null,
  category text not null default '',
  stocks integer not null default 0,
  stock_maximum integer not null default 0,
  status text not null check (status in ('in_stock', 'low', 'out')),
  price integer not null default 0,
  added_by text not null,
  supplier_id bigint null
);

create index if not exists products_category_idx on public.products (category);
create index if not exists products_status_idx on public.products (status);
create index if not exists products_supplier_id_idx on public.products (supplier_id);

alter table public.products enable row level security;

drop policy if exists "Allow public read access on products" on public.products;
create policy "Allow public read access on products"
on public.products
for select
to anon, authenticated
using (true);

drop policy if exists "Allow public insert access on products" on public.products;
create policy "Allow public insert access on products"
on public.products
for insert
to anon, authenticated
with check (true);

drop policy if exists "Allow public update access on products" on public.products;
create policy "Allow public update access on products"
on public.products
for update
to anon, authenticated
using (true)
with check (true);

drop policy if exists "Allow public delete access on products" on public.products;
create policy "Allow public delete access on products"
on public.products
for delete
to anon, authenticated
using (true);
