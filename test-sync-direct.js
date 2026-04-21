/**
 * ERP SYSTEM RELIABLE SYNC CHECK
 * Performs a real-world database round-trip without a testing framework.
 * 
 * Instructions: Run with `node test-sync-direct.js`
 */

const API_BASE = "http://localhost:5257/api";

async function runSyncTest() {
    console.log("--- 🚀 Starting ERP System Sync Check (Direct) ---");
    
    try {
        // 1. LOGIN
        console.log("\n[1/5] 🔑 Authenticating with Database...");
        const loginRes = await fetch(`${API_BASE}/staff/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: "admin@carcarhardware.ph",
                password: "CarcarHardware2026!"
            })
        });
        
        if (!loginRes.ok) throw new Error(`Login failed: ${loginRes.status}`);
        const { token } = await loginRes.json();
        const headers = {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        };
        console.log("✅ Logged in successfully.");

        // 2. CREATE
        console.log("\n[2/5] ➕ Creating Test Record in Database...");
        const uniqueEmail = `sync-test-${Date.now()}@test.com`;
        const createRes = await fetch(`${API_BASE}/staff`, {
            method: 'POST',
            headers,
            body: JSON.stringify({
                staff_type: "inventory_manager",
                email: uniqueEmail,
                status: "active"
            })
        });
        
        if (!createRes.ok) throw new Error(`Create failed: ${createRes.status}`);
        const newStaff = await createRes.json();
        const staffId = newStaff.staffId || newStaff.staff_id;
        console.log(`✅ Record Created. DB Assigned ID: ${staffId}`);

        // 3. FETCH
        console.log("\n[3/5] 🔍 Fetching Data to Verify Persistence...");
        const fetchRes = await fetch(`${API_BASE}/staff?pageSize=100&pageNumber=1`, { headers });
        const listData = await fetchRes.json();
        const found = listData.items.find(s => (s.staffId || s.staff_id) === staffId);
        
        if (!found) throw new Error("Record not found in database after creation!");
        console.log(`✅ Persistence Verified. Found record with email: ${found.email}`);

        // 4. MODIFY
        console.log("\n[4/5] 📝 Modifying Data in Database...");
        const updateRes = await fetch(`${API_BASE}/staff/${staffId}`, {
            method: 'PUT',
            headers,
            body: JSON.stringify({
                email: `updated-${uniqueEmail}`
            })
        });
        
        if (!updateRes.ok) throw new Error(`Update failed: ${updateRes.status}`);
        console.log("✅ Modification success.");

        // 5. DELETE
        console.log("\n[5/5] 🧹 Cleaning up Test Data (Soft Delete)...");
        const deleteRes = await fetch(`${API_BASE}/staff/${staffId}/status`, {
            method: 'PATCH',
            headers
        });
        
        if (!deleteRes.ok) throw new Error(`Delete failed: ${deleteRes.status}`);
        console.log("✅ Cleanup complete.");

        console.log("\n--- ✨ ALL SYNCHRONIZATION CHECKS PASSED ---");
        console.log("The system is correctly PUSHING and MODIFYING data in the live database.");

    } catch (err) {
        console.error("\n❌ SYNC CHECK FAILED");
        console.error(err.message);
        process.exit(1);
    }
}

runSyncTest();
