/**
 * ERP SYSTEM: BUSINESS LIFECYCLE AUDIT (INTEGRATED)
 * Simulates real-world workflows involving multiple roles and state transitions.
 * Corrected to use snake_case property names matching the API response.
 */

const API_BASE = "https://localhost:7149/api";
const PASS = "Waresense2026!";

// Handle self-signed certs for localhost
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

async function runBusinessFlows() {
    console.log("--- 🚀 STARTING INTEGRATED BUSINESS FLOW AUDIT ---");

    try {
        // 1. METADATA DISCOVERY (Admin)
        console.log("\n[SETUP] Discovering System Metadata...");
        const adminToken = await login("admin@waresense.erp");
        const adminHeaders = { "Content-Type": "application/json", "Authorization": `Bearer ${adminToken}` };

        const productsRes = await fetch(`${API_BASE}/inventory?page_size=1`, { headers: adminHeaders });
        const products = await productsRes.json();
        console.log(`[DEBUG] Products Response:`, JSON.stringify(products).substring(0, 100));
        
        const productList = products.data || products.Items || [];
        const product = productList[0];
        if (!product) throw new Error("No products found in DB. Seed required.");
        
        const productId = product.product_id || product.ProductId;

        const warehousesRes = await fetch(`${API_BASE}/inventory/valuations`, { headers: adminHeaders });
        const warehouses = await warehousesRes.json();
        console.log(`[DEBUG] Warehouses Response:`, JSON.stringify(warehouses).substring(0, 100));
        
        const warehouseId = warehouses[0]?.warehouse_id || warehouses[0]?.WarehouseId || 1;
        
        console.log(`✅ IDs Resolved: Product=${productId}, Warehouse=${warehouseId}`);

        // 2. WORKFLOW 1: RESTOCK PIPELINE
        console.log("\n--- 🛒 WORKFLOW 1: RESTOCK PIPELINE (Manager -> Admin) ---");
        
        const managerToken = await login("m1@waresense.erp");
        const managerHeaders = { "Content-Type": "application/json", "Authorization": `Bearer ${managerToken}` };

        console.log("[Manager] Submitting Restock Request...");
        const restockRes = await fetch(`${API_BASE}/inventory/restock-requests`, {
            method: "POST",
            headers: managerHeaders,
            body: JSON.stringify({
                product_id: productId,
                warehouse_id: warehouseId,
                supplier_id: 1,
                quantity: 50,
                amount: 5000,
                notes: "Urgent inventory replenishment"
            })
        });
        const restockReq = await restockRes.json();
        console.log(`[DEBUG] Restock Response Body:`, JSON.stringify(restockReq));
        const requestId = restockReq.request_id || restockReq.requestId || restockReq.RequestId;
        if (!requestId) throw new Error("Failed to get Request ID from response");
        
        console.log(`✅ Request Created: ${requestId} (Status: ${restockReq.status || restockReq.Status})`);

        console.log("[Admin] Approving Restock Request...");
        const approveRes = await fetch(`${API_BASE}/inventory/restock-requests/${requestId}/status`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${adminToken}`
            },
            body: JSON.stringify({ status: "approved", admin_reason: "Verified stock shortage" })
        });
        
        if (!approveRes.ok) {
            const errText = await approveRes.text();
            throw new Error(`Approval failed with status ${approveRes.status} (${approveRes.statusText}): ${errText}`);
        }
        console.log("✅ Request Approved. PO Creation Triggered.");

        // 3. WORKFLOW 2: SALES & LOGISTICS (Cashier -> Driver)
        console.log("\n--- 🚚 WORKFLOW 2: SALES & LOGISTICS (Cashier -> Driver) ---");
        
        const cashierToken = await login("cashier@waresense.erp");
        const cashierHeaders = { "Content-Type": "application/json", "Authorization": `Bearer ${cashierToken}` };

        console.log("[Cashier] Creating Delivery Order...");
        const orderRes = await fetch(`${API_BASE}/pos/transaction`, {
            method: "POST",
            headers: cashierHeaders,
            body: JSON.stringify({
                order_type: "delivery",
                fulfillment_warehouse_id: warehouseId,
                subtotal: 285,
                total_amount: 319,
                order_items: [{ product_id: productId, quantity: 1, unit_price: 285, line_total: 285 }],
                delivery_information: {
                    recipient: "Flow Test Customer",
                    phone: "0917-999-0000",
                    location: "Sync City, PH",
                    distance_km: 10,
                    total_weight_kg: 40,
                    gas_price_at_time: 65,
                    delivery_status: "pending"
                }
            })
        });
        const order = await orderRes.json();
        const orderId = order.order_id || order.orderId;
        if (!orderId) throw new Error("Failed to get Order ID from response");
        
        console.log(`✅ Delivery Order Created: ${orderId}`);

        console.log("[Driver] Marking as Delivered...");
        const driverToken = await login("driver@waresense.erp");
        const driverHeaders = { "Content-Type": "application/json", "Authorization": `Bearer ${driverToken}` };

        const deliveryRes = await fetch(`${API_BASE}/deliveries/${orderId}/status`, {
            method: "PATCH",
            headers: driverHeaders,
            body: JSON.stringify({ status: "delivered" })
        });
        if (!deliveryRes.ok) throw new Error("Delivery update failed");
        console.log("✅ Fulfillment Complete: Status = DELIVERED");

        console.log("\n--- ✨ ALL BUSINESS FLOWS VERIFIED SUCCESSFUL ---");

    } catch (err) {
        console.error(`\n❌ FLOW AUDIT FAILED: ${err.message}`);
        process.exit(1);
    }
}

async function login(email) {
    const res = await fetch(`${API_BASE}/staff/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: email, password: PASS })
    });
    if (!res.ok) throw new Error(`User Login Failed: ${email} (${res.status})`);
    const data = await res.json();
    return data.token || data.Token;
}

runBusinessFlows();
