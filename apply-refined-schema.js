import pg from 'pg';
const { Client } = pg;
import fs from 'fs';
import path from 'path';

const CONNECTION_STRING = "postgresql://postgres.rdrgznhuctlcrhnkfmwq:O4cnifvCAiAshOCp@aws-1-ap-southeast-1.pooler.supabase.com:6543/postgres";
const SQL_PATH = "c:/Users/Lenovo/source/repos/ERPSystem-API/database/scripts/refined_schema.sql";

async function applyRefinedSchema() {
    const client = new Client({
        connectionString: CONNECTION_STRING,
        ssl: { rejectUnauthorized: false }
    });

    try {
        console.log("🔗 Connecting to Supabase...");
        await client.connect();
        console.log("✅ Connected.");

        console.log("📖 Reading Refined SQL script...");
        const sql = fs.readFileSync(SQL_PATH, 'utf8');

        console.log("🚀 Executing Refined Schema (Nuke & Recreate)...");
        await client.query(sql);
        console.log("✨ REFINED SCHEMA APPLIED SUCCESSFULLY.");

    } catch (err) {
        console.error("❌ SCHEMA APPLICATION FAILED:", err.message);
        process.exit(1);
    } finally {
        await client.end();
    }
}

applyRefinedSchema();
