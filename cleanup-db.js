import pg from 'pg';
const { Client } = pg;
import fs from 'fs';

const CONNECTION_STRING = "postgresql://postgres.rdrgznhuctlcrhnkfmwq:O4cnifvCAiAshOCp@aws-1-ap-southeast-1.pooler.southeast-1.pooler.supabase.com:6543/postgres";
// Re-checking the connection string from apply-db-fix.js
const REAL_CONN = "postgresql://postgres.rdrgznhuctlcrhnkfmwq:O4cnifvCAiAshOCp@aws-1-ap-southeast-1.pooler.supabase.com:6543/postgres";

async function cleanup() {
    const client = new Client({
        connectionString: REAL_CONN,
        ssl: { rejectUnauthorized: false }
    });

    try {
        await client.connect();
        console.log("✅ Connected to Supabase.");

        const scripts = [
            "c:/Users/Lenovo/source/repos/ERPSystem-API/database/scripts/disable_triggers.sql",
            "c:/Users/Lenovo/source/repos/ERPSystem-API/database/scripts/production_rpc_sync.sql"
        ];

        for (const scriptPath of scripts) {
            console.log(`🚀 Executing ${scriptPath}...`);
            const sql = fs.readFileSync(scriptPath, 'utf8');
            await client.query(sql);
        }

        console.log("✨ DATABASE CLEANUP COMPLETE. Triggers removed, RPCs synced.");
    } catch (err) {
        console.error("❌ CLEANUP FAILED:", err.message);
    } finally {
        await client.end();
    }
}

cleanup();
