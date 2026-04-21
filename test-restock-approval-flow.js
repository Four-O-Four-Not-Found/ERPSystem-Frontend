/**
 * COMPREHENSIVE RESTOCK APPROVAL FLOW TEST
 * 
 * Verifies:
 * 1. Rejection Path: Manager Request -> Admin Rejection -> Status "rejected"
 * 2. Approval Path: Manager Request -> Admin Approval -> PO Created -> Received -> Stock Replenished
 */

const API_BASE = "https://localhost:7149/api";
const PASS = "Waresense2026!";

// Handle self-signed certs for localhost
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

async function runTest() {
    console.log("--- 🧪 STARTING COMPREHENSIVE RESTOCK APPROVAL FLOW TEST ---");

    try {
        // 1. SETUP & DISCOVERY (Admin)
        console.log("\n[1/8] Discovering System Metadata (Logged in as Admin)...");
        const adminToken = await login("admin@waresense.erp");
        const adminHeaders = { "Content-Type": "application/json", "Authorization": `Bearer ${adminToken}` };

        // Get first product
        const productsRes = await fetch(`${API_BASE}/inventory?page_size=1`, { headers: adminHeaders });
        const productsData = await productsRes.json();
        const product = (productsData.data || productsData.Items || [])[0];
        if (!product) throw new Error("No products found in system.");
        
        const productId = product.product_id || product.ProductId;
        const productName = product.product_name || product.ProductName;
        
        // Get warehouse
        const warehousesRes = await fetch(`${API_BASE}/inventory/warehouses`, { headers: adminHeaders });
        const warehouses = await warehousesRes.json();
        const warehouse = warehouses[0];
        if (!warehouse) throw new Error("No warehouses found.");
        const warehouseId = warehouse.warehouse_id || warehouse.WarehouseId || 1;

        // Get current stock level
        const stockLevel = product.quantity ?? product.Quantity ?? 0;

        console.log(`✅ DISCOVERY COMPLETE:`);
        console.log(`   Product: ${productName} (ID: ${productId})`);
        console.log(`   Warehouse: ${warehouse.warehouse_name || warehouse.WarehouseName} (ID: ${warehouseId})`);
        console.log(`   Current Stock: ${stockLevel}`);

        // Login as Manager
        const managerToken = await login("m1@waresense.erp");
        const managerHeaders = { "Content-Type": "application/json", "Authorization": `Bearer ${managerToken}` };

        // --- PHASE 1: REJECTION TEST ---
        console.log(`\n--- PHASE 1: REJECTION TEST ---`);
        
        let reqAId;
        console.log(`[2/8] Searching for existing Pending Request (Phase 1)...`);
        const searchARes = await fetch(`${API_BASE}/inventory/restock-requests?status=pending&page_size=1`, { headers: adminHeaders });
        const searchAData = await searchARes.json();
        const existingA = (searchAData.data || searchAData.items || [])[0];

        if (existingA) {
            reqAId = existingA.request_id || existingA.RequestId;
            console.log(`✅ Using Existing Pending Request: ${reqAId}`);
        } else {
            console.log(`[2/8] No pending requests found. Submitting Request A (For Rejection)...`);
            const reqARes = await fetch(`${API_BASE}/inventory/restock-requests`, {
                method: "POST",
                headers: managerHeaders,
                body: JSON.stringify({
                    product_id: productId,
                    warehouse_id: warehouseId,
                    supplier_id: product.supplier_id || 1,
                    quantity: 25,
                    amount: 500
                })
            });
            const reqA = await reqARes.json();
            reqAId = reqA.request_id || reqA.RequestId;
            console.log(`✅ Request A Created: ${reqAId}`);
        }

        console.log(`[3/8] Admin REJECTING Request A...`);
        const rejectRes = await fetch(`${API_BASE}/inventory/restock-requests/${reqAId}/status`, {
            method: "PATCH",
            headers: adminHeaders,
            body: JSON.stringify({ status: "rejected", admin_reason: "Test Rejection" })
        });
        if (!rejectRes.ok) throw new Error(`Rejection failed: ${await rejectRes.text()}`);
        console.log(`✅ Request A Rejected.`);

        // Verify Status
        const verifyARes = await fetch(`${API_BASE}/inventory/restock-requests`, { headers: adminHeaders });
        const allReqsData = await verifyARes.json();
        const allReqs = allReqsData.data || allReqsData.items || allReqsData.Items || [];
        const verifiedA = allReqs.find(r => (r.request_id || r.RequestId) == reqAId);
        console.log(`✅ Verified Status: ${verifiedA.status}`);
        if (verifiedA.status !== "rejected") throw new Error(`Status should be rejected, but found ${verifiedA.status}`);

        // --- PHASE 2: APPROVAL & REPLENISHMENT TEST ---
        console.log(`\n--- PHASE 2: APPROVAL & REPLENISHMENT TEST ---`);
        
        let reqBId;
        const restockQty = 50;
        console.log(`[4/8] Searching for existing Pending Request (Phase 2)...`);
        const searchBRes = await fetch(`${API_BASE}/inventory/restock-requests?status=pending&page_size=1`, { headers: adminHeaders });
        const searchBData = await searchBRes.json();
        const existingB = (searchBData.data || searchBData.items || [])[0];

        if (existingB) {
            reqBId = existingB.request_id || existingB.RequestId;
            console.log(`✅ Using Existing Pending Request: ${reqBId}`);
        } else {
            console.log(`[4/8] No pending requests found. Submitting Request B (For Approval)...`);
            const approveReqRes = await fetch(`${API_BASE}/inventory/restock-requests`, {
                method: "POST",
                headers: managerHeaders,
                body: JSON.stringify({
                    product_id: productId,
                    warehouse_id: warehouseId,
                    supplier_id: product.supplier_id || 1,
                    quantity: restockQty,
                    amount: 1500,
                    notes: "Approval Path Test"
                })
            });
            const reqB = await approveReqRes.json();
            reqBId = reqB.request_id || reqB.requestId || reqB.RequestId;
            console.log(`✅ Request B Created: ${reqBId}`);
        }

        console.log("[5/8] Admin APPROVING Request B...");
        const approveRes = await fetch(`${API_BASE}/inventory/restock-requests/${reqBId}/status`, {
            method: "PATCH",
            headers: adminHeaders,
            body: JSON.stringify({ status: "approved", admin_reason: "Test Approval" })
        });
        if (!approveRes.ok) throw new Error(`Approval failed: ${await approveRes.text()}`);
        console.log(`✅ Request B Approved.`);

        // 6. PO VERIFICATION
        console.log("[6/8] Verifying Purchase Order Creation...");
        const poRes = await fetch(`${API_BASE}/purchase-orders`, { headers: adminHeaders });
        const pos = await poRes.json();
        const newPO = pos.find(p => 
            (p.destination_warehouse_id == warehouseId || p.DestinationWarehouseId == warehouseId) && 
            (p.status === "ordered" || p.Status === "ordered")
        );
        if (!newPO) throw new Error("No PO created for approved request.");
        const poId = newPO.po_id || newPO.PoId;
        console.log(`✅ PO Found: ${poId}`);

        // 7. PO RECEIPT
        console.log("[7/8] Marking PO as RECEIVED (Triggers stock replenishment)...");
        const receiveRes = await fetch(`${API_BASE}/purchase-orders/${poId}/status`, {
            method: "PATCH",
            headers: adminHeaders,
            body: JSON.stringify({ status: "received" })
        });
        if (!receiveRes.ok) throw new Error(`PO Receipt failed: ${await receiveRes.text()}`);
        console.log(`✅ PO Marked as Received.`);

        // 8. FINAL VERIFICATION
        console.log("[8/8] Verifying Final Stock Levels...");
        const finalProductsRes = await fetch(`${API_BASE}/inventory?page_size=100`, { headers: adminHeaders });
        const finalProductsData = await finalProductsRes.json();
        const finalProduct = (finalProductsData.data || finalProductsData.Items || []).find(p => (p.product_id || p.ProductId) == productId);
        
        const finalStock = finalProduct.quantity ?? finalProduct.Quantity ?? 0;
        const expectedStock = stockLevel + restockQty;

        console.log(`   Initial Stock: ${stockLevel}`);
        console.log(`   Restock Qty: ${restockQty}`);
        console.log(`   Final Stock: ${finalStock}`);
        console.log(`   Expected Stock: ${expectedStock}`);

        if (finalStock === expectedStock) {
            console.log("\n✨ SUCCESS: Full approval and rejection flow verified!");
        } else {
            throw new Error(`Stock mismatch! Expected ${expectedStock} but found ${finalStock}.`);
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
        body: JSON.stringify({ username: email, password: PASS })
    });
    if (!res.ok) throw new Error(`Login Failed: ${email} (${res.status})`);
    const data = await res.json();
    return data.token || data.Token;
}

runTest();
