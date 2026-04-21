import pg from 'pg';
const { Client } = pg;
import fs from 'fs';
import path from 'path';

const CONNECTION_STRING = "postgresql://postgres.rdrgznhuctlcrhnkfmwq:O4cnifvCAiAshOCp@aws-1-ap-southeast-1.pooler.supabase.com:6543/postgres";
const SQL_PATH = "c:/Users/Lenovo/source/repos/ERPSystem-API/database/scripts/production_rpc_sync.sql";

async function applyFix() {
    const client = new Client({
        connectionString: CONNECTION_STRING,
        ssl: { rejectUnauthorized: false }
    });

    try {
        console.log("🔗 Connecting to Supabase...");
        await client.connect();
        console.log("✅ Connected.");

        console.log("📖 Reading SQL script...");
        const sql = fs.readFileSync(SQL_PATH, 'utf8');

        console.log("🚀 Executing Restoration Script...");
        await client.query(sql);
        console.log("✨ DATABASE RESTORED SUCCESSFULLY.");

    } catch (err) {
        console.error("❌ RESTORATION FAILED:", err.message);
        process.exit(1);
    } finally {
        await client.end();
    }
}

applyFix();
