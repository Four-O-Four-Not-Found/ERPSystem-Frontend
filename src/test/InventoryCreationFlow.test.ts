import {
	describe,
	it,
	expect,
	beforeAll,
	afterAll,
	afterEach,
	beforeEach,
} from "vitest";
import { setupServer } from "msw/node";
import { http, HttpResponse } from "msw";
import { inventoryApi } from "../features/inventory/api/inventoryApi";
import { baseApi } from "../core/api/baseApi";
import { API_BASE_URL } from "../core/api/config";
import { configureStore } from "@reduxjs/toolkit";

const API_URL = API_BASE_URL;

const handlers = [
	// Product Creation Mock
	http.post(`${API_URL}/products`, async ({ request }) => {
		const body = (await request.json()) as any;
		return HttpResponse.json(
			{
				id: 501,
				sku: body.sku || "AUTO-SKU-1",
				name: body.name,
				category: body.category,
				price: body.price,
				supplierId: body.supplierId,
			},
			{ status: 201 },
		);
	}),

	// Inventory Creation Mock
	http.post(`${API_URL}/inventories`, async ({ request }) => {
		const body = (await request.json()) as any;
		return HttpResponse.json(
			{
				id: 901,
				productId: body.productId,
				warehouseId: body.warehouseId,
				quantity: body.quantity,
				capacity: body.capacity,
			},
			{ status: 201 },
		);
	}),
];

const server = setupServer(...handlers);

describe("Two-Step Inventory Creation Flow", () => {
	let store: any;

	beforeAll(() => server.listen({ onUnhandledRequest: "warn" }));
	afterAll(() => server.close());
	afterEach(() => server.resetHandlers());

	beforeEach(() => {
		store = configureStore({
			reducer: {
				[baseApi.reducerPath]: baseApi.reducer,
			},
			middleware: (getDefaultMiddleware) =>
				getDefaultMiddleware().concat(baseApi.middleware),
		});
	});

	it("should successfully execute sequential product and inventory creation", async () => {
		// Step 1: Create Product
		const productPayload = {
			product_name: "Test Mechanical Part",
			sku: "MECH-001",
			category: "Hardware",
			price: 250.75,
			supplier_id: 10,
			warehouse_id: 1,
		};

		const createProductResult = await store.dispatch(
			inventoryApi.endpoints.createProduct.initiate(productPayload as any),
		);

		expect(createProductResult.data).toBeDefined();
		expect(createProductResult.data).toHaveProperty("product_id", 501);
		expect(createProductResult.data.sku).toBe("MECH-001");

		// Step 2: Create Inventory
		const inventoryPayload = {
			productId: createProductResult.data.product_id,
			warehouseId: 1,
			quantity: 50,
			capacity: 200,
		};

		const createInventoryResult = await store.dispatch(
			inventoryApi.endpoints.createInventory.initiate(inventoryPayload),
		);

		expect(createInventoryResult.data).toBeDefined();
		expect(createInventoryResult.data).toHaveProperty("productId", 501);
		expect(createInventoryResult.data).toHaveProperty("warehouseId", 1);
		expect(createInventoryResult.data).toHaveProperty("quantity", 50);
	});

	it("should successfully execute sequential product and inventory update", async () => {
		// Step 1: Update Product
		const productPayload = {
			product_id: 501,
			product_name: "Updated Mechanical Part",
			price: 300.0,
			inventory_levels: [{ inventory_level_id: 901 }],
		};

		const updateProductResult = await store.dispatch(
			inventoryApi.endpoints.updateProduct.initiate({
				id: 501,
				product: productPayload as any,
			}),
		);

		expect(updateProductResult.error).toBeUndefined();

		// Step 2: Update Inventory
		const inventoryPayload = {
			id: 901,
			quantity: 75,
			capacity: 300,
		};

		const updateInventoryResult = await store.dispatch(
			inventoryApi.endpoints.updateInventory.initiate(inventoryPayload),
		);

		expect(updateInventoryResult.error).toBeUndefined();
	});
});
