import pg from 'pg';

const { Client } = pg;

const CONNECTION_STRING =
	process.env.WARESENSE_DB_URL ||
	process.env.DATABASE_URL ||
	'postgresql://postgres.rdrgznhuctlcrhnkfmwq:O4cnifvCAiAshOCp@aws-1-ap-southeast-1.pooler.supabase.com:6543/postgres';

const IDS = {
	adminOne: '11111111-1111-1111-1111-111111111121',
	adminTwo: '11111111-1111-1111-1111-111111111122',
	cashierOne: '22222222-2222-2222-2222-222222222231',
	cashierTwo: '22222222-2222-2222-2222-222222222232',
	inventoryOne: '33333333-3333-3333-3333-333333333341',
	inventoryTwo: '33333333-3333-3333-3333-333333333342',
	driverOne: '44444444-4444-4444-4444-444444444441',
	driverTwo: '44444444-4444-4444-4444-444444444442',
	warehouseId: '44444444-4444-4444-4444-444444444444',
	supplierId: '55555555-5555-5555-5555-555555555555',
	productId: '66666666-6666-6666-6666-666666666666',
	inventoryId: '77777777-7777-7777-7777-777777777777',
	restockRequestId: '88888888-8888-8888-8888-888888888888',
	purchaseOrderId: '99999999-9999-9999-9999-999999999999',
	orderId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
};

async function assertRows(client, sql, params, label) {
	const result = await client.query(sql, params);
	if (!result.rows.length) {
		throw new Error(`Missing expected ${label}`);
	}
	return result.rows;
}

async function main() {
	const client = new Client({
		connectionString: CONNECTION_STRING,
		ssl: { rejectUnauthorized: false },
	});

	await client.connect();
	try {
		const roleCounts = await client.query(
			`
				select "Role" as role, count(*)::int as count
				from public."Users"
				where "Id" = any($1::uuid[])
				group by "Role"
			`,
			[[IDS.adminOne, IDS.adminTwo, IDS.cashierOne, IDS.cashierTwo, IDS.inventoryOne, IDS.inventoryTwo, IDS.driverOne, IDS.driverTwo]],
		);
		const countsByRole = new Map(roleCounts.rows.map((row) => [Number(row.role), Number(row.count)]));
		for (const [role, label] of [
			[0, 'admin'],
			[1, 'cashier'],
			[2, 'inventory manager'],
			[3, 'driver'],
		]) {
			const count = countsByRole.get(role) ?? 0;
			if (count < 2) {
				throw new Error(`Expected at least 2 ${label} users, found ${count}`);
			}
		}

		const checks = {
			warehouse: await assertRows(client, 'select "Id" from public."Warehouses" where "Id" = $1::uuid', [IDS.warehouseId], 'warehouse'),
			supplier: await assertRows(client, 'select "Id" from public."Suppliers" where "Id" = $1::uuid', [IDS.supplierId], 'supplier'),
			product: await assertRows(client, 'select "Id" from public."Products" where "Id" = $1::uuid', [IDS.productId], 'product'),
			inventory: await assertRows(client, 'select "Id", "Quantity" from public."Inventories" where "Id" = $1::uuid', [IDS.inventoryId], 'inventory'),
			restockRequest: await assertRows(client, 'select "Id", "Status" from public."RestockRequests" where "Id" = $1::uuid', [IDS.restockRequestId], 'restock request'),
			purchaseOrder: await assertRows(client, 'select "Id", "Status" from public."PurchaseOrders" where "Id" = $1::uuid', [IDS.purchaseOrderId], 'purchase order'),
			order: await assertRows(client, 'select "Id", "OrderType" from public."Orders" where "Id" = $1::uuid', [IDS.orderId], 'order'),
			orderItem: await assertRows(client, 'select "Id" from public."OrderItems" where "Id" = $1::uuid', ['bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'], 'order item'),
			transaction: await assertRows(client, 'select "Id", "Type", "Status" from public."Transactions" where "Id" in ($1::uuid, $2::uuid) order by "CreatedAt"', ['cccccccc-cccc-cccc-cccc-cccccccccccc', 'dddddddd-dddd-dddd-dddd-dddddddddddd'], 'transaction'),
		};

		console.log(JSON.stringify({
			roleCounts: Object.fromEntries([...countsByRole.entries()]),
			checked: Object.fromEntries(Object.entries(checks).map(([key, rows]) => [key, rows[0]])),
		}, null, 2));
	} finally {
		await client.end();
	}
}

main().catch((error) => {
	console.error('Backup comprehensive test failed:', error);
	process.exit(1);
});
