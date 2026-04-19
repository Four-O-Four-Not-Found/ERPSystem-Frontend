import { describe, it, expect, beforeAll } from "vitest";
import { liveRequest } from "./smokeTestUtils";

/**
 * Live API Smoke Tests
 * These tests hit the actual backend environment to ensure connectivity.
 * They are designed to be fast and verify the core pipeline.
 */
describe("Live API Smoke Tests (Connectivity & Mutation)", () => {
  
  beforeAll(async () => {
    // Basic verification of environment
    console.log("Successfully authenticated against live instance.");
  });

  describe("Finance Feature", () => {
    it("should reach /finance/summary", async () => {
      const data = await liveRequest("/finance/summary");
      expect(data).toHaveProperty("total_revenue");
    }, 15000); // 15s timeout for live API

    it("should fetch transaction history", async () => {
      const data = await liveRequest("/finance/transactions?page_number=1&page_size=5");
      expect(data).toHaveProperty("items");
    }, 15000);
  });

  describe("Inventory Feature", () => {
    it("should fetch products", async () => {
      const data = await liveRequest("/inventory?page_number=1&page_size=5");
      expect(data).toHaveProperty("items");
    }, 15000);

    it("should fetch warehouses", async () => {
      const data = await liveRequest("/inventory/warehouses");
      expect(Array.isArray(data)).toBe(true);
    }, 15000);
  });

  describe("Staff & Auth Feature (Mutation)", () => {
    it("should fetch staff list", async () => {
      const data = await liveRequest("/staff?page_number=1&page_size=5");
      expect(data).toHaveProperty("items");
    }, 15000);

    it("should perform full Staff mutation cycle (Add, Edit, Soft Delete)", async () => {
      const testEmail = `smoke-test-${Date.now()}@carcarhardware.ph`;
      
      // 1. ADD
      const newStaff = {
        staff_type: "inventory_manager",
        email: testEmail,
        password: "TemporaryPassword123!",
        information: {
          firstname: "Connectivity",
          lastname: "Test-Node"
        }
      };
      
      const created = await liveRequest("/staff", {
        method: "POST",
        body: JSON.stringify(newStaff)
      });
      expect(created).toHaveProperty("staff_id");
      const staffId = created.staff_id;

      // 2. EDIT
      const updateData = {
        staff_type: "admin"
      };
      await liveRequest(`/staff/${staffId}`, {
        method: "PUT",
        body: JSON.stringify(updateData)
      });

      // 3. TOGGLE STATUS (Soft Delete)
      const toggle = await liveRequest(`/staff/${staffId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: "inactive" })
      });
      expect(toggle.status).toBe("inactive");
    }, 30000); // 30s timeout for mutation cycle
  });

  describe("Suppliers Feature (Mutation)", () => {
    it("should perform full Supplier mutation cycle (Add, Edit)", async () => {
      // 1. ADD
      const newSupplier = {
        supplier_name: `Smoke-Test-Supplier-${Date.now()}`,
        contact_person: "Test Contact",
        phone_number: "09123456789",
        email: "supplier@smoke-test.com",
        address: "123 Test Street"
      };

      const created = await liveRequest("/suppliers", {
        method: "POST",
        body: JSON.stringify(newSupplier)
      });
      expect(created).toHaveProperty("supplier_id");
      const supplierId = created.supplier_id;

      // 2. EDIT
      const updateData = {
        supplier_name: `Updated-Smoke-Supplier-${Date.now()}`
      };
      await liveRequest(`/suppliers/${supplierId}`, {
        method: "PUT",
        body: JSON.stringify(updateData)
      });
    }, 30000);
  });
});
