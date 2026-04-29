import { baseApi } from "../../../core/api/baseApi";
import { normalizePaginatedResponse } from "../../../core/api/pagination";
import {
	Product,
	InventoryHistoryEntry,
	RestockRequest,
	Warehouse,
} from "../../../core/types/inventory";
import { PaginatedResponse, PaginationParams } from "../../../core/api/types";

const RESTOCK_REQUEST_PATHS = ["inventory/restock-requests", "restockrequests"];

const normalizeRestockRequestPayload = (request: Partial<RestockRequest> & Record<string, any>) => {
	const requestedQuantity = Number(
		request.quantity ?? request.requestedQuantity ?? request.requested_quantity ?? 0,
	);
	const computedAmount =
		Number(request.unitCost ?? request.unit_cost ?? request.cost_price ?? 0) *
		requestedQuantity;
	const amount = Number(
		request.amount ??
			request.total_amount ??
			request.totalAmount ??
			(Number.isFinite(computedAmount) ? computedAmount : 0),
	);

	return {
		product_id: request.product_id || request.productId || "",
		productId: request.productId || request.product_id || "",
		warehouse_id: request.warehouse_id || request.warehouseId || "",
		warehouseId: request.warehouseId || request.warehouse_id || "",
		inventory_id:
			request.inventory_id ||
			request.inventoryId ||
			"00000000-0000-0000-0000-000000000000",
		inventoryId:
			request.inventoryId ||
			request.inventory_id ||
			"00000000-0000-0000-0000-000000000000",
		supplier_id: request.supplier_id || request.supplierId || "",
		supplierId: request.supplierId || request.supplier_id || "",
		requested_quantity: requestedQuantity,
		requestedQuantity,
		amount,
		notes: request.notes ?? "",
		scheduled_date: request.scheduled_date || request.scheduledDate || null,
		scheduledDate: request.scheduledDate || request.scheduled_date || null,
		target_date: request.targetDate || request.target_date || null,
		targetDate: request.targetDate || request.target_date || null,
		payment_method: request.payment_method ?? request.paymentMethod ?? null,
		paymentMethod: request.paymentMethod ?? request.payment_method ?? null,
	};
};

const tryBaseQuery = async (
	baseQuery: any,
	api: any,
	extraOptions: any,
	argsList: Array<{ url: string; method?: string; body?: any; params?: any }>,
) => {
	let lastError: any = null;

	for (const args of argsList) {
		const result = await baseQuery(args, api, extraOptions);
		if (!result.error) {
			return result;
		}

		lastError = result.error;
		if (![403, 404, 405].includes(Number(result.error.status))) {
			break;
		}
	}

	return { error: lastError };
};

export const inventoryApi = baseApi.injectEndpoints({
	endpoints: (builder) => ({
		getProducts: builder.query<
			PaginatedResponse<Product>,
			PaginationParams & {
				warehouseId?: string;
				includeArchived?: boolean;
				category?: string;
				startDate?: string;
				endDate?: string;
				sortBy?: string;
				sortOrder?: string;
			}
		>({
			query: ({
				warehouseId,
				includeArchived,
				pageNumber,
				pageSize,
				category,
				startDate,
				endDate,
				sortBy,
				sortOrder,
				searchTerm,
			}: any) => ({
				url: "products",
				params: {
					page_number: pageNumber,
					page_size: pageSize,
					warehouse_id: warehouseId,
					include_archived: includeArchived,
					category,
					startDate,
					endDate,
					sortBy,
					sortOrder,
					searchTerm,
				},
			}),
			transformResponse: (response: any) =>
				normalizePaginatedResponse<Product>(
					(response?.data ?? (Array.isArray(response) ? response : [])).map(
						(product: any) => ({
							product_id:
								product.product_id ||
								product.id ||
								product.ProductId ||
								product.Id,
							product_name:
								product.product_name ||
								product.name ||
								product.ProductName ||
								product.Name,
							category: product.category || product.Category,
							unit_of_measure:
								product.unit_of_measure ||
								product.unitOfMeasure ||
								product.UnitOfMeasure,
							pieces_per_unit:
								product.pieces_per_unit ??
								product.piecesPerUnit ??
								product.PiecesPerUnit ??
								1,
							price: Number(product.price ?? product.Price ?? 0),
							cost_price: Number(
								product.cost_price ??
									product.costPrice ??
									product.CostPrice ??
									0,
							),
							description: product.description || product.Description || "",
							added_by: product.added_by || product.AddedBy || "",
							supplier_id:
								product.supplier_id ??
								product.supplierId ??
								product.SupplierId ??
								null,
							status:
								product.is_archived || product.is_deleted
									? "archived"
									: "approved",
							created_at: product.created_at,
							is_deleted: !!(product.is_archived || product.is_deleted),
							inventory:
								(product.inventoryId || product.inventory_id) &&
								product.inventoryId !==
									"00000000-0000-0000-0000-000000000000" &&
								product.inventory_id !== "00000000-0000-0000-0000-000000000000"
									? {
											inventory_id: String(
												product.inventory_id || product.inventoryId,
											),
											product_id: String(product.product_id || product.id),
											warehouse_id: String(
												product.warehouse_id || product.warehouseId,
											),
											quantity: Number(product.quantity ?? 0),
											capacity: Number(product.capacity ?? 100),
											location_aisle: "",
											stock_minimum: 5,
											warehouse: {
												warehouse_id: String(product.warehouseId),
												warehouse_name:
													product.warehouseName ||
													`Warehouse #${product.warehouseId}`,
											},
										}
									: undefined,
						}),
					),
				),
			providesTags: (result: PaginatedResponse<Product> | undefined) =>
				result
					? [
							...result.data.map(({ product_id }: { product_id: string | number }) => ({
								type: "Inventory" as const,
								id: String(product_id),
							})),
							{ type: "Inventory", id: "LIST" },
						]
					: [{ type: "Inventory", id: "LIST" }],
		}),
		createProduct: builder.mutation<Product, Partial<Product>>({
			query: (product: Partial<Product>) => ({
				url: "products",
				method: "POST",
				body: {
					name: product.product_name,
					category: product.category,
					price: product.price ?? 0,
					cost_price: product.cost_price ?? 0,
					description: product.description || "",
					unit_of_measure: product.unit_of_measure || "piece",
					pieces_per_unit: product.pieces_per_unit ?? 1,
				},
			}),
			transformResponse: (response: any) => ({
				...response,
				product_id: response.id || response.product_id,
			}),
			invalidatesTags: [{ type: "Inventory", id: "LIST" }],
		}),
		updateProduct: builder.mutation<
			Product,
			{ id: string | number; product: Partial<Product> }
		>({
			query: ({ id, product }: { id: string | number; product: Partial<Product> }) => ({
				url: `products/${id}`,
				method: "PUT",
				body: {
					name: product.product_name,
					category: product.category,
					price: product.price ?? 0,
					cost_price: product.cost_price ?? 0,
					description: product.description || "",
					unit_of_measure: product.unit_of_measure || "piece",
					pieces_per_unit: product.pieces_per_unit ?? 1,
				},
			}),
			invalidatesTags: (result: any, error: any, { id }: { id: string | number }) => [
				{ type: "Inventory", id },
				{ type: "Inventory", id: "LIST" },
			],
		}),
		archiveProduct: builder.mutation<void, string>({
			query: (id: string) => ({
				url: `products/${id}`,
				method: "DELETE",
			}),
			invalidatesTags: [{ type: "Inventory", id: "LIST" }],
		}),
		getInventoryHistory: builder.query<
			PaginatedResponse<InventoryHistoryEntry>,
			PaginationParams & {
				warehouseId?: string;
				startDate?: string;
				endDate?: string;
			}
		>({
			query: ({
				warehouseId,
				pageNumber,
				pageSize,
				startDate,
				endDate,
			}: PaginationParams & {
				warehouseId?: string;
				startDate?: string;
				endDate?: string;
			}) => ({
				url: "inventories/logs",
				params: {
					...(warehouseId && { warehouse_id: warehouseId }),
					page_number: pageNumber,
					page_size: pageSize,
					...(startDate && { startDate }),
					...(endDate && { endDate }),
					include_archived: true,
				},
			}),
			transformResponse: (response: any) =>
				normalizePaginatedResponse<InventoryHistoryEntry>({
					...response,
					data: (response.data || []).map((m: any) => ({
						transaction_id: m.transaction_id || m.TransactionId || m.id,
						product_id: m.product_id || m.ProductId,
						inventory_id: m.inventory_id || m.InventoryId,
						warehouse_id: m.warehouse_id || m.WarehouseId,
						transaction_type: m.transaction_type || m.TransactionType,
						quantity_change: Number(m.quantity_change || m.QuantityChange || 0),
						reference_id: m.reference_id || m.ReferenceId,
						transaction_date: m.created_at || m.CreatedAt,
						created_at: m.created_at || m.CreatedAt,
						product: {
							product_name: m.product_name || m.ProductName,
						} as any,
						warehouse: {
							warehouse_name: m.warehouse_name || m.WarehouseName,
						} as any,
						is_deleted: !!(m.is_deleted || m.IsDeleted),
						is_archived: !!(m.is_archived || m.IsArchived),
					})),
				}),
			providesTags: ["Inventory"],
		}),

		getRestockRequests: builder.query<
			PaginatedResponse<RestockRequest>,
			PaginationParams & {
				warehouseId?: string;
				sortBy?: string;
				sortOrder?: "asc" | "desc";
				startDate?: string;
				endDate?: string;
			}
		>({
			query: (params) => ({
				url: "restockrequests",
				params: {
					page_number: params.pageNumber,
					page_size: params.pageSize,
					warehouse_id: params.warehouseId,
					sortBy: params.sortBy,
					sortOrder: params.sortOrder,
					startDate: params.startDate,
					endDate: params.endDate,
					searchTerm: params.searchTerm,
				},
			}),
			transformResponse: (response: any) =>
				normalizePaginatedResponse<RestockRequest>(
					(response?.data ?? (Array.isArray(response) ? response : [])).map(
						(request: any) => ({
							request_id: String(request.request_id || request.id),
							inventory_id: request.inventory_id || request.inventoryId,
							product_id: request.product_id || request.product_id,
							warehouse_id: request.warehouse_id || request.warehouseId,
							supplier_id: request.supplier_id || request.supplierId,
							supplier_name: request.supplier_name || "Unknown Supplier",
							quantity: Number(
								request.requested_quantity ?? request.requestedQuantity ?? 0,
							),
							amount: Number(
								(request.requested_quantity ?? request.requestedQuantity ?? 0) *
									(request.cost_price ?? 0),
							),
							notes: request.notes ?? "",
							requested_by:
								request.requested_by_username ??
								request.requestedByName ??
								request.RequestedByName ??
								"Unknown",
							supplier: {
								supplier_id: String(
									request.supplier_id ||
										request.supplierId ||
										request.SupplierId ||
										"",
								),
								supplier_name: String(
									request.supplier_name ||
										request.supplierName ||
										request.SupplierName ||
										"Unknown Supplier",
								),
							},
							status: (() => {
								const s =
									typeof request.status === "number"
										? request.status
										: parseInt(String(request.status || "0"));
								if (
									s === 1 ||
									String(request.status).toLowerCase() === "approved"
								)
									return "approved";
								if (
									s === 2 ||
									String(request.status).toLowerCase() === "rejected"
								)
									return "rejected";
								return "pending";
							})() as RestockRequest["status"],
							admin_notes: request.admin_notes || request.adminNotes || null,
							target_date: request.target_date || request.targetDate || null,
							admin_reason: null,
							date_to_deliver: null,
							requestor_staff_id:
								(
									request.requested_by_id || request.requestedById
								)?.toString() ?? null,
							created_at: request.created_at || request.createdAt,
							updated_at: request.created_at || request.createdAt,
							is_deleted: !!(request.is_archived || request.isArchived),
							deleted_at: null,
							deleted_by: null,
							product:
								request.product_name ||
								request.productName ||
								request.ProductName
									? {
											product_id: String(
												request.product_id ||
													request.productId ||
													request.ProductId ||
													"",
											),
											product_name: String(
												request.product_name ||
													request.productName ||
													request.ProductName ||
													"Unknown Product",
											),
											category: String(
												request.category || request.Category || "",
											),
											unit_of_measure: String(
												request.unit_of_measure ||
													request.unitOfMeasure ||
													request.UnitOfMeasure ||
													"piece",
											),
											pieces_per_unit: 1,
											price: Number(request.price || request.Price || 0),
											cost_price: Number(
												request.cost_price ||
													request.costPrice ||
													request.CostPrice ||
													0,
											),
											description: String(
												request.description || request.Description || "",
											),
											added_by: "",
											supplier_id:
												request.supplier_id ||
												request.supplierId ||
												request.SupplierId ||
												null,
											status: "approved",
											is_deleted: false,
										}
									: undefined,
							warehouse_name:
								(request.warehouse_name || request.warehouseName) ??
								"Unknown Warehouse",
							cost_price: Number(request.cost_price ?? 0),
							description: request.description ?? "",
							purchase_order_id:
								request.purchase_order_id ||
								request.purchaseOrderId ||
								request.PurchaseOrderId ||
								null,
							purchase_order_status: (() => {
								const s =
									request.purchase_order_status ??
									request.purchaseOrderStatus ??
									request.PurchaseOrderStatus;
								if (s === undefined || s === null) return null;
								const n = typeof s === "number" ? s : parseInt(String(s));
								const statuses: Record<number, string> = {
									0: "pending",
									1: "in-transit",
									2: "received",
									3: "cancelled",
								};
								return statuses[n] || String(s).toLowerCase();
							})(),
							scheduled_date: request.scheduled_date || request.scheduledDate,
							received_date: request.received_date || request.receivedDate,
							received_quantity: Number(
								request.received_quantity ?? request.ReceivedQuantity ?? 0,
							),
						}),
					),
				),
			providesTags: ["Inventory"],
		}),
		createRestockRequest: builder.mutation<
			RestockRequest,
			Partial<RestockRequest>
		>({
			queryFn: async (request, api, extraOptions, baseQuery) => {
				const body = normalizeRestockRequestPayload(request as any);
				const result = await tryBaseQuery(baseQuery, api, extraOptions, [
					{
						url: RESTOCK_REQUEST_PATHS[0],
						method: "POST",
						body,
					},
					{
						url: RESTOCK_REQUEST_PATHS[1],
						method: "POST",
						body,
					},
				]);

				if (result.error) {
					return { error: result.error as any };
				}

				return { data: result.data as RestockRequest };
			},
			invalidatesTags: ["Inventory"],
		}),
		updateRestockRequestStatus: builder.mutation<
			void,
			{
				id: string | number;
				status: string;
				admin_notes?: string;
				admin_reason?: string;
				payment_method?: number | null;
				scheduled_date?: string | null;
			}
		>({
			query: ({
				id,
				status,
				admin_notes,
				admin_reason,
				payment_method,
				scheduled_date,
			}) => ({
				url: `restockrequests/${id}/status`,
				method: "PUT",
				body: {
					status:
						status === "approved"
							? "Approved"
							: status === "rejected"
								? "Rejected"
								: status === "received"
									? "Approved"
									: "Pending",
					admin_notes: admin_notes || admin_reason || undefined,
					payment_method: payment_method ?? undefined,
					scheduled_date: scheduled_date || null,
				},
			}),
			invalidatesTags: ["Inventory"],
		}),
		updatePurchaseOrderStatus: builder.mutation<
			void,
			{
				id: string | number;
				status: string;
				actual_quantity_received?: number;
				scheduled_date?: string | null;
			}
		>({
			query: ({ id, status, actual_quantity_received, scheduled_date }) => ({
				url: `purchaseorders/${id}/status`,
				method: "PUT",
				body: {
					status: status.toLowerCase() === "received" ? "Received" : "Pending",
					actual_quantity_received: actual_quantity_received,
					scheduled_date,
				},
			}),
			invalidatesTags: ["Inventory"],
		}),
		getWarehouses: builder.query<Warehouse[], PaginationParams | void>({
			query: (params) => ({
				url: "warehouses",
				params: params
					? {
							page_number: params.pageNumber,
							page_size: params.pageSize,
							searchTerm: params.searchTerm,
						}
					: undefined,
			}),
			transformResponse: (response: any) => {
				const rawData =
					response?.data ?? (Array.isArray(response) ? response : []);
				return rawData.map((warehouse: any) => ({
					warehouse_id: String(
						warehouse.id ||
							warehouse.Id ||
							warehouse.warehouse_id ||
							warehouse.warehouseId ||
							"",
					),
					warehouse_name: String(
						warehouse.name ||
							warehouse.Name ||
							warehouse.warehouse_name ||
							warehouse.warehouseName ||
							"Unknown Warehouse",
					),
					location_address: String(
						warehouse.location ||
							warehouse.Location ||
							warehouse.location_address ||
							warehouse.locationAddress ||
							"",
					),
					manager_id:
						String(
							warehouse.managerId ||
								warehouse.ManagerId ||
								warehouse.manager_id ||
								warehouse.managerId ||
								"",
						) || null,
					is_active: !(
						warehouse.isArchived ||
						warehouse.is_archived ||
						warehouse.IsArchived
					),
					latitude: warehouse.latitude || warehouse.Latitude || undefined,
					longitude: warehouse.longitude || warehouse.Longitude || undefined,
				}));
			},
			providesTags: ["Inventory"],
		}),
		createWarehouse: builder.mutation<Warehouse, Partial<Warehouse>>({
			query: (warehouse: Partial<Warehouse>) => ({
				url: "warehouses",
				method: "POST",
				body: {
					name: warehouse.warehouse_name,
					location: warehouse.location_address,
					manager_id: warehouse.manager_id || null,
					latitude: warehouse.latitude ? Number(warehouse.latitude) : null,
					longitude: warehouse.longitude ? Number(warehouse.longitude) : null,
				},
			}),
			invalidatesTags: ["Inventory"],
		}),
		updateWarehouse: builder.mutation<
			void,
			{ id: string; warehouse: Partial<Warehouse> }
		>({
			query: ({
				id,
				warehouse,
			}: {
				id: string;
				warehouse: Partial<Warehouse>;
			}) => ({
				url: `warehouses/${id}`,
				method: "PUT",
				body: {
					name: warehouse.warehouse_name,
					location: warehouse.location_address,
					manager_id: warehouse.manager_id || null,
					latitude: warehouse.latitude ? Number(warehouse.latitude) : null,
					longitude: warehouse.longitude ? Number(warehouse.longitude) : null,
				},
			}),
			invalidatesTags: ["Inventory"],
		}),
		getInventoryHealth: builder.query<
			PaginatedResponse<any>,
			{
				warehouseId?: string | number;
				pageNumber?: number;
				pageSize?: number;
				searchTerm?: string;
			} | void
		>({
			query: (params) => {
				const warehouseId =
					typeof params === "object" ? params?.warehouseId : params;
				const pageNumber = typeof params === "object" ? params?.pageNumber : 1;
				const pageSize = typeof params === "object" ? params?.pageSize : 50;

				return {
					url: warehouseId
						? `inventories/warehouse/${warehouseId}`
						: "inventories",
					params: {
						page_number: pageNumber,
						page_size: pageSize,
						searchTerm: (params as any)?.searchTerm,
					},
				};
			},
			transformResponse: (response: any) => {
				const rawData =
					response?.data ??
					response?.items ??
					(Array.isArray(response) ? response : []);
				const mappedData = rawData
					.filter((item: any) => {
						const id =
							item.id ??
							item.Id ??
							item.inventoryId ??
							item.inventory_id ??
							item.inventoryLevelId ??
							item.inventory_level_id;
						return (
							id &&
							id !== "00000000-0000-0000-0000-000000000000" &&
							id !== "VIRTUAL"
						);
					})
					.map((item: any) => {
						const rawId =
							item.id ??
							item.Id ??
							item.inventoryId ??
							item.inventory_id ??
							item.inventoryLevelId ??
							item.inventory_level_id;
						return {
							inventory_id: String(rawId || ""),
							product_id:
								item.productId || item.product_id || item.ProductId || "",
							product_name:
								item.productName ||
								item.product_name ||
								item.ProductName ||
								"Unknown Product",
							warehouse_id:
								item.warehouseId || item.warehouse_id || item.WarehouseId || "",
							warehouse_name:
								item.warehouseName ||
								item.warehouse_name ||
								item.WarehouseName ||
								"Unknown Warehouse",
							quantity: Number(item.quantity ?? item.Quantity ?? 0),
							capacity: Number(item.capacity ?? item.Capacity ?? 100),
							location_aisle:
								item.locationAisle ||
								item.location_aisle ||
								item.LocationAisle ||
								"Main",
							stock_minimum: Number(
								item.stockMinimum ??
									item.stock_minimum ??
									item.StockMinimum ??
									5,
							),
							supplier_name:
								item.supplier_name ||
								item.supplierName ||
								item.SupplierName ||
								"Unknown Supplier",
							last_updated:
								item.updated_at ||
								item.updatedAt ||
								item.UpdatedAt ||
								new Date().toISOString(),
							cost_price: Number(
								item.costPrice ||
									item.cost_price ||
									item.CostPrice ||
									item.product?.cost_price ||
									0,
							),
							created_at: item.createdAt ?? item.created_at,
							is_deleted: !!item.isArchived,
							health_status: (() => {
								const qty = Number(item.quantity ?? 0);
								const min = Number(
									item.stockMinimum ??
										item.stock_minimum ??
										item.StockMinimum ??
										5,
								);
								if (qty <= 0) return "out_of_stock";
								if (qty <= min) return "low_stock";
								return "in_stock";
							})(),
						};
					});
				return normalizePaginatedResponse({
					...response,
					data: mappedData,
				});
			},
			providesTags: ["Inventory"],
		}),
		getWarehouseValuations: builder.query<any[], string | number | void>({
			query: (warehouseId: string | number | void) => ({
				url: "inventories/valuations",
				params: {
					warehouse_id: warehouseId || undefined,
				},
			}),
			transformResponse: (response: any) => {
				const rawData =
					response?.data ?? (Array.isArray(response) ? response : []);
				return rawData.map((v: any) => ({
					warehouse_id:
						v.warehouse_id || v.warehouseId || v.WarehouseId || v.id,
					warehouse_name:
						v.warehouse_name || v.warehouseName || v.WarehouseName || v.name,
					monetary_value: Number(
						v.monetary_value || v.monetaryValue || v.MonetaryValue || 0,
					),
					total_items: Number(
						v.total_items || v.totalItems || v.TotalItems || 0,
					),
					products: v.products || v.Products || [],
				}));
			},
			providesTags: ["Inventory"],
		}),
		bulkUploadProducts: builder.mutation<any, File>({
			query: (file) => {
				const formData = new FormData();
				formData.append("file", file);
				return {
					url: "products/bulk-upload",
					method: "POST",
					body: formData,
				};
			},
			invalidatesTags: ["Inventory"],
		}),
		createInventory: builder.mutation<
			any,
			{
				warehouseId: string | number;
				productId: string | number;
				quantity: number;
				capacity: number;
			}
		>({
			query: (body) => ({
				url: "inventories",
				method: "POST",
				body: {
					warehouse_id: body.warehouseId,
					product_id: body.productId,
					quantity: body.quantity,
					capacity: body.capacity,
				},
			}),
			invalidatesTags: ["Inventory"],
		}),
		updateInventory: builder.mutation<
			void,
			{ id: string | number; quantity: number; capacity: number }
		>({
			query: ({ id, ...body }) => ({
				url: `inventories/${id}`,
				method: "PUT",
				body,
			}),
			invalidatesTags: ["Inventory"],
		}),
		requestStockVerification: builder.mutation<void, string>({
			query: (id: string) => ({
				url: `inventories/${id}/request-verification`,
				method: "POST",
			}),
		}),
		getReconciliations: builder.query<
			PaginatedResponse<any>,
			PaginationParams & { startDate?: string; endDate?: string }
		>({
			query: (params) => ({
				url: "inventories/reconciliations",
				params: {
					page_number: params.pageNumber,
					page_size: params.pageSize,
					startDate: params.startDate,
					endDate: params.endDate,
				},
			}),
			transformResponse: (response: any) =>
				normalizePaginatedResponse<any>(response),
			providesTags: ["Inventory"],
		}),
	}),
});

export const {
	useGetProductsQuery,
	useCreateProductMutation,
	useUpdateProductMutation,
	useGetInventoryHistoryQuery,
	useGetRestockRequestsQuery,
	useCreateRestockRequestMutation,
	useUpdateRestockRequestStatusMutation,
	useGetWarehousesQuery,
	useCreateWarehouseMutation,
	useUpdateWarehouseMutation,
	useGetInventoryHealthQuery,
	useGetWarehouseValuationsQuery,
	useArchiveProductMutation,
	useBulkUploadProductsMutation,
	useCreateInventoryMutation,
	useUpdateInventoryMutation,
	useUpdatePurchaseOrderStatusMutation,
	useRequestStockVerificationMutation,
	useGetReconciliationsQuery,
} = inventoryApi;
