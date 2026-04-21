/**
 * RESTOCK-TO-REPLENISHMENT FLOW VERIFICATION
 *
 * Verifies:
 * 1. Manager can request a restock.
 * 2. Admin can approve the request.
 * 3. System creates a Purchase Order (PO).
 * 4. Marking PO as received replenishes inventory stocks.
 */

const API_BASE = "https://localhost:7149/api";
const PASS = "Waresense2026!";

// Handle self-signed certs for localhost
process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

async function runTest() {
	console.log("--- 🧪 STARTING RESTOCK-TO-REPLENISHMENT INTEGRATION TEST ---");

	try {
		// 1. SETUP & DISCOVERY (Admin)
		console.log("\n[1/6] Discovering System Metadata (Logged in as Admin)...");
		const adminToken = await login("admin@waresense.erp");
		const adminHeaders = {
			"Content-Type": "application/json",
			Authorization: `Bearer ${adminToken}`,
		};

		// Get first product
		const productsRes = await fetch(`${API_BASE}/inventory?page_size=1`, {
			headers: adminHeaders,
		});
		const productsData = await productsRes.json();
		const product = (productsData.data || productsData.Items || [])[0];
		if (!product) throw new Error("No products found in system.");

		const productId = product.product_id || product.ProductId;
		const productName = product.product_name || product.ProductName;

		// Get warehouse (Main Hub usually ID 1)
		const warehousesRes = await fetch(`${API_BASE}/inventory/warehouses`, {
			headers: adminHeaders,
		});
		const warehouses = await warehousesRes.json();
		const warehouse = warehouses[0];
		if (!warehouse) throw new Error("No warehouses found.");
		const warehouseId = warehouse.warehouse_id || warehouse.WarehouseId || 1;

		// Get current stock level
		const stockLevel = product.quantity ?? product.Quantity ?? 0;

		console.log(`✅ DISCOVERY COMPLETE:`);
		console.log(`   Product: ${productName} (ID: ${productId})`);
		console.log(
			`   Warehouse: ${warehouse.warehouse_name || warehouse.WarehouseName} (ID: ${warehouseId})`,
		);
		console.log(`   Current Stock: ${stockLevel}`);

		// 2. MANAGER REQUEST
		console.log("\n[2/6] Submitting Restock Request (Logged in as Manager)...");
		const managerToken = await login("m1@waresense.erp");
		const managerHeaders = {
			"Content-Type": "application/json",
			Authorization: `Bearer ${managerToken}`,
		};

		const restockQty = 75;
		const restockAmount = 2500;
		const restockRes = await fetch(`${API_BASE}/inventory/restock-requests`, {
			method: "POST",
			headers: managerHeaders,
			body: JSON.stringify({
				product_id: productId,
				warehouse_id: warehouseId,
				supplier_id: product.supplier_id || 1,
				quantity: restockQty,
				amount: restockAmount,
				notes: "E2E Automated Flow Test",
			}),
		});

		if (!restockRes.ok)
			throw new Error(
				`Restock Request creation failed: ${await restockRes.text()}`,
			);
		const restockReq = await restockRes.json();
		const requestId =
			restockReq.request_id || restockReq.requestId || restockReq.RequestId;
		console.log(
			`✅ Request Created: ${requestId} (Status: ${restockReq.status})`,
		);

		// 3. ADMIN APPROVAL
		console.log("\n[3/6] Approving Restock Request (Logged in as Admin)...");
		const approveRes = await fetch(
			`${API_BASE}/inventory/restock-requests/${requestId}/status`,
			{
				method: "PATCH",
				headers: adminHeaders,
				body: JSON.stringify({
					status: "approved",
					admin_reason: "Approved by Automated Test",
				}),
			},
		);

		if (!approveRes.ok)
			throw new Error(`Approval failed: ${await approveRes.text()}`);
		console.log(`✅ Request Approved.`);

		// 4. PO VERIFICATION
		console.log("\n[4/6] Verifying Purchase Order Creation...");
		// Give it a small delay if needed, though usually synchronous in the current API
		const poRes = await fetch(`${API_BASE}/purchase-orders`, {
			headers: adminHeaders,
		});
		const pos = await poRes.json();

		// Find the PO matching our criteria (newest)
		const newPO = pos.find(
			(p) =>
				(p.destination_warehouse_id == warehouseId ||
					p.DestinationWarehouseId == warehouseId) &&
				(p.status === "ordered" || p.Status === "ordered"),
		);

		if (!newPO)
			throw new Error(
				"Could not find the automatically created Purchase Order.",
			);
		const poId = newPO.po_id || newPO.PoId;
		console.log(
			`✅ PO Found: ${poId} (Cost: ${newPO.total_cost || newPO.TotalCost})`,
		);

		// 5. PO RECEIPT
		console.log("\n[5/6] Marking Purchase Order as RECEIVED...");
		const receiveRes = await fetch(
			`${API_BASE}/purchase-orders/${poId}/status`,
			{
				method: "PATCH",
				headers: adminHeaders,
				body: JSON.stringify({ status: "received" }),
			},
		);

		if (!receiveRes.ok)
			throw new Error(
				`Marking PO as received failed: ${await receiveRes.text()}`,
			);
		console.log(`✅ PO Marked as Received. Stock replenishment triggered.`);

		// 6. FINAL VERIFICATION
		console.log("\n[6/6] Verifying Stock Replenishment...");
		// Re-fetch product to check new stock
		const finalProductsRes = await fetch(
			`${API_BASE}/inventory?page_size=100`,
			{ headers: adminHeaders },
		);
		const finalProductsData = await finalProductsRes.json();
		const finalProduct = (
			finalProductsData.data ||
			finalProductsData.Items ||
			[]
		).find((p) => (p.product_id || p.ProductId) == productId);

		const finalStock = finalProduct.quantity ?? finalProduct.Quantity ?? 0;
		const expectedStock = stockLevel + restockQty;

		console.log(`   Initial Stock: ${stockLevel}`);
		console.log(`   Added Quantity: ${restockQty}`);
		console.log(`   Final Stock: ${finalStock}`);
		console.log(`   Expected Stock: ${expectedStock}`);

		if (finalStock === expectedStock) {
			console.log(
				"\n✨ SUCCESS: Restock flow verified from Request to Replenishment!",
			);
		} else {
			throw new Error(
				`Stock mismatch! Expected ${expectedStock} but found ${finalStock}.`,
			);
		}
	} catch (err) {
		console.error(`\n❌ TEST FAILED: ${err.message}`);
		process.exit(1);
	}
}

async function login(email) {
	const res = await fetch(`${API_BASE}/staff/login`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ username: email, password: PASS }),
	});
	if (!res.ok) throw new Error(`User Login Failed: ${email} (${res.status})`);
	const data = await res.json();
	return data.token || data.Token;
}

runTest();
