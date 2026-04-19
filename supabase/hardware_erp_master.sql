-- ==========================================
-- STEP 0: THE GREAT PURGE (Nuke everything!)
-- ==========================================
DROP VIEW IF EXISTS public.staff_directory CASCADE;
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users CASCADE;
DROP FUNCTION IF EXISTS public.handle_new_staff() CASCADE;
DROP FUNCTION IF EXISTS public.authenticate_staff(text, text) CASCADE;

DROP TABLE IF EXISTS public.delivery_information CASCADE;
DROP TABLE IF EXISTS public.order_items CASCADE;
DROP TABLE IF EXISTS public.orders CASCADE;
DROP TABLE IF EXISTS public.purchase_order_items CASCADE;
DROP TABLE IF EXISTS public.purchase_orders CASCADE;
DROP TABLE IF EXISTS public.products CASCADE;
DROP TABLE IF EXISTS public.supplier_messages CASCADE;
DROP TABLE IF EXISTS public.suppliers CASCADE;
DROP TABLE IF EXISTS public.staff_information CASCADE;
DROP TABLE IF EXISTS public.staffs CASCADE;
DROP TABLE IF EXISTS public.system_settings CASCADE;

-- Enable pgcrypto for manual password hashing
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ==========================================
-- STEP 1: SYSTEM SETTINGS
-- ==========================================
CREATE TABLE public.system_settings (
  setting_key text NOT NULL,
  setting_value numeric(10,4) NOT NULL,
  description text DEFAULT '',
  updated_at timestamp with time zone DEFAULT now(),
  CONSTRAINT system_settings_pkey PRIMARY KEY (setting_key)
);

INSERT INTO public.system_settings (setting_key, setting_value, description) VALUES
  ('tax_rate', 0.12, 'Standard 12% product tax'),
  ('gas_price_per_liter', 65.00, 'Current gas price for heavy truck delivery calculations'),
  ('base_delivery_fee', 150.00, 'Higher base fee for flatbed/heavy deliveries');


-- ==========================================
-- STEP 2: STAFFS & AUTHENTICATION (NO AUTH.USERS DEPENDENCY)
-- ==========================================
CREATE TABLE public.staffs (
  staff_id text NOT NULL,
  staff_type text NOT NULL CHECK (staff_type IN ('admin', 'cashier', 'inventory_manager')),
  email text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  CONSTRAINT staffs_pkey PRIMARY KEY (staff_id)
);

CREATE TABLE public.staff_information (
  staff_info_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  staff_id text NOT NULL UNIQUE,
  firstname text NOT NULL,
  lastname text NOT NULL,
  phone_number text, 
  CONSTRAINT staff_information_pkey PRIMARY KEY (staff_info_id),
  CONSTRAINT staff_information_staff_id_fkey FOREIGN KEY (staff_id) REFERENCES public.staffs(staff_id) ON DELETE CASCADE
);

-- Custom Authentication Function
CREATE OR REPLACE FUNCTION public.authenticate_staff(login_identifier text, login_password text)
RETURNS TABLE (
  staff_id text,
  staff_type text,
  email text,
  firstname text,
  lastname text
) 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    s.staff_id,
    s.staff_type,
    s.email,
    si.firstname,
    si.lastname
  FROM public.staffs s
  JOIN public.staff_information si ON s.staff_id = si.staff_id
  WHERE 
    (lower(s.email) = lower(login_identifier) OR lower(s.staff_id) = lower(login_identifier))
    AND s.password_hash = encode(digest(login_password, 'sha256'), 'hex')
    AND s.status = 'active'
  LIMIT 1;
END;
$$;


-- ==========================================
-- STEP 3: SUPPLIERS & COMMUNICATIONS
-- ==========================================
CREATE TABLE public.suppliers (
  supplier_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  supplier_name text NOT NULL,
  contact_person text DEFAULT '',
  phone_number text NOT NULL, 
  email text DEFAULT '',
  status text NOT NULL DEFAULT 'active',
  CONSTRAINT suppliers_pkey PRIMARY KEY (supplier_id)
);

CREATE TABLE public.supplier_messages (
  message_id uuid DEFAULT gen_random_uuid() NOT NULL,
  supplier_id bigint NOT NULL,
  message_body text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed')),
  sent_at timestamp with time zone,
  CONSTRAINT supplier_messages_pkey PRIMARY KEY (message_id),
  CONSTRAINT supplier_messages_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES public.suppliers(supplier_id) ON DELETE CASCADE
);


-- ==========================================
-- STEP 4: HARDWARE PRODUCTS
-- ==========================================
CREATE TABLE public.products (
  product_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  sku text NOT NULL UNIQUE,
  product_name text NOT NULL,
  category text NOT NULL DEFAULT '',
  unit_of_measure text NOT NULL DEFAULT 'piece' CHECK (unit_of_measure IN ('piece', 'kg', 'meter', 'box', 'liter')),
  location_aisle text NOT NULL DEFAULT 'TBD',
  weight_kg numeric(8,2) NOT NULL DEFAULT 0.00, 
  stocks integer NOT NULL DEFAULT 0,
  stock_maximum integer NOT NULL DEFAULT 0,
  status text NOT NULL CHECK (status IN ('in_stock', 'low', 'out')),
  price numeric(12,2) NOT NULL DEFAULT 0.00,
  added_by text NOT NULL,
  supplier_id bigint,
  CONSTRAINT products_pkey PRIMARY KEY (product_id),
  CONSTRAINT products_added_by_fkey FOREIGN KEY (added_by) REFERENCES public.staffs(staff_id) ON DELETE SET NULL,
  CONSTRAINT products_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES public.suppliers(supplier_id) ON DELETE SET NULL
);


-- ==========================================
-- STEP 5: PURCHASE ORDERS
-- ==========================================
CREATE TABLE public.purchase_orders (
  po_id uuid DEFAULT gen_random_uuid() NOT NULL,
  supplier_id bigint NOT NULL,
  ordered_by text NOT NULL,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'ordered_via_sms', 'received', 'cancelled')),
  total_cost numeric(12,2) NOT NULL DEFAULT 0.00,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT purchase_orders_pkey PRIMARY KEY (po_id),
  CONSTRAINT po_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES public.suppliers(supplier_id) ON DELETE RESTRICT,
  CONSTRAINT po_ordered_by_fkey FOREIGN KEY (ordered_by) REFERENCES public.staffs(staff_id) ON DELETE RESTRICT
);

CREATE TABLE public.purchase_order_items (
  po_item_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  po_id uuid NOT NULL,
  product_id bigint NOT NULL,
  quantity_ordered integer NOT NULL,
  unit_cost numeric(12,2) NOT NULL DEFAULT 0.00,
  CONSTRAINT po_items_pkey PRIMARY KEY (po_item_id),
  CONSTRAINT po_items_po_id_fkey FOREIGN KEY (po_id) REFERENCES public.purchase_orders(po_id) ON DELETE CASCADE,
  CONSTRAINT po_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(product_id) ON DELETE RESTRICT
);


-- ==========================================
-- STEP 6: FINANCIAL POS ORDERS
-- ==========================================
CREATE TABLE public.orders (
  order_id uuid DEFAULT gen_random_uuid() NOT NULL,
  order_type text NOT NULL CHECK (order_type IN ('instore', 'delivery')),
  date_time timestamp with time zone NOT NULL DEFAULT now(),
  cashier_id text NOT NULL,
  subtotal numeric(12,2) NOT NULL DEFAULT 0.00,
  tax_amount numeric(12,2) NOT NULL DEFAULT 0.00, 
  delivery_fee numeric(12,2) NOT NULL DEFAULT 0.00,
  total_amount numeric(12,2) NOT NULL DEFAULT 0.00, 
  is_void boolean NOT NULL DEFAULT false,
  CONSTRAINT orders_pkey PRIMARY KEY (order_id),
  CONSTRAINT orders_cashier_id_fkey FOREIGN KEY (cashier_id) REFERENCES public.staffs(staff_id) ON DELETE RESTRICT
);

CREATE TABLE public.order_items (
  item_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  order_id uuid NOT NULL,
  product_id bigint NOT NULL,
  quantity integer NOT NULL DEFAULT 1,
  unit_price numeric(12,2) NOT NULL DEFAULT 0.00,
  CONSTRAINT order_items_pkey PRIMARY KEY (item_id),
  CONSTRAINT order_items_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(order_id) ON DELETE CASCADE,
  CONSTRAINT order_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(product_id) ON DELETE RESTRICT
);


-- ==========================================
-- STEP 7: DELIVERY TRACKING
-- ==========================================
CREATE TABLE public.delivery_information (
  delivery_info_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  order_id uuid NOT NULL UNIQUE,
  recipient text NOT NULL DEFAULT '',
  phone text NOT NULL,
  location text NOT NULL DEFAULT '',
  total_weight_kg numeric(8,2) DEFAULT 0.00,
  distance_km numeric(8,2) DEFAULT 0.00,
  gas_price_at_time numeric(10,4) DEFAULT 0.00, 
  driver text DEFAULT '',
  preferred_time timestamp with time zone,
  CONSTRAINT delivery_information_pkey PRIMARY KEY (delivery_info_id),
  CONSTRAINT delivery_info_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(order_id) ON DELETE CASCADE
);


-- ==========================================
-- STEP 8: VIEWS & PERMISSIONS
-- ==========================================
CREATE OR REPLACE VIEW public.staff_directory AS
SELECT s.staff_id, s.staff_type, s.email, s.status, si.firstname, si.lastname, si.phone_number 
FROM public.staffs s
LEFT JOIN public.staff_information si ON s.staff_id = si.staff_id;

-- Grant permissions for public access (Supabase Anon Key compatible)
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated;

-- ==========================================
-- STEP 9: SEED DATA (Hardware Theme)
-- ==========================================

-- 1. SEED STAFF (Hardware Rebranded Credentials)
INSERT INTO public.staffs (staff_id, staff_type, email, password_hash) VALUES
('STF-ADMIN-001', 'admin', 'boss@carcarhardware.ph', encode(digest('NewPassword123', 'sha256'), 'hex')),
('STF-INV-001', 'inventory_manager', 'jun.p@carcarhardware.ph', encode(digest('NewPassword123', 'sha256'), 'hex')),
('STF-CASH-001', 'cashier', 'maria.c@carcarhardware.ph', encode(digest('NewPassword123', 'sha256'), 'hex')),
('STF-CASH-002', 'cashier', 'staff@carcarhardware.ph', encode(digest('NewPassword123', 'sha256'), 'hex'));

INSERT INTO public.staff_information (staff_id, firstname, lastname, phone_number) VALUES
('STF-ADMIN-001', 'Sarah', 'Connor', '555-0100'),
('STF-INV-001', 'Marcus', 'Aurelius', '555-0200'),
('STF-CASH-001', 'John', 'Wick', '555-0301'),
('STF-CASH-002', 'Ellen', 'Ripley', '555-0302');

-- 2. SEED HARDWARE SUPPLIERS
INSERT INTO public.suppliers (supplier_id, supplier_name, contact_person, phone_number, email, status)
OVERRIDING SYSTEM VALUE VALUES
(1, 'Titan Heavy Industries', 'Arthur Pendelton', '+1-555-000-1111', 'orders@titanheavy.com', 'active'),
(2, 'Apex Fasteners & Steel', 'Martha Higgins', '+1-555-000-2222', 'sales@apexsteel.com', 'active'),
(3, 'BuildSafe Gear', 'Chef Remy', '+1-555-000-3333', 'wholesale@buildsafe.com', 'active'),
(4, 'Redwood Lumber Co.', 'Diana Prince', '+1-555-000-4444', 'supplies@redwoodlumber.com', 'active');

-- 3. SEED HARDWARE PRODUCTS
INSERT INTO public.products (product_id, sku, product_name, category, unit_of_measure, location_aisle, weight_kg, stocks, stock_maximum, status, price, added_by, supplier_id)
OVERRIDING SYSTEM VALUE VALUES
(101, 'PTL-100', '20V Max Cordless Drill', 'Power Tools', 'piece', 'Aisle 1, Bin A', 1.60, 15, 40, 'in_stock', 129.99, 'STF-ADMIN-001', 1),
(102, 'PTL-101', 'Heavy Duty Angle Grinder 4.5"', 'Power Tools', 'piece', 'Aisle 1, Bin B', 2.10, 5, 20, 'low', 89.50, 'STF-ADMIN-001', 1),
(103, 'FAS-200', 'Galvanized Framing Nails 3"', 'Fasteners', 'kg', 'Aisle 4, Bin C', 1.00, 250, 500, 'in_stock', 4.50, 'STF-ADMIN-001', 2),
(104, 'FAS-201', 'M8x20 Hex Head Bolts (100ct)', 'Fasteners', 'box', 'Aisle 4, Bin D', 1.20, 0, 50, 'out', 12.99, 'STF-ADMIN-001', 2),
(105, 'MAT-300', 'PVC Pipe Schedule 40 - 2"', 'Plumbing', 'meter', 'Yard Section 2', 0.80, 120, 300, 'in_stock', 3.25, 'STF-ADMIN-001', 4),
(106, 'SAF-400', 'High-Vis Safety Vest (L)', 'Safety', 'piece', 'Aisle 2, Bin A', 0.20, 45, 100, 'in_stock', 15.00, 'STF-ADMIN-001', 3),
(107, 'SAF-401', 'Steel Toe Work Boots (Size 10)', 'Safety', 'piece', 'Aisle 2, Bin C', 1.50, 12, 30, 'low', 75.00, 'STF-ADMIN-001', 3);

-- Reset sequences
SELECT setval('public.suppliers_supplier_id_seq', (SELECT MAX(supplier_id) FROM public.suppliers));
SELECT setval('public.products_product_id_seq', (SELECT MAX(product_id) FROM public.products));
