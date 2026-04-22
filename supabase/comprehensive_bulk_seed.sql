-- WareSense comprehensive bulk seed
-- Idempotent seed data for local imports and API automation-friendly fixtures.
-- It uses stable primary keys, ON CONFLICT guards, and does not truncate tables.

BEGIN;

SET session_replication_role = 'replica';

-- Core settings
INSERT INTO public.system_settings (setting_key, setting_value, description)
VALUES
  ('tax_rate', 0.12, 'Default sales tax rate'),
  ('delivery_fee_base', 75, 'Base delivery fee'),
  ('delivery_fee_per_km', 12, 'Delivery fee per kilometer'),
  ('low_stock_threshold', 20, 'Threshold for low stock alerts'),
  ('restock_target_buffer', 100, 'Target buffer for restock planning'),
  ('default_discount_rate', 0.05, 'Default promotional discount'),
  ('cash_rounding', 1, 'Cash rounding increment'),
  ('reporting_days_window', 30, 'Rolling reporting window'),
  ('min_order_value', 250, 'Minimum order value for automated delivery'),
  ('support_hours', 8, 'Daily support availability window')
ON CONFLICT (setting_key) DO NOTHING;

-- Staff directory
INSERT INTO public.staffs (staff_id, staff_type, email, password_hash, status, created_at)
VALUES
  ('ADM-001', 'admin', 'admin@waresense.local', encode(digest('WareSense2026!', 'sha256'), 'hex'), 'active', now()),
  ('MGR-001', 'inventory_manager', 'manager1@waresense.local', encode(digest('WareSense2026!', 'sha256'), 'hex'), 'active', now()),
  ('WHS-001', 'warehouse_staff', 'warehouse1@waresense.local', encode(digest('WareSense2026!', 'sha256'), 'hex'), 'active', now()),
  ('WHS-002', 'warehouse_staff', 'warehouse2@waresense.local', encode(digest('WareSense2026!', 'sha256'), 'hex'), 'active', now()),
  ('CSH-001', 'cashier', 'cashier1@waresense.local', encode(digest('WareSense2026!', 'sha256'), 'hex'), 'active', now()),
  ('CSH-002', 'cashier', 'cashier2@waresense.local', encode(digest('WareSense2026!', 'sha256'), 'hex'), 'active', now()),
  ('CSH-003', 'cashier', 'cashier3@waresense.local', encode(digest('WareSense2026!', 'sha256'), 'hex'), 'active', now()),
  ('CSH-004', 'cashier', 'cashier4@waresense.local', encode(digest('WareSense2026!', 'sha256'), 'hex'), 'active', now()),
  ('CSH-005', 'cashier', 'cashier5@waresense.local', encode(digest('WareSense2026!', 'sha256'), 'hex'), 'active', now()),
  ('CSH-006', 'cashier', 'cashier6@waresense.local', encode(digest('WareSense2026!', 'sha256'), 'hex'), 'active', now())
ON CONFLICT (staff_id) DO NOTHING;

INSERT INTO public.staff_information (staff_id, firstname, lastname, phone_number)
VALUES
  ('ADM-001', 'Alyssa', 'Mendoza', '09170000001'),
  ('MGR-001', 'Ramon', 'Cruz', '09170000002'),
  ('WHS-001', 'Paolo', 'Navarro', '09170000003'),
  ('WHS-002', 'Jessa', 'Lorenzo', '09170000004'),
  ('CSH-001', 'Mika', 'Torres', '09170000005'),
  ('CSH-002', 'Noel', 'Santos', '09170000006'),
  ('CSH-003', 'Karla', 'Reyes', '09170000007'),
  ('CSH-004', 'Diego', 'Flores', '09170000008'),
  ('CSH-005', 'Shane', 'Galvez', '09170000009'),
  ('CSH-006', 'Lara', 'Bautista', '09170000010')
ON CONFLICT (staff_id) DO NOTHING;

-- Warehouses
INSERT INTO public.warehouses (warehouse_id, warehouse_name, location_address, manager_id, is_active)
OVERRIDING SYSTEM VALUE
VALUES
  (1, 'North Fulfillment Node', 'Poblacion North, Carcar City, Cebu', 'MGR-001', true),
  (2, 'South Fulfillment Node', 'Poblacion South, Carcar City, Cebu', 'WHS-001', true),
  (3, 'East Transfer Node', 'Barangay Guadalupe, Cebu', 'WHS-002', true),
  (4, 'West Transfer Node', 'Minglanilla, Cebu', null, true),
  (5, 'Downtown Pick-up Point', 'Cebu Business Park, Cebu City', null, true),
  (6, 'Harbor Dispatch Node', 'Mandaue Port Area, Cebu', null, true),
  (7, 'Industrial Buffer Site', 'Talisay Industrial Road, Cebu', null, true),
  (8, 'Retail Reserve Site', 'Lapu-Lapu City, Cebu', null, true),
  (9, 'Cold Storage Annex', 'Consolacion, Cebu', null, false),
  (10, 'Returns Processing Node', 'Naga City, Cebu', null, true)
ON CONFLICT (warehouse_id) DO NOTHING;

-- Suppliers
INSERT INTO public.suppliers (supplier_id, supplier_name, contact_person, phone_number, email, status)
OVERRIDING SYSTEM VALUE
VALUES
  (1, 'Cebu Steel Supply', 'Marvin Tan', '032-555-0101', 'orders@cebusteel.example', 'active'),
  (2, 'Island Lumber Depot', 'Nina Reyes', '032-555-0102', 'sales@islandlumber.example', 'active'),
  (3, 'Pacific Cement Traders', 'Joel Gomez', '032-555-0103', 'support@pacificcement.example', 'active'),
  (4, 'Metro Fasteners Hub', 'Rica Valdez', '032-555-0104', 'hello@metrofst.example', 'active'),
  (5, 'Prime Electrical Supply', 'Anton Diaz', '032-555-0105', 'orders@primeelectric.example', 'active'),
  (6, 'Apex Plumbing Supply', 'Ivy Cruz', '032-555-0106', 'sales@apexplumb.example', 'active'),
  (7, 'Northern Paint Co', 'Ben Lim', '032-555-0107', 'contact@northernpaint.example', 'active'),
  (8, 'Southern Tools Mart', 'Grace Yu', '032-555-0108', 'tools@southerntools.example', 'active'),
  (9, 'Precision Hardware Inc', 'Chris Ong', '032-555-0109', 'wholesale@precisionhw.example', 'inactive'),
  (10, 'Greenfield Logistics Supply', 'Maya Alba', '032-555-0110', 'ops@greenfieldlogistics.example', 'active')
ON CONFLICT (supplier_id) DO NOTHING;

-- Products
INSERT INTO public.products (product_id, sku, product_name, category, unit_of_measure, weight_kg, price, added_by, supplier_id, updated_at)
OVERRIDING SYSTEM VALUE
VALUES
  (1001, 'STEEL-REB-10MM', 'Deformed Bar 10mm', 'Structural', 'piece', 3.75, 185.00, 'ADM-001', 1, now()),
  (1002, 'STEEL-REB-12MM', 'Deformed Bar 12mm', 'Structural', 'piece', 5.33, 265.00, 'ADM-001', 1, now()),
  (1003, 'LUM-PLY-1-4', 'Plywood 1/4 Ordinary', 'Lumber', 'piece', 12.00, 450.00, 'ADM-001', 2, now()),
  (1004, 'LUM-PLY-1-2', 'Plywood 1/2 Ordinary', 'Lumber', 'piece', 22.00, 850.00, 'ADM-001', 2, now()),
  (1005, 'CEM-40KG', 'Portland Cement 40kg', 'Construction', 'box', 40.00, 245.00, 'ADM-001', 3, now()),
  (1006, 'FAST-NAIL-3IN', 'Common Nails 3in', 'Fasteners', 'kg', 1.00, 85.00, 'ADM-001', 4, now()),
  (1007, 'ELEC-WIRE-2MM', 'Electrical Wire 2mm', 'Electrical', 'meter', 0.15, 38.00, 'ADM-001', 5, now()),
  (1008, 'PLUMB-PVC-4IN', 'PVC Pipe 4in', 'Plumbing', 'piece', 2.10, 210.00, 'ADM-001', 6, now()),
  (1009, 'PAINT-RED-OX', 'Red Oxide Primer', 'Paint', 'liter', 1.20, 320.00, 'ADM-001', 7, now()),
  (1010, 'TOOL-HAMMER-16OZ', 'Claw Hammer 16oz', 'Tools', 'piece', 0.75, 175.00, 'ADM-001', 8, now())
ON CONFLICT (product_id) DO NOTHING;

-- Inventory nodes
INSERT INTO public.inventory_levels (product_id, warehouse_id, quantity, location_aisle, stock_minimum, stock_maximum, last_updated)
VALUES
  (1001, 1, 120, 'A1', 20, 300, now()),
  (1002, 1, 95, 'A1', 20, 250, now()),
  (1003, 2, 80, 'B1', 15, 200, now()),
  (1004, 2, 60, 'B1', 15, 180, now()),
  (1005, 3, 150, 'C1', 30, 400, now()),
  (1006, 3, 220, 'C2', 50, 500, now()),
  (1007, 4, 175, 'D1', 25, 350, now()),
  (1008, 4, 130, 'D2', 25, 300, now()),
  (1009, 5, 70, 'E1', 10, 120, now()),
  (1010, 5, 55, 'E2', 10, 100, now())
ON CONFLICT (product_id, warehouse_id) DO NOTHING;

-- Inventory movements
INSERT INTO public.inventory_transactions (product_id, warehouse_id, transaction_type, quantity_change, reference_id, transaction_date)
VALUES
  (1001, 1, 'restock', 120, 'SEED-RESTOCK-001', now() - interval '120 days'),
  (1002, 1, 'restock', 95, 'SEED-RESTOCK-002', now() - interval '110 days'),
  (1003, 2, 'restock', 80, 'SEED-RESTOCK-003', now() - interval '100 days'),
  (1004, 2, 'restock', 60, 'SEED-RESTOCK-004', now() - interval '90 days'),
  (1005, 3, 'restock', 150, 'SEED-RESTOCK-005', now() - interval '80 days'),
  (1006, 3, 'restock', 220, 'SEED-RESTOCK-006', now() - interval '70 days'),
  (1007, 4, 'restock', 175, 'SEED-RESTOCK-007', now() - interval '60 days'),
  (1008, 4, 'restock', 130, 'SEED-RESTOCK-008', now() - interval '50 days'),
  (1009, 5, 'restock', 70, 'SEED-RESTOCK-009', now() - interval '40 days'),
  (1010, 5, 'restock', 55, 'SEED-RESTOCK-010', now() - interval '30 days')
ON CONFLICT DO NOTHING;

-- Purchase orders and line items
INSERT INTO public.purchase_orders (po_id, supplier_id, ordered_by, destination_warehouse_id, status, total_cost, created_at, received_at)
VALUES
  ('11111111-1111-1111-1111-111111111111', 1, 'MGR-001', 1, 'received', 0, now() - interval '100 days', now() - interval '97 days'),
  ('22222222-2222-2222-2222-222222222222', 2, 'MGR-001', 2, 'received', 0, now() - interval '95 days', now() - interval '92 days'),
  ('33333333-3333-3333-3333-333333333333', 3, 'MGR-001', 3, 'received', 0, now() - interval '90 days', now() - interval '87 days'),
  ('44444444-4444-4444-4444-444444444444', 4, 'MGR-001', 4, 'received', 0, now() - interval '85 days', now() - interval '82 days'),
  ('55555555-5555-5555-5555-555555555555', 5, 'MGR-001', 5, 'received', 0, now() - interval '80 days', now() - interval '77 days'),
  ('66666666-6666-6666-6666-666666666666', 6, 'MGR-001', 6, 'received', 0, now() - interval '75 days', now() - interval '72 days'),
  ('77777777-7777-7777-7777-777777777777', 7, 'MGR-001', 7, 'received', 0, now() - interval '70 days', now() - interval '67 days'),
  ('88888888-8888-8888-8888-888888888888', 8, 'MGR-001', 8, 'received', 0, now() - interval '65 days', now() - interval '62 days'),
  ('99999999-9999-9999-9999-999999999999', 9, 'MGR-001', 9, 'received', 0, now() - interval '60 days', now() - interval '57 days'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 10, 'MGR-001', 10, 'received', 0, now() - interval '55 days', now() - interval '52 days')
ON CONFLICT (po_id) DO NOTHING;

INSERT INTO public.purchase_order_items (po_id, product_id, quantity_ordered, unit_cost)
VALUES
  ('11111111-1111-1111-1111-111111111111', 1001, 120, 138.75),
  ('22222222-2222-2222-2222-222222222222', 1003, 80, 337.50),
  ('33333333-3333-3333-3333-333333333333', 1005, 150, 183.75),
  ('44444444-4444-4444-4444-444444444444', 1006, 220, 63.75),
  ('55555555-5555-5555-5555-555555555555', 1007, 175, 28.50),
  ('66666666-6666-6666-6666-666666666666', 1008, 130, 157.50),
  ('77777777-7777-7777-7777-777777777777', 1009, 70, 240.00),
  ('88888888-8888-8888-8888-888888888888', 1010, 55, 131.25),
  ('99999999-9999-9999-9999-999999999999', 1002, 95, 198.75),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 1004, 60, 637.50)
ON CONFLICT DO NOTHING;

UPDATE public.purchase_orders po
SET total_cost = COALESCE((
  SELECT SUM(line_cost)
  FROM public.purchase_order_items poi
  WHERE poi.po_id = po.po_id
), 0)
WHERE po.po_id IN (
  '11111111-1111-1111-1111-111111111111',
  '22222222-2222-2222-2222-222222222222',
  '33333333-3333-3333-3333-333333333333',
  '44444444-4444-4444-4444-444444444444',
  '55555555-5555-5555-5555-555555555555',
  '66666666-6666-6666-6666-666666666666',
  '77777777-7777-7777-7777-777777777777',
  '88888888-8888-8888-8888-888888888888',
  '99999999-9999-9999-9999-999999999999',
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'
);

-- Restock requests
INSERT INTO public.restock_requests (request_id, product_id, supplier_id, quantity, amount, notes, requested_by, requested_at, status, admin_reason, date_to_deliver)
VALUES
  ('b1111111-1111-1111-1111-111111111111', 1001, 1, 200, 27750, 'Buffer stock for structural demand', 'MGR-001', now() - interval '25 days', 'approved', '', now() + interval '5 days'),
  ('b2222222-2222-2222-2222-222222222222', 1002, 1, 160, 31800, 'High-turnover bar replenishment', 'MGR-001', now() - interval '24 days', 'pending', '', now() + interval '6 days'),
  ('b3333333-3333-3333-3333-333333333333', 1003, 2, 120, 40500, 'Plywood project allocation', 'MGR-001', now() - interval '23 days', 'approved', '', now() + interval '7 days'),
  ('b4444444-4444-4444-4444-444444444444', 1004, 2, 100, 63750, 'Contract reserve', 'MGR-001', now() - interval '22 days', 'rejected', 'Budget freeze', now() + interval '8 days'),
  ('b5555555-5555-5555-5555-555555555555', 1005, 3, 300, 73500, 'Cement replenishment', 'MGR-001', now() - interval '21 days', 'approved', '', now() + interval '9 days'),
  ('b6666666-6666-6666-6666-666666666666', 1006, 4, 500, 42500, 'Fastener refill', 'MGR-001', now() - interval '20 days', 'pending', '', now() + interval '10 days'),
  ('b7777777-7777-7777-7777-777777777777', 1007, 5, 250, 71250, 'Electrical stock build', 'MGR-001', now() - interval '19 days', 'approved', '', now() + interval '11 days'),
  ('b8888888-8888-8888-8888-888888888888', 1008, 6, 180, 28350, 'Plumbing replenishment', 'MGR-001', now() - interval '18 days', 'pending', '', now() + interval '12 days'),
  ('b9999999-9999-9999-9999-999999999999', 1009, 7, 90, 21600, 'Paint stock request', 'MGR-001', now() - interval '17 days', 'approved', '', now() + interval '13 days'),
  ('baaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 1010, 8, 140, 18375, 'Tooling replacement batch', 'MGR-001', now() - interval '16 days', 'pending', '', now() + interval '14 days')
ON CONFLICT (request_id) DO NOTHING;

-- Sales orders and items
INSERT INTO public.orders (order_id, order_type, payment_status, fulfillment_warehouse_id, date_time, cashier_id, subtotal, tax_amount, delivery_fee, total_amount, is_void)
VALUES
  ('c1111111-1111-1111-1111-111111111111', 'instore', 'paid', 1, now() - interval '15 days', 'CSH-001', 0, 0, 0, 0, false),
  ('c2222222-2222-2222-2222-222222222222', 'delivery', 'paid', 2, now() - interval '14 days', 'CSH-002', 0, 0, 75, 0, false),
  ('c3333333-3333-3333-3333-333333333333', 'instore', 'paid', 3, now() - interval '13 days', 'CSH-003', 0, 0, 0, 0, false),
  ('c4444444-4444-4444-4444-444444444444', 'delivery', 'pending', 4, now() - interval '12 days', 'CSH-004', 0, 0, 90, 0, false),
  ('c5555555-5555-5555-5555-555555555555', 'instore', 'paid', 5, now() - interval '11 days', 'CSH-005', 0, 0, 0, 0, false),
  ('c6666666-6666-6666-6666-666666666666', 'delivery', 'paid', 6, now() - interval '10 days', 'CSH-006', 0, 0, 110, 0, false),
  ('c7777777-7777-7777-7777-777777777777', 'instore', 'paid', 7, now() - interval '9 days', 'CSH-001', 0, 0, 0, 0, false),
  ('c8888888-8888-8888-8888-888888888888', 'delivery', 'paid', 8, now() - interval '8 days', 'CSH-002', 0, 0, 85, 0, false),
  ('c9999999-9999-9999-9999-999999999999', 'instore', 'refunded', 9, now() - interval '7 days', 'CSH-003', 0, 0, 0, 0, true),
  ('caaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'delivery', 'paid', 10, now() - interval '6 days', 'CSH-004', 0, 0, 120, 0, false)
ON CONFLICT (order_id) DO NOTHING;

INSERT INTO public.order_items (order_id, product_id, quantity, unit_price)
VALUES
  ('c1111111-1111-1111-1111-111111111111', 1001, 4, 185.00),
  ('c1111111-1111-1111-1111-111111111111', 1006, 8, 85.00),
  ('c2222222-2222-2222-2222-222222222222', 1003, 2, 450.00),
  ('c2222222-2222-2222-2222-222222222222', 1005, 12, 245.00),
  ('c3333333-3333-3333-3333-333333333333', 1002, 3, 265.00),
  ('c4444444-4444-4444-4444-444444444444', 1007, 10, 38.00),
  ('c5555555-5555-5555-5555-555555555555', 1004, 1, 850.00),
  ('c6666666-6666-6666-6666-666666666666', 1008, 2, 210.00),
  ('c7777777-7777-7777-7777-777777777777', 1009, 5, 320.00),
  ('c8888888-8888-8888-8888-888888888888', 1010, 7, 175.00),
  ('c9999999-9999-9999-9999-999999999999', 1001, 1, 185.00),
  ('caaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 1005, 20, 245.00)
ON CONFLICT DO NOTHING;

UPDATE public.orders o
SET
  subtotal = COALESCE((SELECT SUM(line_total) FROM public.order_items oi WHERE oi.order_id = o.order_id), 0),
  tax_amount = COALESCE((SELECT SUM(line_total) FROM public.order_items oi WHERE oi.order_id = o.order_id), 0) * 0.12,
  total_amount = COALESCE((SELECT SUM(line_total) FROM public.order_items oi WHERE oi.order_id = o.order_id), 0) * 1.12 + o.delivery_fee
WHERE o.order_id IN (
  'c1111111-1111-1111-1111-111111111111',
  'c2222222-2222-2222-2222-222222222222',
  'c3333333-3333-3333-3333-333333333333',
  'c4444444-4444-4444-4444-444444444444',
  'c5555555-5555-5555-5555-555555555555',
  'c6666666-6666-6666-6666-666666666666',
  'c7777777-7777-7777-7777-777777777777',
  'c8888888-8888-8888-8888-888888888888',
  'c9999999-9999-9999-9999-999999999999',
  'caaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'
);

INSERT INTO public.delivery_information (order_id, recipient, phone, location, total_weight_kg, distance_km, gas_price_at_time, driver, preferred_time, delivery_status)
VALUES
  ('c2222222-2222-2222-2222-222222222222', 'Marco Villanueva', '09171230001', 'Talisay, Cebu', 52.5, 14.2, 68.50, 'Driver A', now() + interval '1 day', 'delivered'),
  ('c4444444-4444-4444-4444-444444444444', 'Bianca Lopez', '09171230002', 'Mandaue, Cebu', 38.0, 11.8, 69.25, 'Driver B', now() + interval '2 day', 'in_transit'),
  ('c6666666-6666-6666-6666-666666666666', 'Carlos Perez', '09171230003', 'Lapu-Lapu, Cebu', 24.0, 19.4, 67.90, 'Driver C', now() + interval '3 day', 'pending'),
  ('c8888888-8888-8888-8888-888888888888', 'Angela Cruz', '09171230004', 'Naga, Cebu', 41.5, 16.7, 70.10, 'Driver D', now() + interval '4 day', 'delivered'),
  ('caaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Paul David', '09171230005', 'Carcar, Cebu', 63.0, 7.5, 66.80, 'Driver E', now() + interval '5 day', 'failed'),
  ('c1111111-1111-1111-1111-111111111111', 'Jillian Santos', '09171230006', 'Cebu City', 18.0, 9.4, 69.80, 'Driver F', now() + interval '6 day', 'pending'),
  ('c3333333-3333-3333-3333-333333333333', 'Nico Herrera', '09171230007', 'Consolacion, Cebu', 21.5, 10.1, 68.10, 'Driver G', now() + interval '7 day', 'in_transit'),
  ('c5555555-5555-5555-5555-555555555555', 'Rhea Navarro', '09171230008', 'Talisay, Cebu', 11.5, 12.6, 67.40, 'Driver H', now() + interval '8 day', 'delivered'),
  ('c7777777-7777-7777-7777-777777777777', 'Ben Ordonez', '09171230009', 'Minglanilla, Cebu', 29.0, 15.3, 68.75, 'Driver I', now() + interval '9 day', 'delivered'),
  ('c9999999-9999-9999-9999-999999999999', 'Mara Lim', '09171230010', 'Naga, Cebu', 9.5, 8.2, 69.00, 'Driver J', now() + interval '10 day', 'failed')
ON CONFLICT (order_id) DO NOTHING;

-- Expenses
INSERT INTO public.expenses (description, amount, expense_date, category, status, reference_po_id, logged_by)
VALUES
  ('Office rent and utilities', 25000, now() - interval '29 days', 'Operations', 'completed', null, 'ADM-001'),
  ('Diesel top-up for dispatch unit', 7800, now() - interval '27 days', 'Logistics', 'completed', null, 'ADM-001'),
  ('Inventory scanner replacement', 13950, now() - interval '25 days', 'Equipment', 'completed', null, 'ADM-001'),
  ('Staff uniforms batch', 6400, now() - interval '23 days', 'HR', 'pending', null, 'ADM-001'),
  ('Monthly internet service', 3200, now() - interval '21 days', 'Operations', 'completed', null, 'ADM-001'),
  ('Warehouse maintenance supplies', 5400, now() - interval '19 days', 'Maintenance', 'completed', null, 'ADM-001'),
  ('Marketing flyers and signage', 8600, now() - interval '17 days', 'Marketing', 'completed', null, 'ADM-001'),
  ('Driver insurance renewal', 12500, now() - interval '15 days', 'Logistics', 'completed', null, 'ADM-001'),
  ('Water dispenser refills', 1800, now() - interval '13 days', 'Operations', 'cancelled', null, 'ADM-001'),
  ('Annual software subscription', 22000, now() - interval '11 days', 'Technology', 'completed', null, 'ADM-001')
ON CONFLICT DO NOTHING;

-- Supplier messages
INSERT INTO public.supplier_messages (message_id, supplier_id, message_body, status, sent_at)
VALUES
  (gen_random_uuid(), 1, 'Please confirm steel availability for next week.', 'sent', now() - interval '10 days'),
  (gen_random_uuid(), 2, 'Requesting plywood price list update.', 'sent', now() - interval '9 days'),
  (gen_random_uuid(), 3, 'Need cement lead time for 150 bags.', 'pending', null),
  (gen_random_uuid(), 4, 'Fastener replenishment forecast for month-end.', 'sent', now() - interval '8 days'),
  (gen_random_uuid(), 5, 'Electrical wire procurement status check.', 'failed', null),
  (gen_random_uuid(), 6, 'Plumbing order delivery follow-up.', 'sent', now() - interval '7 days'),
  (gen_random_uuid(), 7, 'Paint batch color-code verification.', 'sent', now() - interval '6 days'),
  (gen_random_uuid(), 8, 'Tool shipment ETA request.', 'pending', null),
  (gen_random_uuid(), 9, 'Account review before reactivation.', 'sent', now() - interval '5 days'),
  (gen_random_uuid(), 10, 'Logistics partner contact confirmation.', 'sent', now() - interval '4 days')
ON CONFLICT DO NOTHING;

-- Audit log samples
INSERT INTO public.audit_logs (log_id, table_name, record_id, action, old_data, new_data, performed_by, created_at, metadata)
VALUES
  (gen_random_uuid(), 'staffs', 'ADM-001', 'INSERT', null, '{"staff_type":"admin","status":"active"}'::jsonb, 'system', now() - interval '29 days', '{"source":"bulk_seed"}'::jsonb),
  (gen_random_uuid(), 'warehouses', '1', 'INSERT', null, '{"warehouse_name":"North Fulfillment Node"}'::jsonb, 'system', now() - interval '28 days', '{"source":"bulk_seed"}'::jsonb),
  (gen_random_uuid(), 'suppliers', '1', 'INSERT', null, '{"supplier_name":"Cebu Steel Supply"}'::jsonb, 'system', now() - interval '27 days', '{"source":"bulk_seed"}'::jsonb),
  (gen_random_uuid(), 'products', '1001', 'INSERT', null, '{"sku":"STEEL-REB-10MM"}'::jsonb, 'system', now() - interval '26 days', '{"source":"bulk_seed"}'::jsonb),
  (gen_random_uuid(), 'purchase_orders', '11111111-1111-1111-1111-111111111111', 'INSERT', null, '{"status":"received"}'::jsonb, 'system', now() - interval '25 days', '{"source":"bulk_seed"}'::jsonb),
  (gen_random_uuid(), 'orders', 'c1111111-1111-1111-1111-111111111111', 'INSERT', null, '{"payment_status":"paid"}'::jsonb, 'system', now() - interval '24 days', '{"source":"bulk_seed"}'::jsonb),
  (gen_random_uuid(), 'delivery_information', 'c2222222-2222-2222-2222-222222222222', 'INSERT', null, '{"delivery_status":"delivered"}'::jsonb, 'system', now() - interval '23 days', '{"source":"bulk_seed"}'::jsonb),
  (gen_random_uuid(), 'expenses', '1', 'INSERT', null, '{"category":"Operations"}'::jsonb, 'system', now() - interval '22 days', '{"source":"bulk_seed"}'::jsonb),
  (gen_random_uuid(), 'restock_requests', 'b1111111-1111-1111-1111-111111111111', 'INSERT', null, '{"status":"approved"}'::jsonb, 'system', now() - interval '21 days', '{"source":"bulk_seed"}'::jsonb),
  (gen_random_uuid(), 'supplier_messages', 'seed-batch', 'INSERT', null, '{"status":"sent"}'::jsonb, 'system', now() - interval '20 days', '{"source":"bulk_seed"}'::jsonb)
ON CONFLICT DO NOTHING;

COMMIT;

SET session_replication_role = 'origin';
