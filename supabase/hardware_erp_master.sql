-- ==========================================
-- WARE SENSE ERP: MASTER SCHEMA RECONCILIATION
-- ==========================================
-- This script aligns the database with the definitive schema provided in the reconciliation context.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. CLEANUP
DROP VIEW IF EXISTS public.staff_directory CASCADE;
DROP TABLE IF EXISTS public.audit_logs CASCADE;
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
CREATE TABLE IF NOT EXISTS public.audit_logs (
  log_id uuid NOT NULL DEFAULT gen_random_uuid(),
  table_name text NOT NULL,
  record_id text NOT NULL,
  action text NOT NULL,
  old_data jsonb,
  new_data jsonb,
  performed_by text,
  created_at timestamp with time zone DEFAULT now(),
  metadata jsonb,
  CONSTRAINT audit_logs_pkey PRIMARY KEY (log_id)
);

CREATE TABLE IF NOT EXISTS public.system_settings (
  setting_key text NOT NULL,
  setting_value numeric NOT NULL,
  description text DEFAULT ''::text,
  updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT system_settings_pkey PRIMARY KEY (setting_key)
);

-- 3. STAFF & PERSONNEL
CREATE TABLE IF NOT EXISTS public.staffs (
  staff_id text NOT NULL,
  staff_type text NOT NULL CHECK (staff_type = ANY (ARRAY['admin'::text, 'cashier'::text, 'inventory_manager'::text, 'warehouse_staff'::text])),
  email text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  status text NOT NULL DEFAULT 'active'::text CHECK (status = ANY (ARRAY['active'::text, 'inactive'::text])),
  created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT staffs_pkey PRIMARY KEY (staff_id)
);

CREATE TABLE IF NOT EXISTS public.staff_information (
  staff_info_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  staff_id text NOT NULL UNIQUE,
  firstname text NOT NULL,
  lastname text NOT NULL,
  phone_number text,
  CONSTRAINT staff_information_pkey PRIMARY KEY (staff_info_id),
  CONSTRAINT staff_information_staff_id_fkey FOREIGN KEY (staff_id) REFERENCES public.staffs(staff_id) ON DELETE CASCADE
);

-- 4. LOCATIONS & WAREHOUSING
CREATE TABLE IF NOT EXISTS public.warehouses (
  warehouse_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  warehouse_name text NOT NULL,
  location_address text NOT NULL,
  manager_id text,
  is_active boolean DEFAULT true,
  CONSTRAINT warehouses_pkey PRIMARY KEY (warehouse_id),
  CONSTRAINT warehouses_manager_id_fkey FOREIGN KEY (manager_id) REFERENCES public.staffs(staff_id) ON DELETE SET NULL
);

-- 5. SUPPLIERS & PROCUREMENT
CREATE TABLE IF NOT EXISTS public.suppliers (
  supplier_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  supplier_name text NOT NULL,
  contact_person text DEFAULT ''::text,
  phone_number text NOT NULL,
  email text DEFAULT ''::text,
  status text NOT NULL DEFAULT 'active'::text CHECK (status = ANY (ARRAY['active'::text, 'inactive'::text])),
  CONSTRAINT suppliers_pkey PRIMARY KEY (supplier_id)
);

CREATE TABLE IF NOT EXISTS public.supplier_messages (
  message_id uuid NOT NULL DEFAULT gen_random_uuid(),
  supplier_id bigint NOT NULL,
  message_body text NOT NULL,
  status text NOT NULL DEFAULT 'pending'::text CHECK (status = ANY (ARRAY['pending'::text, 'sent'::text, 'failed'::text])),
  sent_at timestamp with time zone,
  CONSTRAINT supplier_messages_pkey PRIMARY KEY (message_id),
  CONSTRAINT supplier_messages_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES public.suppliers(supplier_id) ON DELETE CASCADE
);

-- 6. PRODUCTS & INVENTORY
CREATE TABLE IF NOT EXISTS public.products (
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
  CONSTRAINT products_added_by_fkey FOREIGN KEY (added_by) REFERENCES public.staffs(staff_id) ON DELETE SET NULL,
  CONSTRAINT products_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES public.suppliers(supplier_id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS public.inventory_levels (
  inventory_level_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  product_id bigint NOT NULL,
  warehouse_id bigint NOT NULL,
  quantity integer NOT NULL DEFAULT 0,
  location_aisle text NOT NULL DEFAULT 'TBD'::text,
  stock_minimum integer NOT NULL DEFAULT 5,
  stock_maximum integer NOT NULL DEFAULT 100,
  last_updated timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT inventory_levels_pkey PRIMARY KEY (inventory_level_id),
  CONSTRAINT inventory_levels_unique_node UNIQUE(product_id, warehouse_id),
  CONSTRAINT inventory_levels_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(product_id) ON DELETE CASCADE,
  CONSTRAINT inventory_levels_warehouse_id_fkey FOREIGN KEY (warehouse_id) REFERENCES public.warehouses(warehouse_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS public.inventory_transactions (
  transaction_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  product_id bigint NOT NULL,
  warehouse_id bigint NOT NULL,
  transaction_type text NOT NULL CHECK (transaction_type = ANY (ARRAY['sale'::text, 'restock'::text, 'void_return'::text, 'manual_adjustment'::text, 'transfer_out'::text, 'transfer_in'::text])),
  quantity_change integer NOT NULL,
  reference_id text,
  transaction_date timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT inventory_transactions_pkey PRIMARY KEY (transaction_id),
  CONSTRAINT inventory_transactions_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(product_id) ON DELETE CASCADE,
  CONSTRAINT inventory_transactions_warehouse_id_fkey FOREIGN KEY (warehouse_id) REFERENCES public.warehouses(warehouse_id) ON DELETE CASCADE
);

-- 7. PROCUREMENT & RESTOCKING
CREATE TABLE IF NOT EXISTS public.purchase_orders (
  po_id uuid NOT NULL DEFAULT gen_random_uuid(),
  supplier_id bigint NOT NULL,
  ordered_by text NOT NULL,
  destination_warehouse_id bigint NOT NULL,
  status text NOT NULL DEFAULT 'draft'::text CHECK (status = ANY (ARRAY['draft'::text, 'ordered'::text, 'received'::text, 'cancelled'::text])),
  total_cost numeric NOT NULL DEFAULT 0.00,
  created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
  received_at timestamp with time zone,
  CONSTRAINT purchase_orders_pkey PRIMARY KEY (po_id),
  CONSTRAINT purchase_orders_destination_warehouse_id_fkey FOREIGN KEY (destination_warehouse_id) REFERENCES public.warehouses(warehouse_id) ON DELETE CASCADE,
  CONSTRAINT purchase_orders_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES public.suppliers(supplier_id) ON DELETE CASCADE,
  CONSTRAINT purchase_orders_ordered_by_fkey FOREIGN KEY (ordered_by) REFERENCES public.staffs(staff_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS public.purchase_order_items (
  po_item_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  po_id uuid NOT NULL,
  product_id bigint NOT NULL,
  quantity_ordered integer NOT NULL CHECK (quantity_ordered > 0),
  unit_cost numeric NOT NULL DEFAULT 0.00,
  line_cost numeric GENERATED ALWAYS AS ((quantity_ordered)::numeric * unit_cost) STORED,
  CONSTRAINT purchase_order_items_pkey PRIMARY KEY (po_item_id),
  CONSTRAINT purchase_order_items_po_id_fkey FOREIGN KEY (po_id) REFERENCES public.purchase_orders(po_id) ON DELETE CASCADE,
  CONSTRAINT purchase_order_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(product_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS public.restock_requests (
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
  CONSTRAINT restock_requests_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(product_id) ON DELETE CASCADE,
  CONSTRAINT restock_requests_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES public.suppliers(supplier_id) ON DELETE CASCADE,
  CONSTRAINT restock_requests_requested_by_fkey FOREIGN KEY (requested_by) REFERENCES public.staffs(staff_id) ON DELETE CASCADE
);

-- 8. POS & SALES
CREATE TABLE IF NOT EXISTS public.orders (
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
  CONSTRAINT orders_fulfillment_warehouse_id_fkey FOREIGN KEY (fulfillment_warehouse_id) REFERENCES public.warehouses(warehouse_id) ON DELETE RESTRICT,
  CONSTRAINT orders_cashier_id_fkey FOREIGN KEY (cashier_id) REFERENCES public.staffs(staff_id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS public.order_items (
  item_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  order_id uuid NOT NULL,
  product_id bigint NOT NULL,
  quantity integer NOT NULL DEFAULT 1 CHECK (quantity > 0),
  unit_price numeric NOT NULL DEFAULT 0.00,
  line_total numeric GENERATED ALWAYS AS ((quantity)::numeric * unit_price) STORED,
  CONSTRAINT order_items_pkey PRIMARY KEY (item_id),
  CONSTRAINT order_items_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(order_id) ON DELETE CASCADE,
  CONSTRAINT order_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(product_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS public.delivery_information (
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
  CONSTRAINT delivery_information_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(order_id) ON DELETE CASCADE
);

-- 9. FINANCE
CREATE TABLE IF NOT EXISTS public.expenses (
  expense_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  description text NOT NULL DEFAULT ''::text,
  amount numeric NOT NULL DEFAULT 0.00,
  expense_date timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
  category text NOT NULL DEFAULT 'General'::text,
  status text NOT NULL DEFAULT 'completed'::text CHECK (status = ANY (ARRAY['pending'::text, 'completed'::text, 'cancelled'::text])),
  reference_po_id uuid,
  logged_by text,
  CONSTRAINT expenses_pkey PRIMARY KEY (expense_id),
  CONSTRAINT expenses_logged_by_fkey FOREIGN KEY (logged_by) REFERENCES public.staffs(staff_id) ON DELETE SET NULL
);

-- 10. BUSINESS INTELLIGENCE RPCs

-- A. Staff Directory View (Masked Passwords)
CREATE OR REPLACE VIEW public.staff_directory AS
SELECT
  s.staff_id,
  s.staff_type,
  s.email,
  s.status,
  si.firstname,
  si.lastname,
  si.phone_number
FROM public.staffs s
JOIN public.staff_information si ON s.staff_id = si.staff_id;

-- B. Authentication Engine (SHA-256)
CREATE OR REPLACE FUNCTION public.authenticate_staff(login_identifier text, login_password text)
RETURNS TABLE (
  staff_id text,
  staff_type text,
  email text,
  firstname text,
  lastname text
) LANGUAGE sql SECURITY DEFINER AS $$
  SELECT
    s.staff_id,
    s.staff_type,
    s.email,
    si.firstname,
    si.lastname
  FROM public.staffs s
  JOIN public.staff_information si ON si.staff_id = s.staff_id
  WHERE (lower(s.email) = lower(login_identifier) OR lower(s.staff_id) = lower(login_identifier))
    AND s.password_hash = encode(digest(login_password, 'sha256'), 'hex')
    AND s.status = 'active'
  LIMIT 1;
$$;

-- C. Inventory Health Engine
CREATE OR REPLACE FUNCTION public.get_inventory_health()
RETURNS TABLE (
  product_id bigint,
  product_name text,
  total_stock bigint,
  max_threshold integer,
  health_status text,
  valuation numeric
) LANGUAGE plpgsql AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.product_id,
    p.product_name,
    COALESCE(SUM(il.quantity), 0)::bigint as total_stock,
    COALESCE(SUM(il.stock_maximum), 0)::integer as max_threshold,
    CASE 
      WHEN COALESCE(SUM(il.quantity), 0) <= 0 THEN 'OUT'
      WHEN COALESCE(SUM(il.quantity), 0) < COALESCE(SUM(il.stock_minimum), 0) THEN 'LOW'
      ELSE 'HEALTHY'
    END as health_status,
    (p.price * COALESCE(SUM(il.quantity), 0))::numeric as valuation
  FROM public.products p
  LEFT JOIN public.inventory_levels il ON p.product_id = il.product_id
  GROUP BY p.product_id, p.product_name, p.price;
END;
$$;

-- D. Warehouse Valuation Engine
CREATE OR REPLACE FUNCTION public.get_warehouse_valuations()
RETURNS TABLE (
  warehouse_id bigint,
  warehouse_name text,
  total_items bigint,
  monetary_value numeric
) LANGUAGE plpgsql AS $$
BEGIN
  RETURN QUERY
  SELECT 
    w.warehouse_id,
    w.warehouse_name,
    COALESCE(SUM(il.quantity), 0)::bigint as total_items,
    COALESCE(SUM(il.quantity * p.price), 0)::numeric as monetary_value
  FROM public.warehouses w
  LEFT JOIN public.inventory_levels il ON w.warehouse_id = il.warehouse_id
  LEFT JOIN public.products p ON il.product_id = p.product_id
  GROUP BY w.warehouse_id, w.warehouse_name;
END;
$$;

-- E. Unified Financial Summary
CREATE OR REPLACE FUNCTION public.get_financial_summary()
RETURNS json LANGUAGE plpgsql AS $$
DECLARE
    result json;
BEGIN
    SELECT json_build_object(
        'total_revenue', COALESCE((SELECT SUM(total_amount) FROM public.orders WHERE NOT is_void), 0),
        'total_expenses', COALESCE((SELECT SUM(amount) FROM public.expenses WHERE status = 'completed'), 0),
        'net_profit', (COALESCE((SELECT SUM(total_amount) FROM public.orders WHERE NOT is_void), 0) - COALESCE((SELECT SUM(amount) FROM public.expenses WHERE status = 'completed'), 0)),
        'cash_balance', (COALESCE((SELECT SUM(total_amount) FROM public.orders WHERE NOT is_void), 0) - COALESCE((SELECT SUM(amount) FROM public.expenses WHERE status = 'completed'), 0)),
        'low_stock_count', (SELECT COUNT(*) FROM public.get_inventory_health() WHERE health_status = 'LOW'),
        'orders_today', (SELECT COUNT(*) FROM public.orders WHERE date_time >= CURRENT_DATE AND NOT is_void),
        'revenue_today', COALESCE((SELECT SUM(total_amount) FROM public.orders WHERE date_time >= CURRENT_DATE AND NOT is_void), 0),
        'total_accounts_receivable', COALESCE((SELECT SUM(total_amount) FROM public.orders WHERE payment_status = 'pending' AND NOT is_void), 0),
        'total_accounts_payable', (
            COALESCE((SELECT SUM(total_cost) FROM public.purchase_orders WHERE status = 'ordered'), 0) + 
            COALESCE((SELECT SUM(amount) FROM public.expenses WHERE status = 'pending'), 0)
        )
    ) INTO result;
    RETURN result;
END;
$$;

-- F. Staff Management Suite
CREATE OR REPLACE FUNCTION public.create_staff_account(
  new_staff_id text,
  new_staff_type text,
  new_email text,
  new_password text,
  new_firstname text,
  new_lastname text,
  new_phone_number text,
  new_status text DEFAULT 'active'
) RETURNS TABLE (staff_id text, email text, staff_type text) LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO public.staffs (staff_id, staff_type, email, password_hash, status)
  VALUES (new_staff_id, new_staff_type, lower(new_email), encode(digest(new_password, 'sha256'), 'hex'), new_status);

  INSERT INTO public.staff_information (staff_id, firstname, lastname, phone_number)
  VALUES (new_staff_id, new_firstname, new_lastname, new_phone_number);

  RETURN QUERY SELECT s.staff_id, s.email, s.staff_type FROM public.staffs s WHERE s.staff_id = new_staff_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.update_staff_account(
  target_staff_id text,
  next_staff_type text,
  next_email text,
  next_firstname text,
  next_lastname text,
  next_phone_number text
) RETURNS TABLE (staff_id text, email text, staff_type text) LANGUAGE plpgsql AS $$
BEGIN
  UPDATE public.staffs SET staff_type = next_staff_type, email = lower(next_email) WHERE staff_id = target_staff_id;
  UPDATE public.staff_information SET firstname = next_firstname, lastname = next_lastname, phone_number = next_phone_number WHERE staff_id = target_staff_id;
  RETURN QUERY SELECT s.staff_id, s.email, s.staff_type FROM public.staffs s WHERE s.staff_id = target_staff_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.update_staff_profile(
  target_staff_id text,
  next_firstname text,
  next_lastname text,
  next_phone_number text
) RETURNS TABLE (staff_id text, firstname text, lastname text) LANGUAGE plpgsql AS $$
BEGIN
  UPDATE public.staff_information
  SET firstname = next_firstname, lastname = next_lastname, phone_number = next_phone_number
  WHERE staff_id = target_staff_id;

  RETURN QUERY SELECT si.staff_id, si.firstname, si.lastname FROM public.staff_information si WHERE si.staff_id = target_staff_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.change_staff_password(
  target_staff_id text,
  current_password text,
  next_password text
) RETURNS boolean LANGUAGE plpgsql AS $$
DECLARE
  matched_staff_id text;
BEGIN
  SELECT s.staff_id INTO matched_staff_id FROM public.staffs s
  WHERE s.staff_id = target_staff_id AND s.password_hash = encode(digest(current_password, 'sha256'), 'hex') AND s.status = 'active';

  IF matched_staff_id IS NULL THEN RETURN false; END IF;
  UPDATE public.staffs SET password_hash = encode(digest(next_password, 'sha256'), 'hex') WHERE staff_id = target_staff_id;
  RETURN true;
END;
$$;

CREATE OR REPLACE FUNCTION public.delete_staff_account(target_staff_id text)
RETURNS TABLE (staff_id text) LANGUAGE plpgsql AS $$
BEGIN
  DELETE FROM public.staffs WHERE staff_id = target_staff_id;
  RETURN QUERY SELECT target_staff_id;
END;
$$;

-- 15. PROCUREMENT ANALYTICS
DROP FUNCTION IF EXISTS public.get_supplier_performance_summary();
CREATE OR REPLACE FUNCTION public.get_supplier_performance_summary()
RETURNS TABLE (
    supplier_id bigint,
    supplier_name text,
    total_orders bigint,
    total_spend numeric,
    avg_delivery_days numeric,
    last_order_date timestamp with time zone
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        s.supplier_id,
        s.supplier_name,
        COUNT(po.po_id)::bigint,
        COALESCE(SUM(po.total_cost), 0)::numeric,
        COALESCE(AVG(EXTRACT(EPOCH FROM (po.received_at - po.created_at))/86400), 0)::numeric,
        MAX(po.created_at)
    FROM public.suppliers s
    LEFT JOIN public.purchase_orders po ON s.supplier_id = po.supplier_id
    GROUP BY s.supplier_id, s.supplier_name;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 16. UNIFIED TRANSACTION HISTORY (FOR POS LEDGER)
DROP FUNCTION IF EXISTS public.get_transaction_history(text, text, integer, integer);
CREATE OR REPLACE FUNCTION public.get_transaction_history(
    p_search_query text DEFAULT NULL,
    p_filter_type text DEFAULT 'all',
    p_limit integer DEFAULT 50,
    p_offset integer DEFAULT 0
)
RETURNS TABLE (
    id uuid,
    order_id uuid,
    order_type text,
    total_amount numeric,
    payment_status text,
    date_time timestamp with time zone,
    cashier_id text,
    warehouse_name text,
    is_void boolean
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        o.order_id,
        o.order_id as order_id,
        o.order_type,
        o.total_amount,
        o.payment_status,
        o.date_time,
        o.cashier_id,
        w.warehouse_name,
        o.is_void
    FROM public.orders o
    LEFT JOIN public.warehouses w ON o.fulfillment_warehouse_id = w.warehouse_id
    WHERE (p_search_query IS NULL OR o.order_id::text ILIKE '%' || p_search_query || '%')
      AND (p_filter_type = 'all' OR o.order_type = p_filter_type)
    ORDER BY o.date_time DESC
    LIMIT p_limit OFFSET p_offset;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
