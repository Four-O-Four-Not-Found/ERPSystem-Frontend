import { describe, it, expect, beforeAll } from "vitest";
import { performLiveLogin, liveRequest } from "./smokeTestUtils";

// These will be passed via process.env during the run to keep them out of source
const TEST_USER = "boss@carcarhardware.ph"; 
const TEST_PASS = "NewPassword123";

describe("Live API Smoke Tests (Connectivity & Mutation)", () => {
  beforeAll(async () => {
    // Attempt to log in to get a valid session for all subsequent requests
    await performLiveLogin(TEST_USER, TEST_PASS);
    console.log("Successfully authenticated against live Supabase instance.");
  });

  describe("Finance Feature", () => {
    it("should reach /finance/summary", async () => {
      const data = await liveRequest("/finance/summary");
      expect(data).toHaveProperty("totalRevenue");
      expect(data).toHaveProperty("totalExpenses");
      console.log("Finance Summary: OK - Connected to Live Controller");
    });

    it("should fetch transaction history", async () => {
      const data = await liveRequest("/finance/transactions?pageNumber=1&pageSize=5");
      expect(data).toHaveProperty("data");
      expect(Array.isArray(data.data)).toBe(true);
      console.log("Finance Transactions: OK - Database Connected");
    });
  });

  describe("Inventory Feature", () => {
    it("should fetch products", async () => {
      const data = await liveRequest("/inventory?pageNumber=1&pageSize=5");
      expect(data).toHaveProperty("data");
      console.log("Inventory Products: OK");
    });

    it("should fetch warehouses", async () => {
      const data = await liveRequest("/inventory/warehouses");
      expect(Array.isArray(data)).toBe(true);
      console.log("Inventory Warehouses: OK");
    });
  });

  describe("Staff & Auth Feature (Mutation)", () => {
    it("should fetch staff list", async () => {
      const data = await liveRequest("/staff?pageNumber=1&pageSize=5");
      expect(data).toHaveProperty("data");
      console.log("Staff List: OK");
    });

    it("should be able to create a test staff member (Mutation Check)", async () => {
      const testStaff = {
        staff_type: "inventory_manager",
        email: `smoke-test-${Date.now()}@carcarhardware.ph`,
        firstname: "Connectivity",
        lastname: "Test-Node",
        username: `smoke_${Date.now()}`
      };
      
      const response = await liveRequest("/staff", {
        method: 'POST',
        body: JSON.stringify(testStaff)
      });
      
      const createdStaffId = response.staff_id || response.staffId;
      expect(createdStaffId).toBeDefined();
      console.log("Staff Mutation: OK");
    });
  });

  describe("Suppliers Feature (Mutation)", () => {
    it("should be able to create a test supplier (Mutation Check)", async () => {
        const testSupplier = {
            supplier_name: `SMOKE-SUPPLY-${Date.now()}`,
            contact_person: "Test Agent",
            email: "smoke@test.com",
            phone_number: "0912345678"
        };
        
        const response = await liveRequest("/suppliers", {
            method: 'POST',
            body: JSON.stringify(testSupplier)
        });
        
        const createdSupplierId = response.supplier_id || response.id;
        expect(createdSupplierId).toBeDefined();
        console.log("Supplier Mutation: OK");
    });
  });
});
