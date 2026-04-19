-- ==========================================
-- WARE SENSE ERP: MASTER SCHEMA RECONCILIATION
-- ==========================================
-- This script aligns the database with the definitive schema provided in the reconciliation context.

-- 1. CLEANUP (Nuke existing to ensure consistency)
DROP TABLE IF EXISTS public.AuditLogs CASCADE;
DROP TABLE IF EXISTS public.delivery_information CASCADE;
DROP TABLE IF EXISTS public.expenses CASCADE;
DROP TABLE IF EXISTS public.inventory_levels CASCADE;
DROP TABLE IF EXISTS public.inventory_transactions CASCADE;
DROP TABLE IF EXISTS public.order_items CASCADE;
DROP TABLE IF EXISTS public.orders CASCADE;
DROP TABLE IF EXISTS public.products CASCADE;
DROP TABLE IF EXISTS public.purchase_order_items CASCADE;
DROP TABLE IF EXISTS public.purchase_orders CASCADE;
DROP TABLE IF EXISTS public.restock_requests CASCADE;
DROP TABLE IF EXISTS public.staff_information CASCADE;
DROP TABLE IF EXISTS public.staffs CASCADE;
DROP TABLE IF EXISTS public.supplier_messages CASCADE;
DROP TABLE IF EXISTS public.suppliers CASCADE;
DROP TABLE IF EXISTS public.system_settings CASCADE;
DROP TABLE IF EXISTS public.warehouses CASCADE;

-- 2. CORE SYSTEM TABLES
CREATE TABLE public.AuditLogs (
  LogId uuid NOT NULL DEFAULT gen_random_uuid(),
  TableName text NOT NULL,
  RecordId text NOT NULL,
  Action text NOT NULL,
  OldData jsonb,
  NewData jsonb,
  PerformedBy text,
  CreatedAt timestamp with time zone DEFAULT now(),
  Metadata jsonb,
  CONSTRAINT AuditLogs_pkey PRIMARY KEY (LogId)
);

CREATE TABLE public.system_settings (
  setting_key text NOT NULL,
  setting_value numeric NOT NULL,
  description text DEFAULT ''::text,
  updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT system_settings_pkey PRIMARY KEY (setting_key)
);

-- 3. STAFF & PERSONNEL
CREATE TABLE public.staffs (
  staff_id text NOT NULL,
  staff_type text NOT NULL CHECK (staff_type = ANY (ARRAY['admin'::text, 'cashier'::text, 'inventory_manager'::text, 'warehouse_staff'::text])),
  email text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  status text NOT NULL DEFAULT 'active'::text CHECK (status = ANY (ARRAY['active'::text, 'inactive'::text])),
  created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT staffs_pkey PRIMARY KEY (staff_id)
);

CREATE TABLE public.staff_information (
  staff_info_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  staff_id text NOT NULL UNIQUE,
  firstname text NOT NULL,
  lastname text NOT NULL,
  phone_number text,
  CONSTRAINT staff_information_pkey PRIMARY KEY (staff_info_id),
  CONSTRAINT staff_information_staff_id_fkey FOREIGN KEY (staff_id) REFERENCES public.staffs(staff_id)
);

-- 4. LOCATIONS & WAREHOUSING
CREATE TABLE public.warehouses (
  warehouse_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  warehouse_name text NOT NULL,
  location_address text NOT NULL,
  manager_id text,
  is_active boolean DEFAULT true,
  CONSTRAINT warehouses_pkey PRIMARY KEY (warehouse_id),
  CONSTRAINT warehouses_manager_id_fkey FOREIGN KEY (manager_id) REFERENCES public.staffs(staff_id)
);

-- 5. SUPPLIERS & PROCUREMENT
CREATE TABLE public.suppliers (
  supplier_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  supplier_name text NOT NULL,
  contact_person text DEFAULT ''::text,
  phone_number text NOT NULL,
  email text DEFAULT ''::text,
  status text NOT NULL DEFAULT 'active'::text CHECK (status = ANY (ARRAY['active'::text, 'inactive'::text])),
  CONSTRAINT suppliers_pkey PRIMARY KEY (supplier_id)
);

CREATE TABLE public.supplier_messages (
  message_id uuid NOT NULL DEFAULT gen_random_uuid(),
  supplier_id bigint NOT NULL,
  message_body text NOT NULL,
  status text NOT NULL DEFAULT 'pending'::text CHECK (status = ANY (ARRAY['pending'::text, 'sent'::text, 'failed'::text])),
  sent_at timestamp with time zone,
  CONSTRAINT supplier_messages_pkey PRIMARY KEY (message_id),
  CONSTRAINT supplier_messages_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES public.suppliers(supplier_id)
);

-- 6. PRODUCTS & INVENTORY
CREATE TABLE public.products (
  product_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  sku text NOT NULL UNIQUE,
  product_name text NOT NULL,
  category text NOT NULL DEFAULT ''::text,
  unit_of_measure text NOT NULL DEFAULT 'piece'::text CHECK (unit_of_measure = ANY (ARRAY['piece'::text, 'kg'::text, 'meter'::text, 'box'::text, 'liter'::text])),
  weight_kg numeric NOT NULL DEFAULT 0.00,
  price numeric NOT NULL DEFAULT 0.00,
  added_by text NOT NULL,
  supplier_id bigint,
  updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT products_pkey PRIMARY KEY (product_id),
  CONSTRAINT products_added_by_fkey FOREIGN KEY (added_by) REFERENCES public.staffs(staff_id),
  CONSTRAINT products_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES public.suppliers(supplier_id)
);

CREATE TABLE public.inventory_levels (
  inventory_level_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  product_id bigint NOT NULL,
  warehouse_id bigint NOT NULL,
  quantity integer NOT NULL DEFAULT 0,
  location_aisle text NOT NULL DEFAULT 'TBD'::text,
  stock_minimum integer NOT NULL DEFAULT 5,
  stock_maximum integer NOT NULL DEFAULT 100,
  last_updated timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT inventory_levels_pkey PRIMARY KEY (inventory_level_id),
  CONSTRAINT inventory_levels_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(product_id),
  CONSTRAINT inventory_levels_warehouse_id_fkey FOREIGN KEY (warehouse_id) REFERENCES public.warehouses(warehouse_id)
);

CREATE TABLE public.inventory_transactions (
  transaction_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  product_id bigint NOT NULL,
  warehouse_id bigint NOT NULL,
  transaction_type text NOT NULL CHECK (transaction_type = ANY (ARRAY['sale'::text, 'restock'::text, 'void_return'::text, 'manual_adjustment'::text, 'transfer_out'::text, 'transfer_in'::text])),
  quantity_change integer NOT NULL,
  reference_id text,
  transaction_date timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT inventory_transactions_pkey PRIMARY KEY (transaction_id),
  CONSTRAINT inventory_transactions_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(product_id),
  CONSTRAINT inventory_transactions_warehouse_id_fkey FOREIGN KEY (warehouse_id) REFERENCES public.warehouses(warehouse_id)
);

-- 7. PROCUREMENT & RESTOCKING
CREATE TABLE public.purchase_orders (
  po_id uuid NOT NULL DEFAULT gen_random_uuid(),
  supplier_id bigint NOT NULL,
  ordered_by text NOT NULL,
  destination_warehouse_id bigint NOT NULL,
  status text NOT NULL DEFAULT 'draft'::text CHECK (status = ANY (ARRAY['draft'::text, 'ordered'::text, 'received'::text, 'cancelled'::text])),
  total_cost numeric NOT NULL DEFAULT 0.00,
  created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
  received_at timestamp with time zone,
  CONSTRAINT purchase_orders_pkey PRIMARY KEY (po_id),
  CONSTRAINT purchase_orders_destination_warehouse_id_fkey FOREIGN KEY (destination_warehouse_id) REFERENCES public.warehouses(warehouse_id),
  CONSTRAINT purchase_orders_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES public.suppliers(supplier_id),
  CONSTRAINT purchase_orders_ordered_by_fkey FOREIGN KEY (ordered_by) REFERENCES public.staffs(staff_id)
);

CREATE TABLE public.purchase_order_items (
  po_item_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  po_id uuid NOT NULL,
  product_id bigint NOT NULL,
  quantity_ordered integer NOT NULL CHECK (quantity_ordered > 0),
  unit_cost numeric NOT NULL DEFAULT 0.00,
  line_cost numeric GENERATED ALWAYS AS ((quantity_ordered)::numeric * unit_cost) STORED,
  CONSTRAINT purchase_order_items_pkey PRIMARY KEY (po_item_id),
  CONSTRAINT purchase_order_items_po_id_fkey FOREIGN KEY (po_id) REFERENCES public.purchase_orders(po_id),
  CONSTRAINT purchase_order_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(product_id)
);

CREATE TABLE public.restock_requests (
  request_id uuid NOT NULL DEFAULT gen_random_uuid(),
  product_id bigint NOT NULL,
  supplier_id bigint NOT NULL,
  quantity integer NOT NULL,
  amount numeric NOT NULL DEFAULT 0.00,
  notes text DEFAULT ''::text,
  requested_by text NOT NULL,
  requested_at timestamp with time zone DEFAULT now(),
  status text NOT NULL DEFAULT 'pending'::text CHECK (status = ANY (ARRAY['pending'::text, 'approved'::text, 'rejected'::text])),
  admin_reason text DEFAULT ''::text,
  date_to_deliver timestamp with time zone,
  CONSTRAINT restock_requests_pkey PRIMARY KEY (request_id),
  CONSTRAINT restock_requests_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(product_id),
  CONSTRAINT restock_requests_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES public.suppliers(supplier_id),
  CONSTRAINT restock_requests_requested_by_fkey FOREIGN KEY (requested_by) REFERENCES public.staffs(staff_id)
);

-- 8. POS & SALES
CREATE TABLE public.orders (
  order_id uuid NOT NULL DEFAULT gen_random_uuid(),
  order_type text NOT NULL CHECK (order_type = ANY (ARRAY['instore'::text, 'delivery'::text])),
  payment_status text NOT NULL DEFAULT 'pending'::text CHECK (payment_status = ANY (ARRAY['pending'::text, 'paid'::text, 'refunded'::text])),
  fulfillment_warehouse_id bigint NOT NULL,
  date_time timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
  cashier_id text NOT NULL,
  subtotal numeric NOT NULL DEFAULT 0.00,
  tax_amount numeric NOT NULL DEFAULT 0.00,
  delivery_fee numeric NOT NULL DEFAULT 0.00,
  total_amount numeric NOT NULL DEFAULT 0.00,
  is_void boolean NOT NULL DEFAULT false,
  CONSTRAINT orders_pkey PRIMARY KEY (order_id),
  CONSTRAINT orders_fulfillment_warehouse_id_fkey FOREIGN KEY (fulfillment_warehouse_id) REFERENCES public.warehouses(warehouse_id),
  CONSTRAINT orders_cashier_id_fkey FOREIGN KEY (cashier_id) REFERENCES public.staffs(staff_id)
);

CREATE TABLE public.order_items (
  item_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  order_id uuid NOT NULL,
  product_id bigint NOT NULL,
  quantity integer NOT NULL DEFAULT 1 CHECK (quantity > 0),
  unit_price numeric NOT NULL DEFAULT 0.00,
  line_total numeric GENERATED ALWAYS AS ((quantity)::numeric * unit_price) STORED,
  CONSTRAINT order_items_pkey PRIMARY KEY (item_id),
  CONSTRAINT order_items_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(order_id),
  CONSTRAINT order_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(product_id)
);

CREATE TABLE public.delivery_information (
  delivery_info_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  order_id uuid NOT NULL UNIQUE,
  recipient text NOT NULL DEFAULT ''::text,
  phone text NOT NULL,
  location text NOT NULL DEFAULT ''::text,
  total_weight_kg numeric DEFAULT 0.00,
  distance_km numeric DEFAULT 0.00,
  gas_price_at_time numeric DEFAULT 0.00,
  driver text DEFAULT ''::text,
  preferred_time timestamp with time zone,
  delivery_status text DEFAULT 'pending'::text CHECK (delivery_status = ANY (ARRAY['pending'::text, 'in_transit'::text, 'delivered'::text, 'failed'::text])),
  CONSTRAINT delivery_information_pkey PRIMARY KEY (delivery_info_id),
  CONSTRAINT delivery_information_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(order_id)
);

-- 9. FINANCE
CREATE TABLE public.expenses (
  expense_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  description text NOT NULL DEFAULT ''::text,
  amount numeric NOT NULL DEFAULT 0.00,
  expense_date timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
  category text NOT NULL DEFAULT 'General'::text,
  reference_po_id uuid,
  logged_by text,
  CONSTRAINT expenses_pkey PRIMARY KEY (expense_id),
  CONSTRAINT expenses_logged_by_fkey FOREIGN KEY (logged_by) REFERENCES public.staffs(staff_id)
);
