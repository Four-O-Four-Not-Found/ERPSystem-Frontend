const pg = require('pg');
const { Client } = pg;

const CONNECTION_STRING = "postgresql://postgres.rdrgznhuctlcrhnkfmwq:O4cnifvCAiAshOCp@aws-1-ap-southeast-1.pooler.supabase.com:6543/postgres";

async function checkInventory() {
    const client = new Client({
        connectionString: CONNECTION_STRING,
        ssl: { rejectUnauthorized: false }
    });

    try {
        await client.connect();
        const res = await client.query('SELECT inventory_level_id, product_id, warehouse_id, quantity FROM public.inventory_levels LIMIT 50');
        console.log("Inventory Records:");
        console.table(res.rows);
    } catch (err) {
        console.error("❌ ERROR:", err.message);
    } finally {
        await client.end();
    }
}

checkInventory();
