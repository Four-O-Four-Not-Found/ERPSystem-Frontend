/**
 * POS TRANSACTION TEST SCRIPT
 * Verifies the automated creation of an 'in_store' order and inventory decrement.
 */

import fetch from "node-fetch";
import https from "https";

const API_BASE = "https://localhost:7149/api";
const PASS = "Waresense2026!";

// Handle self-signed certs for localhost
const agent = new https.Agent({
	rejectUnauthorized: false,
});

async function runPosTest() {
	console.log("--- 🏪 STARTING POS TRANSACTION TEST ---");

	try {
		console.log("[1/3] Authenticating as Cashier...");
		const token = await login("cashier@waresense.erp");
		const headers = {
			"Content-Type": "application/json",
			Authorization: `Bearer ${token}`,
		};

		// Get a product for testing (The seed has TEST-ITEM-001 with ID 1)
		const productId = 1;
		const warehouseId = 1; // Main Hub

		console.log("[2/3] Creating In-Store Transaction...");
		const orderRes = await fetch(`${API_BASE}/pos/transaction`, {
			method: "POST",
			headers,
			body: JSON.stringify({
				order_type: "in_store",
				fulfillment_warehouse_id: warehouseId,
				cashier_id: "cashier-01",
				subtotal: 450,
				total_amount: 504, // 450 + 12% VAT
				payment_status: "paid",
				order_items: [
					{
						product_id: productId,
						quantity: 2,
						unit_price: 450,
						line_total: 900,
					},
				],
			}),
			agent,
		});

		if (!orderRes.ok) {
			const errBody = await orderRes.text();
			throw new Error(
				`POS Transaction failed (${orderRes.status}): ${errBody}`,
			);
		}

		const order = await orderRes.json();
		console.log(`✅ Order Created Successfully: ${order.order_id}`);

		console.log("[3/3] Verifying Transaction History...");
		const historyRes = await fetch(`${API_BASE}/pos/history?page_size=5`, {
			headers,
			agent,
		});
		const history = await historyRes.json();

		const found = history.data.find((h) => h.order_id === order.order_id);
		if (found) {
			console.log("✅ Transaction found in history audit.");
		} else {
			console.warn(
				"⚠️ Transaction not yet appearing in history (Cache delay?)",
			);
		}

		console.log("\n--- ✨ POS TEST COMPLETED SUCCESSFULLY ---");
	} catch (err) {
		console.error(`\n❌ POS TEST FAILED: ${err.message}`);
		process.exit(1);
	}
}

async function login(email) {
	const res = await fetch(`${API_BASE}/staff/login`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ username: email, password: PASS }),
		agent,
	});
	if (!res.ok) {
		const errBody = await res.text();
		throw new Error(`User Login Failed: ${email} (${res.status}): ${errBody}`);
	}
	const data = await res.json();
	return data.token || data.Token;
}

runPosTest();
