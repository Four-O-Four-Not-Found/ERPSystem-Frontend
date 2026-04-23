import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import pg from 'pg';

const { Client } = pg;

const CONNECTION_STRING =
	process.env.WARESENSE_DB_URL ||
	process.env.DATABASE_URL ||
	'postgresql://postgres.rdrgznhuctlcrhnkfmwq:O4cnifvCAiAshOCp@aws-1-ap-southeast-1.pooler.supabase.com:6543/postgres';

const SQL_PATH = new URL('./supabase/flow_seed.sql', import.meta.url);
const PASSWORD_HASH = crypto.createHash('sha256').update('Password123!').digest('hex');
const IDS = {
  ADMIN_1: crypto.randomUUID(),
  ADMIN_2: crypto.randomUUID(),
  CASHIER_1: crypto.randomUUID(),
  CASHIER_2: crypto.randomUUID(),
  INV_1: crypto.randomUUID(),
  INV_2: crypto.randomUUID(),
  DRIVER_1: crypto.randomUUID(),
  DRIVER_2: crypto.randomUUID(),
  WAREHOUSE: crypto.randomUUID(),
  SUPPLIER: crypto.randomUUID(),
  PRODUCT: crypto.randomUUID(),
  INVENTORY: crypto.randomUUID(),
  RESTOCK: crypto.randomUUID(),
  PURCHASE_ORDER: crypto.randomUUID(),
  ORDER: crypto.randomUUID(),
  ORDER_ITEM: crypto.randomUUID(),
  TXN_SALE: crypto.randomUUID(),
  TXN_PO: crypto.randomUUID(),
};

async function seed() {
	const client = new Client({
		connectionString: CONNECTION_STRING,
		ssl: { rejectUnauthorized: false },
	});

	try {
		await client.connect();
		let sql = await fs.readFile(SQL_PATH, 'utf8');
		sql = sql.replaceAll('{{PASSWORD123_SHA256}}', PASSWORD_HASH);
		for (const [key, value] of Object.entries(IDS)) {
			sql = sql.replaceAll(`{{${key}}}`, value);
		}
		await client.query(sql);
		await fs.writeFile(
			new URL('./flow-seed-manifest.json', import.meta.url),
			JSON.stringify({ password_hash: PASSWORD_HASH, ...IDS }, null, 2),
		);
		console.log('Flow seed applied successfully.');
	} finally {
		await client.end();
	}
}

seed().catch((error) => {
	console.error('Flow seed failed:', error);
	process.exit(1);
});
