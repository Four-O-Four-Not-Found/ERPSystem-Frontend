import pg from 'pg';
const { Client } = pg;
import fs from 'fs';
import path from 'path';

const CONNECTION_STRING = "postgresql://postgres.rdrgznhuctlcrhnkfmwq:O4cnifvCAiAshOCp@aws-1-ap-southeast-1.pooler.supabase.com:6543/postgres";
const SQL_PATH = "c:/Users/Lenovo/source/repos/ERPSystem-API/database/scripts/seed_refined.sql";

async function applySeed() {
    const client = new Client({
        connectionString: CONNECTION_STRING,
        ssl: { rejectUnauthorized: false }
    });

    try {
        console.log("🔗 Connecting to Supabase...");
        await client.connect();
        console.log("✅ Connected.");

        console.log("📖 Reading Refined Seed script...");
        const sql = fs.readFileSync(SQL_PATH, 'utf8');

        console.log("🚀 Seeding Data...");
        await client.query(sql);
        console.log("✨ DATA SEEDED SUCCESSFULLY.");

    } catch (err) {
        console.error("❌ SEEDING FAILED:", err.message);
        process.exit(1);
    } finally {
        await client.end();
    }
}

applySeed();
