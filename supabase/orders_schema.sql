create table if not exists public.orders_instore (
  order_instore_id text primary key,
  date_time timestamptz not null,
  cashier_id text not null,
  total integer not null default 0,
  is_void boolean not null default false
);

create index if not exists orders_instore_date_time_idx on public.orders_instore (date_time desc);
create index if not exists orders_instore_is_void_idx on public.orders_instore (is_void);

create table if not exists public.orders_instore_items (
  item_id bigint primary key,
  order_id text not null,
  product_id bigint not null
);

create index if not exists orders_instore_items_order_id_idx on public.orders_instore_items (order_id);
create index if not exists orders_instore_items_product_id_idx on public.orders_instore_items (product_id);

create table if not exists public.orders_delivery (
  order_delivery_id text primary key,
  date_time timestamptz not null,
  cashier_id text not null,
  total integer not null default 0,
  is_void boolean not null default false
);

create index if not exists orders_delivery_date_time_idx on public.orders_delivery (date_time desc);
create index if not exists orders_delivery_is_void_idx on public.orders_delivery (is_void);

create table if not exists public.orders_delivery_information (
  orders_delivery_information_id bigint primary key,
  order_delivery_id text not null,
  recipient text not null default '',
  phone bigint not null default 0,
  location text not null default '',
  distance text not null default '',
  delivery_fee integer not null default 0,
  driver text not null default '',
  preferred_time timestamptz null
);

create unique index if not exists orders_delivery_information_order_delivery_id_uidx on public.orders_delivery_information (order_delivery_id);
create index if not exists orders_delivery_information_recipient_idx on public.orders_delivery_information (recipient);

create table if not exists public.orders_delivery_items (
  item_id bigint primary key,
  order_id text not null,
  product_id bigint not null
);

create index if not exists orders_delivery_items_order_id_idx on public.orders_delivery_items (order_id);
create index if not exists orders_delivery_items_product_id_idx on public.orders_delivery_items (product_id);

alter table public.orders_instore enable row level security;
alter table public.orders_instore_items enable row level security;
alter table public.orders_delivery enable row level security;
alter table public.orders_delivery_information enable row level security;
alter table public.orders_delivery_items enable row level security;

drop policy if exists "Allow public read access on orders_instore" on public.orders_instore;
create policy "Allow public read access on orders_instore"
on public.orders_instore
for select
to anon, authenticated
using (true);

drop policy if exists "Allow public insert access on orders_instore" on public.orders_instore;
create policy "Allow public insert access on orders_instore"
on public.orders_instore
for insert
to anon, authenticated
with check (true);

drop policy if exists "Allow public update access on orders_instore" on public.orders_instore;
create policy "Allow public update access on orders_instore"
on public.orders_instore
for update
to anon, authenticated
using (true)
with check (true);

drop policy if exists "Allow public delete access on orders_instore" on public.orders_instore;
create policy "Allow public delete access on orders_instore"
on public.orders_instore
for delete
to anon, authenticated
using (true);

drop policy if exists "Allow public read access on orders_instore_items" on public.orders_instore_items;
create policy "Allow public read access on orders_instore_items"
on public.orders_instore_items
for select
to anon, authenticated
using (true);

drop policy if exists "Allow public insert access on orders_instore_items" on public.orders_instore_items;
create policy "Allow public insert access on orders_instore_items"
on public.orders_instore_items
for insert
to anon, authenticated
with check (true);

drop policy if exists "Allow public update access on orders_instore_items" on public.orders_instore_items;
create policy "Allow public update access on orders_instore_items"
on public.orders_instore_items
for update
to anon, authenticated
using (true)
with check (true);

drop policy if exists "Allow public delete access on orders_instore_items" on public.orders_instore_items;
create policy "Allow public delete access on orders_instore_items"
on public.orders_instore_items
for delete
to anon, authenticated
using (true);

drop policy if exists "Allow public read access on orders_delivery" on public.orders_delivery;
create policy "Allow public read access on orders_delivery"
on public.orders_delivery
for select
to anon, authenticated
using (true);

drop policy if exists "Allow public insert access on orders_delivery" on public.orders_delivery;
create policy "Allow public insert access on orders_delivery"
on public.orders_delivery
for insert
to anon, authenticated
with check (true);

drop policy if exists "Allow public update access on orders_delivery" on public.orders_delivery;
create policy "Allow public update access on orders_delivery"
on public.orders_delivery
for update
to anon, authenticated
using (true)
with check (true);

drop policy if exists "Allow public delete access on orders_delivery" on public.orders_delivery;
create policy "Allow public delete access on orders_delivery"
on public.orders_delivery
for delete
to anon, authenticated
using (true);

drop policy if exists "Allow public read access on orders_delivery_information" on public.orders_delivery_information;
create policy "Allow public read access on orders_delivery_information"
on public.orders_delivery_information
for select
to anon, authenticated
using (true);

drop policy if exists "Allow public insert access on orders_delivery_information" on public.orders_delivery_information;
create policy "Allow public insert access on orders_delivery_information"
on public.orders_delivery_information
for insert
to anon, authenticated
with check (true);

drop policy if exists "Allow public update access on orders_delivery_information" on public.orders_delivery_information;
create policy "Allow public update access on orders_delivery_information"
on public.orders_delivery_information
for update
to anon, authenticated
using (true)
with check (true);

drop policy if exists "Allow public delete access on orders_delivery_information" on public.orders_delivery_information;
create policy "Allow public delete access on orders_delivery_information"
on public.orders_delivery_information
for delete
to anon, authenticated
using (true);

drop policy if exists "Allow public read access on orders_delivery_items" on public.orders_delivery_items;
create policy "Allow public read access on orders_delivery_items"
on public.orders_delivery_items
for select
to anon, authenticated
using (true);

drop policy if exists "Allow public insert access on orders_delivery_items" on public.orders_delivery_items;
create policy "Allow public insert access on orders_delivery_items"
on public.orders_delivery_items
for insert
to anon, authenticated
with check (true);

drop policy if exists "Allow public update access on orders_delivery_items" on public.orders_delivery_items;
create policy "Allow public update access on orders_delivery_items"
on public.orders_delivery_items
for update
to anon, authenticated
using (true)
with check (true);

drop policy if exists "Allow public delete access on orders_delivery_items" on public.orders_delivery_items;
create policy "Allow public delete access on orders_delivery_items"
on public.orders_delivery_items
for delete
to anon, authenticated
using (true);
