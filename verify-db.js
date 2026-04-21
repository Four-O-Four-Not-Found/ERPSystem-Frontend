import pg from 'pg';
const { Client } = pg;

const CONNECTION_STRING = "postgresql://postgres.rdrgznhuctlcrhnkfmwq:O4cnifvCAiAshOCp@aws-1-ap-southeast-1.pooler.supabase.com:6543/postgres";

async function verifyData() {
    const client = new Client({
        connectionString: CONNECTION_STRING,
        ssl: { rejectUnauthorized: false }
    });

    try {
        await client.connect();
        const res = await client.query('SELECT COUNT(*) FROM public.products');
        console.log(`Inventory Health: ${res.rows[0].count} items found in database.`);
        
        const staff = await client.query('SELECT email FROM public.staff');
        console.log(`Staff Members: ${staff.rows.map(r => r.email).join(', ')}`);

    } catch (err) {
        console.error("❌ VERIFICATION FAILED:", err.message);
    } finally {
        await client.end();
    }
}

verifyData();
