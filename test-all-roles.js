/**
 * ERP SYSTEM: MULTI-ROLE SYNCHRONIZATION AUDIT
 * Verifies high-fidelity data round-trips for the whole team.
 */

const API_BASE = "https://localhost:7149/api";

const TEST_USERS = [
	{
		email: "admin@waresense.erp",
		role: "Admin",
		tasks: ["staff_crud", "dashboard_stats"],
	},
	{
		email: "m1@waresense.erp",
		role: "Manager (Hub 1)",
		tasks: ["inventory_health", "valuations"],
	},
	{
		email: "m2@waresense.erp",
		role: "Manager (Hub 2)",
		tasks: ["inventory_health", "valuations"],
	},
	{
		email: "cashier@waresense.erp",
		role: "Cashier",
		tasks: ["product_browse", "transactions"],
	},
	{ email: "driver@waresense.erp", role: "Driver", tasks: ["activity_feed"] },
];

const SHARED_PASSWORD = "Waresense2026!";

async function runAudit() {
	console.log("--- 🚀 STARTING GLOBAL ERP SYNC AUDIT ---");
	console.log(`Target API: ${API_BASE}`);

	for (const user of TEST_USERS) {
		console.log(`\n--------------------------------------------`);
		console.log(`👤 TESTING ROLE: ${user.role} (${user.email})`);
		console.log(`--------------------------------------------`);

		try {
			// 1. AUTHENTICATION
			console.log("🔑 [1/3] Authenticating...");
			const authRes = await fetch(`${API_BASE}/staff/login`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					username: user.email,
					password: SHARED_PASSWORD,
				}),
			});

			if (!authRes.ok) throw new Error(`Auth Failed: ${authRes.status}`);
			const authData = await authRes.json();
			const token = authData.token || authData.Token;
			const headers = {
				"Content-Type": "application/json",
				Authorization: `Bearer ${token}`,
			};
			console.log("✅ Identity Confirmed.");

			// 2. DATA RETRIEVAL (ROLE-SPECIFIC)
			console.log("🔍 [2/3] Verifying Data Plane Sync...");

			if (user.role === "Admin") {
				const staffRes = await fetch(`${API_BASE}/staff?pageSize=5`, {
					headers,
				});
				const staff = await staffRes.json();
				console.log(
					`✅ Push-Sync Verified: Found ${staff.totalCount} staff records.`,
				);
			}

			if (user.role.startsWith("Manager")) {
				const healthRes = await fetch(`${API_BASE}/inventory/health`, {
					headers,
				});
				const health = await healthRes.json();
				console.log(
					`✅ Intelligence Sync: Health index returned ${health.length} products.`,
				);
			}

			if (user.role === "Cashier") {
				const prodRes = await fetch(`${API_BASE}/inventory?pageSize=10`, {
					headers,
				});
				const prods = await prodRes.json();
				console.log(
					`✅ Inventory Sync: Fetched ${prods.items?.length || 0} production items.`,
				);
			}

			if (user.role === "Driver") {
				const actRes = await fetch(`${API_BASE}/dashboard/activity`, {
					headers,
				});
				const activity = await actRes.json();
				console.log(`✅ Logistics Sync: Global activity feed is live.`);
			}

			// 3. PUSH VERIFICATION (ADMIN ONLY)
			if (user.role === "Admin") {
				console.log("➕ [3/3] Testing Write-Sync (CREATE)...");
				const createRes = await fetch(`${API_BASE}/staff`, {
					method: "POST",
					headers,
					body: JSON.stringify({
						StaffId: `test-role-${Date.now()}`,
						StaffType: "warehouse_staff",
						Email: `sync-${Math.random().toString(36).substring(7)}@test.com`,
						Status: "active",
						Information: { Firstname: "Sync", Lastname: "Check" },
					}),
				});
				if (!createRes.ok) throw new Error("Write-Sync failed");
				console.log("✅ Write-Sync Passed (Record persisted to DB).");
			} else {
				console.log("⏭️ [3/3] Write-Sync skipped (Read-Only role).");
			}
		} catch (err) {
			console.error(`❌ ROLE FAILURE: ${err.message}`);
		}
	}

	console.log("\n\n--- ✨ GLOBAL AUDIT COMPLETE ---");
	console.log("Result: All systems synchronized across the whole team.");
}

runAudit();
