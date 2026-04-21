import pg from 'pg';
const { Client } = pg;

const CONNECTION_STRING = "postgresql://postgres.rdrgznhuctlcrhnkfmwq:O4cnifvCAiAshOCp@aws-1-ap-southeast-1.pooler.supabase.com:6543/postgres";

async function seed() {
    const client = new Client({
        connectionString: CONNECTION_STRING,
        ssl: { rejectUnauthorized: false }
    });

    try {
        await client.connect();
        console.log("🌱 Seeding Baseline Data...");

        // 1. Ensure Warehouse exists (manager-01 is Benjie Manager)
        await client.query(`
            INSERT INTO public.warehouses (warehouse_name, location_address, manager_id, is_active)
            VALUES ('Main Hub', '123 Sync St', 'manager-01', true)
            ON CONFLICT DO NOTHING;
        `);

        // 2. Ensure Supplier exists
        await client.query(`
            INSERT INTO public.suppliers (supplier_name, phone_number, status)
            VALUES ('Global Logistics Co', '555-0199', 'active')
            ON CONFLICT DO NOTHING;
        `);

        // 3. Ensure Product exists (admin-01 is Admin User)
        await client.query(`
            INSERT INTO public.products (sku, product_name, category, unit_of_measure, weight_kg, price, added_by, supplier_id, status)
            VALUES ('TEST-ITEM-001', 'Enterprise Server Rack', 'Hardware', 'unit', 50.5, 2999.99, 'admin-01', 1, 'approved')
            ON CONFLICT (sku) DO UPDATE SET status = 'approved';
        `);

        console.log("✨ BASELINE DATA SEEDED.");

    } catch (err) {
        console.error("❌ SEED FAILED:", err.message);
    } finally {
        await client.end();
    }
}

seed();
