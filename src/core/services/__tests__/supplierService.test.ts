import { describe, it, expect } from "vitest";
import { supplierService } from "../supplierService";

describe("SupplierService", () => {
	it("should fetch all suppliers", async () => {
		const response = await supplierService.getSuppliers({
			pageNumber: 1,
			pageSize: 50,
		});
		expect(response.data).toHaveLength(1);
		expect(response.data[0].supplier_name).toBe("Test Supplier");
	});

	it("should trigger a restock order via SMS", async () => {
		const restockRequest = {
			adminId: "STF-ADMIN-001",
			estimatedCost: 20000,
			items: [{ productId: 1, quantity: 10, unitCost: 2000 }],
		};

		const response = await supplierService.restock(1, restockRequest);
		expect(response.poId).toBeDefined();
		expect(response.smsStatus).toBe("Sent");
	});
});
