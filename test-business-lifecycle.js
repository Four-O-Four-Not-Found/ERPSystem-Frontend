/**
 * COMPREHENSIVE BUSINESS LIFECYCLE TEST
 * 
 * Flow 1: Restocking (Approved) 
 * Flow 2: Restocking (Rejected)
 * Flow 3: POS (In-Store)
 * Flow 4: POS (Delivery)
 */

const API_BASE = "https://localhost:7149/api";
const PASS = "Waresense2026!";

// Handle self-signed certs for localhost
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

async function runTests() {
    console.log("--- 🧪 STARTING COMPREHENSIVE BUSINESS LIFECYCLE TESTS ---");

    try {
        // --- SETUP: AUTHENTICATION TOKENS ---
        console.log("\n[SETUP] Pre-authenticating roles...");
        const adminToken = await login("admin@waresense.erp");
        const managerToken = await login("m1@waresense.erp");
        const cashierToken = await login("cashier@waresense.erp");
        const driverToken = await login("driver@waresense.erp");

        const adminHeaders = { "Content-Type": "application/json", "Authorization": `Bearer ${adminToken}` };
        const managerHeaders = { "Content-Type": "application/json", "Authorization": `Bearer ${managerToken}` };
        const cashierHeaders = { "Content-Type": "application/json", "Authorization": `Bearer ${cashierToken}` };
        const driverHeaders = { "Content-Type": "application/json", "Authorization": `Bearer ${driverToken}` };

        // --- DISCOVERY: GET DATA FOR TESTING ---
        const productsRes = await fetch(`${API_BASE}/inventory?page_size=1`, { headers: adminHeaders });
        const productsData = await productsRes.json();
        const product = (productsData.data || productsData.items || [])[0];
        if (!product) throw new Error("Seed data required: No products found.");

        const productId = product.product_id;
        const productName = product.product_name;
        const initialStock = product.total_stock || 0;
        const warehouseId = 1; // Defaulting to Main Warehouse
        const supplierId = product.supplier_id || 1;

        console.log(`✅ TEST DATA RESOLVED: ${productName} (ID: ${productId}), Initial Stock: ${initialStock}`);

        // =====================================================================
        // FLOW 1: RESTOCKING (APPROVED)
        // =====================================================================
        console.log("\n--- 🛒 FLOW 1: RESTOCKING (APPROVED) ---");
        const restockQty = 100;
        
        console.log("[Manager] Submitting Restock Request...");
        const reqRes = await fetch(`${API_BASE}/inventory/restock-requests`, {
            method: "POST",
            headers: managerHeaders,
            body: JSON.stringify({
                product_id: productId,
                warehouse_id: warehouseId,
                supplier_id: supplierId,
                quantity: restockQty,
                amount: 5000,
                notes: "Flow 1 Test"
            })
        });
        const restockReq = await reqRes.json();
        const requestId = restockReq.request_id || restockReq.requestId;
        console.log(`✅ Request Created: ${requestId}`);

        console.log("[Admin] Approving Request...");
        await fetch(`${API_BASE}/inventory/restock-requests/${requestId}/status`, {
            method: "PATCH",
            headers: adminHeaders,
            body: JSON.stringify({ status: "approved", admin_reason: "Approved via Cycle Test" })
        });

        console.log("[System] Verifying PO Creation...");
        const posRes = await fetch(`${API_BASE}/purchase-orders`, { headers: adminHeaders });
        const pos = await posRes.json();
        const po = pos.find(p => p.warehouse_id == warehouseId && p.status === "ordered");
        if (!po) throw new Error("Purchase Order not created after approval.");
        const poId = po.po_id;
        console.log(`✅ PO ${poId} Created.`);

        console.log("[Manager] Receiving PO...");
        await fetch(`${API_BASE}/purchase-orders/${poId}/status`, {
            method: "PATCH",
            headers: managerHeaders,
            body: JSON.stringify({ status: "received" })
        });

        // Verify Stock & Expense
        console.log("[Verify] Checking Stock Increase & Expense Audit...");
        const verifyProdRes = await fetch(`${API_BASE}/inventory?page_size=100`, { headers: adminHeaders });
        const verifyProdData = await verifyProdRes.json();
        const updatedProduct = verifyProdData.data.find(p => p.product_id == productId);
        const finalStock = updatedProduct.total_stock;
        
        const expensesRes = await fetch(`${API_BASE}/finance/transactions`, { headers: adminHeaders });
        const expensesData = await expensesRes.json();
        const expense = expensesData.data.find(e => e.description.includes(requestId) || e.description.includes(poId));

        console.log(`   Expected Stock: ${initialStock + restockQty}, Actual: ${finalStock}`);
        console.log(`   Expense Recorded: ${expense ? "✅ (" + expense.amount + ")" : "❌"}`);

        if (finalStock !== initialStock + restockQty) throw new Error("Stock count mismatch in Flow 1.");

        // =====================================================================
        // FLOW 2: RESTOCKING (REJECTED)
        // =====================================================================
        console.log("\n--- 🚫 FLOW 2: RESTOCKING (REJECTED) ---");
        
        console.log("[Manager] Submitting Request for Rejection...");
        const req2Res = await fetch(`${API_BASE}/inventory/restock-requests`, {
            method: "POST",
            headers: managerHeaders,
            body: JSON.stringify({ product_id: productId, warehouse_id: warehouseId, supplier_id: supplierId, quantity: 1, amount: 10, notes: "Flow 2 Test" })
        });
        const restockReq2 = await req2Res.json();
        const requestId2 = restockReq2.request_id;

        console.log("[Admin] Rejecting Request...");
        await fetch(`${API_BASE}/inventory/restock-requests/${requestId2}/status`, {
            method: "PATCH",
            headers: adminHeaders,
            body: JSON.stringify({ status: "rejected", admin_reason: "Insufficient funds" })
        });

        console.log("[Manager] Verifying Rejection Notification...");
        const notesRes = await fetch(`${API_BASE}/notifications`, { headers: managerHeaders });
        const notes = await notesRes.json();
        const rejNote = notes.find(n => n.message.includes("rejected") && n.message.includes("Insufficient funds"));
        console.log(`✅ Notification Found: ${rejNote ? rejNote.message : "❌"}`);
        if (!rejNote) throw new Error("Rejection notification not found for Manager.");

        // =====================================================================
        // FLOW 3: POS (IN-STORE)
        // =====================================================================
        console.log("\n--- 🏪 FLOW 3: POS (IN-STORE) ---");
        const saleQty = 5;
        const currentStockBeforeSale = finalStock;

        console.log("[Cashier] Creating In-Store Order...");
        const orderRes = await fetch(`${API_BASE}/pos/transaction`, {
            method: "POST",
            headers: cashierHeaders,
            body: JSON.stringify({
                order_type: "instore",
                payment_status: "paid",
                fulfillment_warehouse_id: warehouseId,
                cashier_id: "cashier@waresense.erp",
                subtotal: 100,
                tax_amount: 12,
                total_amount: 112,
                order_items: [{ product_id: productId, quantity: saleQty, unit_price: 20, line_total: 100 }]
            })
        });
        const order = await orderRes.json();
        console.log(`✅ Order ${order.order_id} Created.`);

        console.log("[Verify] Checking Stock Decrement & Transaction Log...");
        const verifySaleRes = await fetch(`${API_BASE}/inventory?page_size=100`, { headers: adminHeaders });
        const verifySaleData = await verifySaleRes.json();
        const postSaleStock = verifySaleData.data.find(p => p.product_id == productId).total_stock;
        
        const historyRes = await fetch(`${API_BASE}/inventory/history`, { headers: adminHeaders });
        const history = await historyRes.json();
        const saleTx = (history.data || []).find(h => h.order_id === order.order_id);

        console.log(`   Stock Before: ${currentStockBeforeSale}, After Sale: ${postSaleStock}`);
        console.log(`   Transaction Logged: ${saleTx ? "✅ (Qty: " + saleTx.quantity_change + ")" : "❌"}`);

        if (postSaleStock !== currentStockBeforeSale - saleQty) throw new Error("Stock count mismatch in Flow 3.");

        // =====================================================================
        // FLOW 4: POS (DELIVERY)
        // =====================================================================
        console.log("\n--- 🚚 FLOW 4: POS (DELIVERY) ---");
        
        console.log("[Cashier] Creating Delivery Order...");
        const delRes = await fetch(`${API_BASE}/pos/transaction`, {
            method: "POST",
            headers: cashierHeaders,
            body: JSON.stringify({
                order_type: "delivery",
                payment_status: "pending",
                fulfillment_warehouse_id: warehouseId,
                cashier_id: "cashier@waresense.erp",
                subtotal: 500,
                total_amount: 550,
                order_items: [{ product_id: productId, quantity: 1, unit_price: 500, line_total: 500 }],
                delivery_information: {
                    recipient: "Cycle Test User",
                    phone: "09123456789",
                    location: "123 Beta Street",
                    total_weight_kg: 2.5,
                    distance_km: 15,
                    gas_price_at_time: 60,
                    delivery_status: "pending"
                }
            })
        });
        const delOrder = await delRes.json();
        const orderId = delOrder.order_id;
        console.log(`✅ Delivery Order ${orderId} Created.`);

        console.log("[Admin] Assigning Driver...");
        await fetch(`${API_BASE}/deliveries/${orderId}/assign`, {
            method: "PATCH",
            headers: adminHeaders,
            body: JSON.stringify({ driver_id: "driver@waresense.erp" })
        });

        console.log("[Driver] Verifying Notification & Moving to Delivered...");
        const driverNotes = await (await fetch(`${API_BASE}/notifications`, { headers: driverHeaders })).json();
        const driveNote = driverNotes.find(n => n.message.includes(orderId) || n.title.includes("Delivery Assigned"));
        console.log(`   Driver Notification: ${driveNote ? "✅" : "❌"}`);

        await fetch(`${API_BASE}/deliveries/${orderId}/status`, {
            method: "PATCH",
            headers: driverHeaders,
            body: JSON.stringify({ status: "in_transit" })
        });

        await fetch(`${API_BASE}/deliveries/${orderId}/status`, {
            method: "PATCH",
            headers: driverHeaders,
            body: JSON.stringify({ status: "delivered" })
        });

        console.log("[Verify] Checking Final Status...");
        const finalDelRes = await fetch(`${API_BASE}/pos/transaction/${orderId}`, { headers: adminHeaders });
        const finalDel = await finalDelRes.json();
        console.log(`✅ Order ${orderId} Status: ${finalDel.payment_status} (Paid upon delivery).`);
        if (finalDel.payment_status !== "paid") throw new Error("Order should be marked as paid after delivery.");

        console.log("\n✨✨✨ ALL BUSINESS LIFECYCLE FLOWS VERIFIED SUCCESSFULLY! ✨✨✨");

    } catch (err) {
        console.error(`\n❌ TEST FAILURE: ${err.message}`);
        console.error(err.stack);
        process.exit(1);
    }
}

async function login(email) {
    const res = await fetch(`${API_BASE}/staff/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: email, password: PASS })
    });
    if (!res.ok) {
        const errBody = await res.text();
        console.error(`Login Failed for ${email}: ${res.status}`);
        console.error(`Response Body: ${errBody}`);
        throw new Error(`Login Failed for ${email}: ${res.status}`);
    }
    const data = await res.json();
    return data.token || data.Token;
}

runTests();
