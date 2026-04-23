import fs from 'node:fs/promises';
import pg from 'pg';

const { Client } = pg;

const CONNECTION_STRING =
	process.env.WARESENSE_DB_URL ||
	process.env.DATABASE_URL ||
	'postgresql://postgres.rdrgznhuctlcrhnkfmwq:O4cnifvCAiAshOCp@aws-1-ap-southeast-1.pooler.supabase.com:6543/postgres';

const MANIFEST_PATH = new URL('./flow-seed-manifest.json', import.meta.url);

async function loadManifest() {
	return JSON.parse(await fs.readFile(MANIFEST_PATH, 'utf8'));
}

async function main() {
	const ids = await loadManifest();
	const client = new Client({ connectionString: CONNECTION_STRING, ssl: { rejectUnauthorized: false } });
	await client.connect();
	try {
		const checks = {
			users: await client.query(
				'select "Id", "Username", "Email", "Role" from public."Users" where "Id" = any($1::uuid[]) order by "Email"',
				[[ids.ADMIN_1, ids.ADMIN_2, ids.CASHIER_1, ids.CASHIER_2, ids.INV_1, ids.INV_2, ids.DRIVER_1, ids.DRIVER_2]],
			),
			warehouse: await client.query('select "Id", "Name" from public."Warehouses" where "Id" = $1::uuid', [ids.WAREHOUSE]),
			supplier: await client.query('select "Id", "Name" from public."Suppliers" where "Id" = $1::uuid', [ids.SUPPLIER]),
			product: await client.query('select "Id", "Name" from public."Products" where "Id" = $1::uuid', [ids.PRODUCT]),
			inventory: await client.query('select "Id", "Quantity" from public."Inventories" where "Id" = $1::uuid', [ids.INVENTORY]),
			restockRequest: await client.query('select "Id", "Status" from public."RestockRequests" where "Id" = $1::uuid', [ids.RESTOCK]),
			purchaseOrder: await client.query('select "Id", "Status" from public."PurchaseOrders" where "Id" = $1::uuid', [ids.PURCHASE_ORDER]),
			order: await client.query('select "Id", "OrderType" from public."Orders" where "Id" = $1::uuid', [ids.ORDER]),
		};
		console.log(JSON.stringify(Object.fromEntries(Object.entries(checks).map(([key, result]) => [key, result.rows[0] ?? null])), null, 2));
	} finally {
		await client.end();
	}
}

main().catch((error) => {
	console.error('Flow seed verification failed:', error);
	process.exit(1);
});
