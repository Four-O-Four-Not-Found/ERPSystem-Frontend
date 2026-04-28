import { baseApi } from "../../../core/api/baseApi";
import { normalizePaginatedResponse } from "../../../core/api/pagination";
import { PaginatedResponse, PaginationParams } from "../../../core/api/types";
import {
	Supplier,
	PurchaseOrder,
	PurchaseOrderItem,
	PurchaseOrderStatus,
	SupplierPerformance,
} from "../../../core/types/supplier";

export interface SupplierStats {
	monthly_purchase_order_spend: number;
	total_suppliers: number;
	open_purchase_orders: number;
	average_delivery_days: number;
	on_time_delivery_rate: number;
}

export type { Supplier, PurchaseOrder, PurchaseOrderItem, SupplierPerformance };

export const supplierApi = baseApi.injectEndpoints({
	endpoints: (builder) => ({
		getSuppliers: builder.query<PaginatedResponse<Supplier>, PaginationParams>({
			query: ({ pageNumber, pageSize, searchTerm }: PaginationParams) => ({
				url: "suppliers",
				params: {
					page_number: pageNumber,
					page_size: pageSize,
					searchTerm,
				},
			}),
			transformResponse: (response: any) => {
				const normalized = normalizePaginatedResponse<any>(response);
				return {
					...normalized,
					data: normalized.data.map((supplier: any) => ({
						supplier_id: String(supplier.id),
						supplier_name: supplier.name,
						contact_person: supplier.name,
						phone_number: supplier.contactNumber ?? "",
						email: supplier.email ?? "",
						status: supplier.isArchived ? "inactive" : "active",
						created_at: supplier.createdAt,
						is_deleted: !!supplier.isArchived,
					})),
				};
			},
			providesTags: (result: PaginatedResponse<Supplier> | undefined) =>
				result
					? [
							...result.data.map(({ supplier_id }) => ({
								type: "Suppliers" as const,
								id: supplier_id,
							})),
							{ type: "Suppliers", id: "LIST" },
						]
					: [{ type: "Suppliers", id: "LIST" }],
		}),
		getSupplierById: builder.query<Supplier, string | number>({
			query: (id) => `suppliers/${id}`,
			transformResponse: (supplier: any) => ({
				supplier_id: String(supplier.id),
				supplier_name: supplier.name,
				contact_person: supplier.name,
				phone_number: supplier.contactNumber ?? "",
				email: supplier.email ?? "",
				status: supplier.isArchived ? "inactive" : "active",
				created_at: supplier.createdAt,
				is_deleted: !!supplier.isArchived,
			}),
			providesTags: (result, error, id) => [{ type: "Suppliers", id }],
		}),
		restock: builder.mutation<any, { id: number; request: any }>({
			queryFn: async () => ({
				error: {
					status: 405,
					data: {
						message:
							"Restock is handled through restock requests in the backup API.",
					},
				} as any,
			}),
			invalidatesTags: ["Suppliers", "Inventory"],
		}),
		updatePurchaseOrderStatus: builder.mutation<
			any,
			{ id: string | number; status: string; actualQuantityReceived?: number }
		>({
			query: ({ id, status, actualQuantityReceived }) => ({
				url: `purchaseorders/${id}/status`,
				method: "PUT",
				body: {
					status: status === "received" ? "Received" : "Pending",
					actual_quantity_received: actualQuantityReceived ?? null,
				},
			}),
			invalidatesTags: ["Suppliers", "Inventory"],
		}),
		getPurchaseOrders: builder.query<
			PaginatedResponse<PurchaseOrder>,
			PaginationParams | void
		>({
			query: (params) => ({
				url: "purchaseorders",
				params: params
					? {
							page_number: params.pageNumber,
							page_size: params.pageSize,
							searchTerm: params.searchTerm,
						}
					: undefined,
			}),
			transformResponse: (response: any) => {
				const normalized = normalizePaginatedResponse<any>(response);
				return {
					...normalized,
					data: normalized.data.map((po: any) => {
						const poId = String(po.id || po.po_id);
						const supId = String(po.supplierId || po.supplier_id || "");
						const whId = String(po.warehouseId || po.warehouse_id || "");
						const prodId = String(po.productId || po.product_id || "");
						const supName = String(
							po.supplierName || po.supplier_name || "Unknown Supplier",
						);
						const whName = String(
							po.warehouseName || po.warehouse_name || "Unknown Warehouse",
						);
						const prodName = String(
							po.productName || po.product_name || "Unknown Product",
						);

						const getStatusWord = (s: any) => {
							const statuses: Record<number, string> = {
								0: "pending",
								1: "in-transit",
								2: "received",
								3: "cancelled",
							};
							const n = typeof s === "number" ? s : parseInt(String(s));
							return (
								statuses[n] ||
								(typeof s === "string" ? s.toLowerCase() : "unknown")
							);
						};

						const statusWord = getStatusWord(po.status);

						return {
							po_id: poId,
							supplier_id: supId,
							supplier_name: supName,
							warehouse_name: whName,
							product_name: prodName,
							ordered_by: "",
							destination_warehouse_id: whId,
							status: statusWord as PurchaseOrderStatus,
							status_int:
								typeof po.status === "number"
									? po.status
									: parseInt(String(po.status)) || 0,
							restock_request_id: String(
								po.restockRequestId || po.restock_request_id || "",
							),
							inventory_id: String(po.inventoryId || po.inventory_id || ""),
							warehouse_id: whId,
							total_amount: Number(
								po.totalCost || po.total_cost || po.total_amount || 0,
							),
							requested_quantity: Number(
								po.requestedQuantity || po.requested_quantity || 0,
							),
							actual_quantity_received:
								po.actualQuantityReceived ??
								po.actual_quantity_received ??
								null,
							created_at: po.createdAt || po.created_at,
							updated_at: po.createdAt || po.created_at,
							received_at:
								String(po.status || "").toLowerCase() === "received"
									? po.createdAt || po.created_at
									: undefined,
							received_date: po.receivedDate || po.received_date,
							scheduled_date: po.scheduledDate || po.scheduled_date,
							is_deleted: !!(po.isArchived || po.is_archived),
							order_items: [
								{
									item_id: 0,
									po_id: poId,
									product_id: prodId,
									quantity: Number(
										po.requestedQuantity || po.requested_quantity || 0,
									),
									unit_cost: Number(po.unitCost || po.unit_cost || 0),
									total_cost: Number(po.totalCost || po.total_cost || 0),
									product: {
										product_id: prodId,
										product_name: prodName,
										category: "",
										unit_of_measure: "piece",
										pieces_per_unit: 1,
										price: 0,
										cost_price: Number(po.unitCost || 0),
										description: "",
										added_by: "",
										supplier_id: null,
										status: "approved",
										is_deleted: false,
									},
								},
							],
							supplier: {
								supplier_id: supId,
								supplier_name: supName,
								contact_person: "",
								phone_number: "",
								email: "",
								status: "active",
							},
							destination_warehouse: {
								warehouse_id: whId,
								warehouse_name: whName,
								location_address: whName,
								manager_id: null,
								is_active: true,
							},
							payment_method: po.payment_method ?? po.paymentMethod ?? 0,
						};
					}),
				};
			},
			providesTags: ["Suppliers"],
		}),
		getPurchaseOrderById: builder.query<PurchaseOrder, string | number>({
			query: (id) => `purchaseorders/${id}`,
			transformResponse: (response: any) => {
				const po = response?.data || response;
				return {
					po_id: String(po.po_id || po.id),
					supplier_id: String((po.supplier_id || po.supplierId) ?? ""),
					ordered_by: "",
					destination_warehouse_id: String(
						(po.warehouse_id || po.warehouseId) ?? "",
					),
					status: (() => {
						const statuses: Record<number, string> = {
							0: "pending",
							1: "in-transit",
							2: "received",
							3: "cancelled",
						};
						const n =
							typeof po.status === "number"
								? po.status
								: parseInt(String(po.status));
						return (statuses[n] ||
							String(po.status || "").toLowerCase()) as PurchaseOrderStatus;
					})(),
					status_int:
						typeof po.status === "number"
							? po.status
							: parseInt(String(po.status)) || 0,
					restock_request_id: String(
						po.restock_request_id || po.restockRequestId || "",
					),
					inventory_id: String(po.inventory_id || po.inventoryId || ""),
					warehouse_id: String(po.warehouse_id || po.warehouseId || ""),
					supplier_name: String(
						po.supplierName ||
							po.supplier_name ||
							po.SupplierName ||
							"Unknown Supplier",
					),
					warehouse_name: String(
						po.warehouseName ||
							po.warehouse_name ||
							po.WarehouseName ||
							"Unknown Warehouse",
					),
					product_name: String(
						po.productName ||
							po.product_name ||
							po.ProductName ||
							"Unknown Product",
					),
					total_amount: Number(
						po.totalCost || po.total_cost || po.total_amount || 0,
					),
					requested_quantity: Number(
						po.requested_quantity ?? po.requestedQuantity ?? 0,
					),
					actual_quantity_received:
						po.actual_quantity_received ?? po.actualQuantityReceived ?? null,
					created_at: po.created_at || po.createdAt,
					updated_at: po.created_at || po.createdAt,
					received_at:
						String(po.status || "").toLowerCase() === "received" ||
						po.status === 2
							? po.created_at || po.createdAt
							: undefined,
					received_date: po.receivedDate || po.received_date,
					scheduled_date: po.scheduledDate || po.scheduled_date,
					is_deleted: !!(po.is_archived || po.isArchived),
					order_items:
						po.order_items && po.order_items.length > 0
							? po.order_items
							: [
									{
										item_id: 0,
										po_id: String(po.po_id || po.id),
										product_id: String((po.product_id || po.productId) ?? ""),
										quantity: Number(
											po.requested_quantity ?? po.requestedQuantity ?? 0,
										),
										unit_cost: Number(po.unitCost || po.unit_cost || 0),
										total_cost: Number(
											po.totalCost || po.total_cost || po.total_cost || 0,
										),
										product:
											po.product_name || po.productName
												? {
														product_id: String(
															po.product_id || po.productId || "",
														),
														product_name: String(
															po.product_name ||
																po.productName ||
																"Unknown Product",
														),
														category: "",
														unit_of_measure: "piece",
														pieces_per_unit: 1,
														price: 0,
														cost_price: Number(po.unitCost || 0),
														description: "",
														added_by: "",
														supplier_id: null,
														status: "approved",
														is_deleted: false,
													}
												: undefined,
									},
								],
					payment_method: po.payment_method ?? po.paymentMethod ?? 0,
				};
			},
			providesTags: (result, error, id) => [
				{ type: "Suppliers", id: `PO-${id}` },
			],
		}),
		createSupplier: builder.mutation<Supplier, Partial<Supplier>>({
			query: (supplier: Partial<Supplier>) => ({
				url: "suppliers",
				method: "POST",
				body: {
					name: supplier.supplier_name,
					email: supplier.email || null,
					contactNumber: supplier.phone_number || null,
				},
			}),
			invalidatesTags: [{ type: "Suppliers", id: "LIST" }],
		}),
		updateSupplier: builder.mutation<
			void,
			{ id: string | number; supplier: Partial<Supplier> }
		>({
			query: ({
				id,
				supplier,
			}: {
				id: string | number;
				supplier: Partial<Supplier>;
			}) => ({
				url: `suppliers/${id}`,
				method: "PUT",
				body: {
					name: supplier.supplier_name,
					email: supplier.email || null,
					contactNumber: supplier.phone_number || null,
				},
			}),
			invalidatesTags: (result, error, { id }) => [
				{ type: "Suppliers", id },
				{ type: "Suppliers", id: "LIST" },
			],
		}),
		getSupplierPerformance: builder.query<SupplierPerformance[], void>({
			query: () => "suppliers/performance",
			transformResponse: (response: any) =>
				(Array.isArray(response) ? response : []).map((s: any) => ({
					supplier_id: String(s.supplierId),
					supplier_name: s.supplierName,
					total_orders: s.totalOrders,
					on_time_count: s.onTimeCount,
					delayed_count: s.delayedCount,
					early_count: s.earlyCount,
					performance_percentage: s.performancePercentage,
				})),
			providesTags: ["Suppliers"],
		}),
		getSuppliersStats: builder.query<SupplierStats, void>({
			query: () => "suppliers/stats",
			transformResponse: (res: any) => ({
				monthly_purchase_order_spend: Number(res.monthly_purchase_order_spend ?? res.MonthlyPurchaseOrderSpend ?? 0),
				total_suppliers: Number(res.total_suppliers ?? res.TotalSuppliers ?? 0),
				open_purchase_orders: Number(res.open_purchase_orders ?? res.OpenPurchaseOrders ?? 0),
				average_delivery_days: Number(res.average_delivery_days ?? res.AverageDeliveryDays ?? 0),
				on_time_delivery_rate: Number(res.on_time_delivery_rate ?? res.OnTimeDeliveryRate ?? 0),
			}),
			providesTags: ["Suppliers"],
		}),
	}),
});

export const {
	useGetSuppliersQuery,
	useGetSupplierByIdQuery,
	useRestockMutation,
	useUpdatePurchaseOrderStatusMutation,
	useGetPurchaseOrdersQuery,
	useGetPurchaseOrderByIdQuery,
	useCreateSupplierMutation,
	useUpdateSupplierMutation,
	useGetSupplierPerformanceQuery,
	useGetSuppliersStatsQuery,
} = supplierApi;
