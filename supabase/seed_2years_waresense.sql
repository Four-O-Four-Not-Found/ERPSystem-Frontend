-- ==========================================
-- WARE SENSE ERP: 2-YEAR HISTORICAL SEED SCRIPT (STABILIZED)
-- ==========================================
-- This script populates the database with realistic historical data spanning 730 days.
-- Aligned with the stabilized snake_case schema.

-- 1. DISABLE TRIGGERS (For performance and to prevent circular logging)
SET session_replication_role = 'replica';

BEGIN;

-- 2. RESET MASTER DATA
TRUNCATE 
    public.staffs, 
    public.suppliers, 
    public.warehouses, 
    public.products, 
    public.orders, 
    public.purchase_orders, 
    public.expenses, 
    public.inventory_levels, 
    public.inventory_transactions,
    public.restock_requests,
    public.audit_logs
CASCADE;

-- 3. INITIALIZE MASTERS
INSERT INTO public.warehouses (warehouse_name, location_address, is_active) VALUES
('Carcar Main Hub', 'Poblacion III, Carcar City, Cebu', true),
('Talaytay Branch', 'Brgy. Talaytay, Carcar City', true);

INSERT INTO public.staffs (staff_id, staff_type, email, password_hash, status) VALUES
('ADM-001', 'admin', 'admin@carcarhardware.ph', encode(digest('CarcarHardware2026!', 'sha256'), 'hex'), 'active'),
('MGR-001', 'inventory_manager', 'manager@carcarhardware.ph', encode(digest('CarcarHardware2026!', 'sha256'), 'hex'), 'active'),
('CSH-001', 'cashier', 'cashier1@carcarhardware.ph', encode(digest('CarcarHardware2026!', 'sha256'), 'hex'), 'active'),
('CSH-002', 'cashier', 'cashier2@carcarhardware.ph', encode(digest('CarcarHardware2026!', 'sha256'), 'hex'), 'active');

INSERT INTO public.staff_information (staff_id, firstname, lastname, phone_number) VALUES
('ADM-001', 'Eduardo', 'Santos', '09170001111'),
('MGR-001', 'Roberto', 'Gomez', '09170002222'),
('CSH-001', 'Maria', 'Luz', '09170003333'),
('CSH-002', 'Juan', 'Dela Cruz', '09170004444');

INSERT INTO public.suppliers (supplier_name, contact_person, phone_number, email, status) VALUES
('Steel Philippines Inc.', 'Mr. Tan', '032-111-2222', 'sales@steelph.com', 'active'),
('Pioneer Lumber', 'Ms. Reyes', '032-333-4444', 'orders@pioneerlumber.ph', 'active'),
('National Hardware Supply', 'John Doe', '032-555-6666', 'wholesale@national.ph', 'active');

INSERT INTO public.products (sku, product_name, category, unit_of_measure, weight_kg, price, added_by, supplier_id) VALUES
('RBAR-10MM', 'Deformed Bar 10mm', 'Structural', 'piece', 3.75, 185.00, 'ADM-001', 1),
('RBAR-12MM', 'Deformed Bar 12mm', 'Structural', 'piece', 5.33, 265.00, 'ADM-001', 1),
('PLY-1/4', 'Plywood 1/4 Ordinary', 'Lumber', 'piece', 12.00, 450.00, 'ADM-001', 2),
('PLY-1/2', 'Plywood 1/2 Ordinary', 'Lumber', 'piece', 22.00, 850.00, 'ADM-001', 2),
('CEM-40KG', 'Portland Cement 40kg', 'Construction', 'box', 40.00, 245.00, 'ADM-001', 3),
('NAIL-3IN', 'Common Nails 3"', 'Fasteners', 'kg', 1.00, 85.00, 'ADM-001', 3);

-- 4. GENERATE HISTORICAL ORDERS (Last 2 Years)
-- Average ~3 orders per day across warehouses
WITH timeline AS (
    SELECT generate_series(
        now() - interval '2 years', 
        now(), 
        '8 hours'::interval
    ) AS ts
),
randomized_orders AS (
    SELECT 
        gen_random_uuid() as id,
        CASE WHEN random() > 0.8 THEN 'delivery' ELSE 'instore' END as o_type,
        CASE WHEN random() > 0.5 THEN 
            (SELECT warehouse_id FROM public.warehouses WHERE warehouse_name = 'Carcar Main Hub')
            ELSE (SELECT warehouse_id FROM public.warehouses WHERE warehouse_name = 'Talaytay Branch') 
        END as w_id,
        ts,
        CASE WHEN random() > 0.5 THEN 'CSH-001' ELSE 'CSH-002' END as c_id
    FROM timeline
)
INSERT INTO public.orders (order_id, order_type, payment_status, fulfillment_warehouse_id, date_time, cashier_id, total_amount)
SELECT id, o_type, 'paid', w_id, ts, c_id, 0 FROM randomized_orders;

-- 5. GENERATE ORDER ITEMS (1-3 items per order)
INSERT INTO public.order_items (order_id, product_id, quantity, unit_price)
SELECT 
    o.order_id,
    p.product_id,
    floor(random() * 5 + 1)::int as qty,
    p.price
FROM public.orders o
CROSS JOIN LATERAL (
    SELECT product_id, price 
    FROM public.products 
    ORDER BY random() 
    LIMIT floor(random() * 2 + 1)::int
) p;

-- 6. UPDATE ORDER TOTALS 
UPDATE public.orders o
SET 
    subtotal = (SELECT SUM(line_total) FROM public.order_items WHERE order_id = o.order_id),
    tax_amount = (SELECT SUM(line_total) FROM public.order_items WHERE order_id = o.order_id) * 0.12,
    total_amount = (SELECT SUM(line_total) FROM public.order_items WHERE order_id = o.order_id) * 1.12;

-- 7. GENERATE PURCHASE ORDERS (Bi-monthly restocks per supplier)
WITH po_timeline AS (
    SELECT 
        s.supplier_id,
        gs.ts
    FROM public.suppliers s
    CROSS JOIN generate_series(now() - interval '2 years', now(), '15 days'::interval) AS gs(ts)
)
INSERT INTO public.purchase_orders (po_id, supplier_id, ordered_by, destination_warehouse_id, status, created_at, received_at, total_cost)
SELECT 
    gen_random_uuid(),
    supplier_id,
    'MGR-001',
    (SELECT warehouse_id FROM public.warehouses ORDER BY random() LIMIT 1),
    'received',
    ts,
    ts + interval '2 days',
    0
FROM po_timeline;

-- 8. GENERATE PO ITEMS 
INSERT INTO public.purchase_order_items (po_id, product_id, quantity_ordered, unit_cost)
SELECT 
    po.po_id,
    p.product_id,
    200 as qty,
    p.price * 0.75
FROM public.purchase_orders po
JOIN public.products p ON p.supplier_id = po.supplier_id;

-- UPDATE PO TOTALS
UPDATE public.purchase_orders po
SET total_cost = (SELECT SUM(line_cost) FROM public.purchase_order_items WHERE po_id = po.po_id);

-- 9. GENERATE EXPENSES (Monthly Utilities, Rent, and Staff Salary)
INSERT INTO public.expenses (description, amount, expense_date, category, logged_by, status)
SELECT 
    'Operational Overhead (Utilities & Rent)',
    15000.00 + (random() * 5000),
    gs.ts,
    'Operations',
    'ADM-001',
    'completed'
FROM generate_series(now() - interval '2 years', now(), '1 month'::interval) AS gs(ts);

INSERT INTO public.expenses (description, amount, expense_date, category, logged_by, status)
SELECT 
    'Staff Payroll - Bi-Monthly',
    45000.00,
    gs.ts,
    'Human Resources',
    'ADM-001',
    'completed'
FROM generate_series(now() - interval '2 years', now(), '15 days'::interval) AS gs(ts);

-- 10. GENERATE INVENTORY TRANSACTIONS
-- Sales deductions
INSERT INTO public.inventory_transactions (product_id, warehouse_id, transaction_type, quantity_change, reference_id, transaction_date)
SELECT 
    oi.product_id, 
    o.fulfillment_warehouse_id, 
    'sale', 
    -oi.quantity, 
    o.order_id::text, 
    o.date_time
FROM public.order_items oi
JOIN public.orders o ON o.order_id = oi.order_id;

-- Procurement additions
INSERT INTO public.inventory_transactions (product_id, warehouse_id, transaction_type, quantity_change, reference_id, transaction_date)
SELECT 
    poi.product_id, 
    po.destination_warehouse_id, 
    'restock', 
    poi.quantity_ordered, 
    po.po_id::text, 
    po.received_at
FROM public.purchase_order_items poi
JOIN public.purchase_orders po ON po.po_id = poi.po_id
WHERE po.status = 'received';

-- 11. INITIALIZE INVENTORY LEVELS (Calculated from Transaction History)
INSERT INTO public.inventory_levels (product_id, warehouse_id, quantity, stock_minimum, stock_maximum, last_updated)
SELECT 
    product_id, 
    warehouse_id, 
    SUM(quantity_change), 
    50, 
    1000, 
    now()
FROM public.inventory_transactions
GROUP BY product_id, warehouse_id;

COMMIT;

-- 12. RESTORE TRIGGERS
SET session_replication_role = 'origin';
