import { describe, it, expect, beforeAll } from "vitest";
import { configureStore } from "@reduxjs/toolkit";
import { baseApi, setMemoryToken } from "../core/api/baseApi";
import { staffApi } from "../features/users/api/staffApi";

/**
 * SYSTEM SYNC TEST: REAL DATABASE ROUND-TRIP
 * 
 * Requirement: 
 * 1. Backend must be running at http://localhost:5257/api
 * 2. Database must have the seed user admin@carcarhardware.ph / CarcarHardware2026!
 */

describe("Live Database Synchronization (System Sync)", () => {
    let store: any;
    let testStaffId: string;

    beforeAll(async () => {
        store = configureStore({
            reducer: {
                [baseApi.reducerPath]: baseApi.reducer,
            },
            middleware: (getDefaultMiddleware) =>
                getDefaultMiddleware().concat(baseApi.middleware),
        });

        // 1. Perform Live Login to get Token
        console.log("--- 🔑 Step 1: Performing Live Login ---");
        const loginResult = await store.dispatch(
            staffApi.endpoints.login.initiate({
                email: "admin@carcarhardware.ph",
                password: "CarcarHardware2026!",
            })
        );

        if (loginResult.error) {
            console.error("Login failed. Is the API running?", loginResult.error);
            throw new Error("API Connection Failed");
        }

        const token = loginResult.data.token;
        setMemoryToken(token);
        console.log("✅ Authenticated Successfully.");
    });

    it("should complete a full CRUD lifecycle on the live database", async () => {
        // 2. CREATE (POST)
        console.log("--- ➕ Step 2: Creating Test Staff ---");
        const uniqueEmail = `test-sync-${Date.now()}@example.com`;
        const createResult = await store.dispatch(
            staffApi.endpoints.createStaff.initiate({
                staff_type: "inventory_manager",
                email: uniqueEmail,
                status: "active"
            } as any)
        );

        expect(createResult.data).toBeDefined();
        testStaffId = createResult.data.staffId || createResult.data.staff_id;
        console.log(`✅ Created Staff with ID: ${testStaffId}`);

        // 3. READ (GET)
        console.log("--- 🔍 Step 3: Verifying Persistence via Fetch ---");
        // We fetch the full list and look for our ID to verify it's really there
        const listResult = await store.dispatch(
            staffApi.endpoints.getStaff.initiate({ pageSize: 100, pageNumber: 1 })
        );
        
        const found = listResult.data.items.find((s: any) => (s.staffId || s.staff_id) === testStaffId);
        expect(found).toBeDefined();
        expect(found.email).toBe(uniqueEmail);
        console.log("✅ Data verified in live database.");

        // 4. UPDATE (PUT)
        console.log("--- 📝 Step 4: Updating Data ---");
        const updateResult = await store.dispatch(
            staffApi.endpoints.updateStaff.initiate({
                id: testStaffId,
                staff: { email: `updated-${uniqueEmail}` } as any
            })
        );
        expect(updateResult.error).toBeUndefined();
        console.log("✅ Update request successful.");

        // 5. DELETE (DELETE/Soft-Delete)
        console.log("--- 🧹 Step 5: Cleaning up (Soft Delete) ---");
        const deleteResult = await store.dispatch(
            staffApi.endpoints.toggleStaffStatus.initiate({ id: testStaffId })
        );
        expect(deleteResult.data).toBeDefined();
        console.log("✅ Cleanup complete.");
    });
});
