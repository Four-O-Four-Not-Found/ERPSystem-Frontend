import pg from 'pg';
const { Client } = pg;

const CONNECTION_STRING = "postgresql://postgres.rdrgznhuctlcrhnkfmwq:O4cnifvCAiAshOCp@aws-1-ap-southeast-1.pooler.supabase.com:6543/postgres";

async function checkPOStats() {
    const client = new Client({
        connectionString: CONNECTION_STRING,
        ssl: { rejectUnauthorized: false }
    });

    try {
        await client.connect();
        const res = await client.query(`
            SELECT 
                po."Id", 
                po."Status", 
                po."ReceivedDate", 
                po."CreatedAt" as pocreatedat,
                rr."CreatedAt" as rrcreatedat
            FROM public."PurchaseOrders" po
            JOIN public."RestockRequests" rr ON po."RestockRequestId" = rr."Id"
            WHERE po."Status" = 2
        `);
        console.log(`Received POs: ${res.rows.length}`);
        res.rows.forEach(row => {
            console.log(`PO ${row.Id}: rrcreatedat=${row.rrcreatedat}, pocreatedat=${row.pocreatedat}, ReceivedDate=${row.ReceivedDate}`);
        });

    } catch (err) {
        console.error("❌ FAILED:", err.message);
    } finally {
        await client.end();
    }
}

checkPOStats();
