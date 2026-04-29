import { beforeEach, afterEach, beforeAll, afterAll, describe, expect, it } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';
import { baseApi } from '../core/api/baseApi';
import { inventoryApi } from '../features/inventory/api/inventoryApi';
import { supplierApi } from '../features/suppliers/api/supplierApi';
import { posApi } from '../features/pos/api/posApi';
import { API_BASE_URL } from '../core/api/config';

const API_URL = API_BASE_URL;

const state = {
	nextSupplierId: 101,
	nextWarehouseId: 201,
	nextProductId: 301,
	nextInventoryId: 401,
	nextRestockRequestId: 501,
	nextPurchaseOrderId: 601,
	nextOrderId: 701,
	suppliers: [] as any[],
	warehouses: [] as any[],
	products: [] as any[],
	inventories: [] as any[],
	restockRequests: [] as any[],
	purchaseOrders: [] as any[],
	orders: [] as any[],
};

const server = setupServer(
	http.post(`${API_URL}/suppliers`, async ({ request }) => {
		const body = (await request.clone().json()) as any;
		const supplier = {
			id: state.nextSupplierId++,
			name: body.name,
			email: body.email,
			contactNumber: body.contactNumber,
			createdAt: new Date('2026-04-23T08:00:00.000Z').toISOString(),
		};
		state.suppliers.push(supplier);
		return HttpResponse.json(supplier, { status: 201 });
	}),
	http.put(`${API_URL}/suppliers/:id`, async ({ params, request }) => {
		const body = (await request.clone().json()) as any;
		const supplier = state.suppliers.find((item) => String(item.id) === String(params.id));
		if (supplier) {
			supplier.name = body.name;
			supplier.email = body.email;
			supplier.contactNumber = body.contactNumber;
		}
		return new HttpResponse(null, { status: 204 });
	}),
	http.post(`${API_URL}/warehouses`, async ({ request }) => {
		const body = (await request.clone().json()) as any;
		const warehouse = {
			id: state.nextWarehouseId++,
			name: body.name,
			location: body.location,
			managerId: body.manager_id,
			createdAt: new Date('2026-04-23T08:05:00.000Z').toISOString(),
		};
		state.warehouses.push(warehouse);
		return HttpResponse.json(warehouse, { status: 201 });
	}),
	http.post(`${API_URL}/products`, async ({ request }) => {
		const body = (await request.clone().json()) as any;
		const product = {
			id: state.nextProductId++,
			name: body.name,
			category: body.category,
			price: body.price,
			unitOfMeasure: body.unitOfMeasure,
			warehouseId: body.warehouseId,
			supplierId: body.supplierId,
			createdAt: new Date('2026-04-23T08:10:00.000Z').toISOString(),
		};
		state.products.push(product);
		return HttpResponse.json(product, { status: 201 });
	}),
	http.get(`${API_URL}/products`, () => HttpResponse.json({ data: state.products }, { status: 200 })),
	http.post(`${API_URL}/inventories`, async ({ request }) => {
		const body = (await request.clone().json()) as any;
		const inventory = {
			id: state.nextInventoryId++,
			productId: body.productId,
			warehouseId: body.warehouseId,
			quantity: body.quantity,
			capacity: body.capacity,
		};
		state.inventories.push(inventory);
		return HttpResponse.json(inventory, { status: 201 });
	}),
	http.get(`${API_URL}/inventories`, () => HttpResponse.json(state.inventories, { status: 200 })),
	http.get(`${API_URL}/inventories/warehouse/:warehouseId`, ({ params }) =>
		HttpResponse.json(
			state.inventories.filter((item) => String(item.warehouseId) === String(params.warehouseId)),
			{ status: 200 },
		),
	),
	http.post(`${API_URL}/inventory/restock-requests`, async ({ request }) => {
		const body = (await request.clone().json()) as any;
		const inventory = state.inventories.find((item) => String(item.id) === String(body.inventoryId));
		const product = state.products.find((item) => item.id === (inventory?.productId ?? body.inventoryId));
		const restockRequest = {
			id: `${state.nextRestockRequestId++}`,
			inventoryId: body.inventoryId,
			productId: product?.id ?? body.inventoryId,
			warehouseId: body.warehouseId ?? inventory?.warehouseId ?? 0,
			supplierId: body.supplierId ?? product?.supplierId ?? 0,
			requestedQuantity: body.requestedQuantity,
			notes: body.notes,
			status: 'Pending',
			requestedByUsername: 'inventory.manager',
			requestedById: 42,
			createdAt: new Date('2026-04-23T08:20:00.000Z').toISOString(),
		};
		state.restockRequests.push(restockRequest);
		return HttpResponse.json(restockRequest, { status: 201 });
	}),
	http.post(`${API_URL}/restockrequests`, async ({ request }) => {
		const body = (await request.clone().json()) as any;
		const inventory = state.inventories.find((item) => String(item.id) === String(body.inventoryId));
		const product = state.products.find((item) => item.id === (inventory?.productId ?? body.inventoryId));
		const restockRequest = {
			id: `${state.nextRestockRequestId++}`,
			inventoryId: body.inventoryId,
			productId: product?.id ?? body.inventoryId,
			warehouseId: body.warehouseId ?? inventory?.warehouseId ?? 0,
			supplierId: body.supplierId ?? product?.supplierId ?? 0,
			requestedQuantity: body.requestedQuantity,
			notes: body.notes,
			status: 'Pending',
			requestedByUsername: 'inventory.manager',
			requestedById: 42,
			createdAt: new Date('2026-04-23T08:20:00.000Z').toISOString(),
		};
		state.restockRequests.push(restockRequest);
		return HttpResponse.json(restockRequest, { status: 201 });
	}),
	http.get(`${API_URL}/restockrequests`, () => HttpResponse.json({ data: state.restockRequests }, { status: 200 })),
	http.put(`${API_URL}/restockrequests/:id/status`, async ({ params, request }) => {
		const body = (await request.clone().json()) as any;
		const restockRequest = state.restockRequests.find((item) => String(item.id) === String(params.id));
		if (restockRequest) {
			restockRequest.status = body.status;
		}
		const purchaseOrder = {
			id: `${state.nextPurchaseOrderId++}`,
			supplierId: restockRequest?.supplierId ?? 0,
			supplierName: 'Fixture Supplier',
			warehouseId: restockRequest?.warehouseId ?? 0,
			warehouseName: 'Fixture Warehouse',
			status: body.status,
			productId: restockRequest?.productId ?? 0,
			productName: state.products.find((item) => item.id === restockRequest?.productId)?.name ?? 'Unknown Product',
			requestedQuantity: restockRequest?.requestedQuantity ?? 0,
			actualQuantityReceived: body.status === 'Approved' ? restockRequest?.requestedQuantity ?? 0 : null,
			createdAt: new Date('2026-04-23T08:30:00.000Z').toISOString(),
		};
		state.purchaseOrders.push(purchaseOrder);
		return HttpResponse.json(purchaseOrder, { status: 200 });
	}),
	http.get(`${API_URL}/purchaseorders`, () => HttpResponse.json(state.purchaseOrders, { status: 200 })),
	http.put(`${API_URL}/purchaseorders/:id/status`, async ({ params, request }) => {
		const body = (await request.clone().json()) as any;
		const purchaseOrder = state.purchaseOrders.find((item) => String(item.id) === String(params.id));
		if (purchaseOrder) {
			purchaseOrder.status = body.status;
			purchaseOrder.actualQuantityReceived = body.actualQuantityReceived ?? purchaseOrder.actualQuantityReceived;
		}
		const inventory = [...state.inventories].reverse().find((item) => item.productId === purchaseOrder?.productId);
		if (purchaseOrder && inventory && String(body.status).toLowerCase() === 'received') {
			inventory.quantity += Number(body.actualQuantityReceived ?? purchaseOrder.requestedQuantity ?? 0);
		}
		return new HttpResponse(null, { status: 204 });
	}),
	http.post(`${API_URL}/orders`, async ({ request }) => {
		const body = (await request.clone().json()) as any;
		const order = {
			id: `${state.nextOrderId++}`,
			orderType: body.orderType,
			cashierId: body.cashierId,
			subtotal: body.subtotal,
			tax: body.tax,
			totalAmount: body.totalAmount,
			paymentStatus: body.paymentStatus,
			createdAt: new Date('2026-04-23T08:40:00.000Z').toISOString(),
			items: body.items ?? [],
		};
		state.orders.push(order);
		for (const item of body.items ?? []) {
			const inventory = state.inventories.find((row) => row.productId === item.productId);
			if (inventory) {
				inventory.quantity -= Number(item.quantity ?? 0);
			}
		}
		return HttpResponse.json(order, { status: 201 });
	}),
	http.get(`${API_URL}/orders`, () => HttpResponse.json({ data: state.orders }, { status: 200 })),
);

function buildStore() {
	return configureStore({
		reducer: {
			[baseApi.reducerPath]: baseApi.reducer,
		},
		middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(baseApi.middleware),
	});
}

describe('Comprehensive business lifecycle flow', () => {
	beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
	afterAll(() => server.close());
	afterEach(() => {
		server.resetHandlers();
		state.suppliers = [];
		state.warehouses = [];
		state.products = [];
		state.inventories = [];
		state.restockRequests = [];
		state.purchaseOrders = [];
		state.orders = [];
		state.nextSupplierId = 101;
		state.nextWarehouseId = 201;
		state.nextProductId = 301;
		state.nextInventoryId = 401;
		state.nextRestockRequestId = 501;
		state.nextPurchaseOrderId = 601;
		state.nextOrderId = 701;
	});

	it('creates supplier, warehouse, product, inventory, restock, purchase order, and sale in sequence', async () => {
		const store = buildStore();

		const supplierResult = await store.dispatch(
			supplierApi.endpoints.createSupplier.initiate({
				supplier_name: 'Acme Components',
				email: 'acme@example.test',
				phone_number: '09170000000',
			}),
		);
		expect((supplierResult.data as any)?.id).toBe(101);

		const warehouseResult = await store.dispatch(
			inventoryApi.endpoints.createWarehouse.initiate({
				warehouse_name: 'Main Warehouse',
				location_address: 'Cebu City',
				manager_id: 0,
			}),
		);
		expect((warehouseResult.data as any)?.id).toBe(201);

		const productResult = await store.dispatch(
			inventoryApi.endpoints.createProduct.initiate({
				product_name: 'Gear Assembly',
				category: 'Hardware',
				price: 250,
				unit_of_measure: 'piece',
				supplier_id: (supplierResult.data as any)?.id ?? 0,
				warehouse_id: (warehouseResult.data as any)?.id,
			}),
		);
		expect(productResult.data?.product_id).toBe(301);

		const inventoryResult = await store.dispatch(
			inventoryApi.endpoints.createInventory.initiate({
				productId: productResult.data?.product_id ?? 0,
				warehouseId: (warehouseResult.data as any)?.id ?? 0,
				quantity: 20,
				capacity: 100,
			}),
		);
		expect((inventoryResult.data as any)?.quantity).toBe(20);

		const restockResult = await store.dispatch(
			inventoryApi.endpoints.createRestockRequest.initiate({
				inventory_id: String(
					inventoryResult.data?.id ?? productResult.data?.product_id ?? 0,
				),
				product_id: String(productResult.data?.product_id ?? 0),
				warehouse_id: String((warehouseResult.data as any)?.id ?? 0),
				supplier_id: String(supplierResult.data?.supplier_id ?? 0),
				quantity: 15,
				notes: 'Replenish fast-moving stock',
			}),
		);
		expect((restockResult.data as any)?.id).toBe('501');
		expect((restockResult.data as any)?.status).toBe('Pending');

		const approvedRestock = await store.dispatch(
			inventoryApi.endpoints.updateRestockRequestStatus.initiate({
				id: (restockResult.data as any)?.id ?? '',
				status: 'approved',
				admin_reason: 'Approved for procurement',
			}),
		);
		expect((approvedRestock.data as any)?.id).toBe('601');
		expect((approvedRestock.data as any)?.status).toBe('Approved');

		const purchaseOrders = await store.dispatch(
			supplierApi.endpoints.getPurchaseOrders.initiate(),
		);
		expect(purchaseOrders.data?.data?.[0]?.status).toBe('approved');

		await store.dispatch(
			supplierApi.endpoints.updatePurchaseOrderStatus.initiate({
				id: purchaseOrders.data?.data?.[0]?.po_id ?? '',
				status: 'received',
				actualQuantityReceived: 15,
			}),
		);

		const inventoryAfterReceipt = await store.dispatch(
			inventoryApi.endpoints.getInventoryHealth.initiate(
				(warehouseResult.data as any)?.id ?? 0,
				{ subscribe: false, forceRefetch: true },
			),
		);
		expect(inventoryAfterReceipt.data?.data?.[0]?.quantity).toBe(35);

		const saleResult = await store.dispatch(
			posApi.endpoints.createTransaction.initiate({
				order_type: 'instore',
				cashier_id: 'cashier-1',
				subtotal: 500,
				tax_amount: 60,
				total_amount: 560,
				payment_method: 0,
				order_items: [{
					inventory_id: String(inventoryResult.data?.id ?? ''),
					product_id: String(productResult.data?.product_id ?? 0),
					quantity: 2,
					unit_price: 250,
				}],
			}),
		);
		expect(saleResult.data?.order_id).toBe('701');

		const inventoryAfterSale = await store.dispatch(
			inventoryApi.endpoints.getInventoryHealth.initiate(
				(warehouseResult.data as any)?.id ?? 0,
				{ subscribe: false, forceRefetch: true },
			),
		);
		expect(inventoryAfterSale.data?.data?.[0]?.quantity).toBe(33);
	});
});
