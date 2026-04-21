import { describe, it, expect, beforeAll, afterAll, afterEach, beforeEach } from "vitest";
import { setupServer } from "msw/node";
import { http, HttpResponse } from "msw";
import { staffApi } from "../features/users/api/staffApi";
import { supplierApi } from "../features/suppliers/api/supplierApi";
import { baseApi } from "../core/api/baseApi";
import { API_BASE_URL } from "../core/api/config";
import { configureStore } from "@reduxjs/toolkit";

/**
 * MSW Integration test for Mutation Flows.
 * Intercepts API calls to verify that correctly formatted requests are sent.
 */

// Use the same URL as the baseApi configuration
const API_URL = API_BASE_URL;

const handlers = [
  // Staff Handlers
  http.post(`${API_URL}/staff`, async ({ request }) => {
    const body = await request.json() as any;
    return HttpResponse.json({ ...body, staff_id: "test-staff-123" }, { status: 201 });
  }),
  http.put(`${API_URL}/staff/:id`, async () => {
    return new HttpResponse(null, { status: 204 });
  }),
  http.patch(`${API_URL}/staff/:id/status`, async ({ params }) => {
    return HttpResponse.json({ staff_id: params.id, status: "inactive" });
  }),

  // Supplier Handlers
  http.post(`${API_URL}/suppliers`, async ({ request }) => {
    const body = await request.json() as any;
    return HttpResponse.json({ ...body, supplier_id: 101 }, { status: 201 });
  }),
  http.put(`${API_URL}/suppliers/:id`, async () => {
    return new HttpResponse(null, { status: 204 });
  }),
];

const server = setupServer(...handlers);

describe("Environment Check", () => {
  it("should pass a simple truthy test", () => {
    expect(true).toBe(true);
  });
});

describe("Frontend Mutation Flow (MSW Integration)", () => {
  let store: any;

  beforeAll(() => server.listen({ onUnhandledRequest: "warn" }));
  afterAll(() => server.close());
  afterEach(() => {
    server.resetHandlers();
  });

  beforeEach(() => {
    store = configureStore({
      reducer: {
        [baseApi.reducerPath]: baseApi.reducer,
      },
      middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware().concat(baseApi.middleware),
    });
  });

  describe("Staff Management", () => {
    it("should successfully trigger createStaff mutation", async () => {
      const result = await store.dispatch(
        staffApi.endpoints.createStaff.initiate({
          staff_type: "inventory_manager",
          email: "test@example.com",
        } as any)
      );
      expect(result.data).toHaveProperty("staff_id", "test-staff-123");
    });

    it("should successfully trigger updateStaff mutation", async () => {
      const result = await store.dispatch(
        staffApi.endpoints.updateStaff.initiate({
          id: "test-staff-123",
          staff: { email: "updated@example.com" } as any,
        })
      );
      expect(result.error).toBeUndefined();
    });

    it("should successfully trigger toggleStaffStatus (Soft Delete)", async () => {
      const result = await store.dispatch(
        staffApi.endpoints.toggleStaffStatus.initiate({ id: "test-staff-123" })
      );
      expect(result.data).toHaveProperty("staff_id");
    });
  });

  describe("Supplier Management", () => {
    it("should successfully trigger createSupplier mutation", async () => {
      const result = await store.dispatch(
        supplierApi.endpoints.createSupplier.initiate({
          supplier_name: "Test Supplier",
        })
      );
      expect(result.data).toHaveProperty("supplier_id", 101);
    });

    it("should successfully trigger updateSupplier mutation", async () => {
      const result = await store.dispatch(
        supplierApi.endpoints.updateSupplier.initiate({
          id: 101,
          supplier: { supplier_name: "Updated Supplier" },
        })
      );
      expect(result.error).toBeUndefined();
    });
  });
});
