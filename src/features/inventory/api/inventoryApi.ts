import { baseApi } from "../../../core/api/baseApi";
import { normalizePaginatedResponse } from "../../../core/api/pagination";
import {
	Product,
	InventoryHistoryEntry,
	RestockRequest,
	Warehouse,
} from "../../../core/types/inventory";
import { PaginatedResponse, PaginationParams } from "../../../core/api/types";

export const inventoryApi = baseApi.injectEndpoints({
	endpoints: (builder) => ({
		getProducts: builder.query<
			PaginatedResponse<Product>,
			PaginationParams & { warehouseId?: number; includeArchived?: boolean }
		>({
			query: ({ warehouseId, includeArchived, pageNumber, pageSize }: PaginationParams & { warehouseId?: number; includeArchived?: boolean }) => ({
				url: "products",
				params: { 
					page_number: pageNumber,
					page_size: pageSize,
					warehouse_id: warehouseId,
					include_archived: includeArchived,
				},
			}),
			transformResponse: normalizePaginatedResponse<Product>,
			providesTags: (result: PaginatedResponse<Product> | undefined) =>
				result
					? [
							...result.data.map(({ product_id }: { product_id: number }) => ({
								type: "Inventory" as const,
								id: product_id,
							})),
							{ type: "Inventory", id: "LIST" },
						]
					: [{ type: "Inventory", id: "LIST" }],
		}),
		createProduct: builder.mutation<Product, Partial<Product>>({
			query: (product: Partial<Product>) => ({
				url: "products",
				method: "POST",
				body: product,
			}),
			invalidatesTags: [{ type: "Inventory", id: "LIST" }],
		}),
		updateProduct: builder.mutation<
			Product,
			{ id: number; product: Partial<Product> }
		>({
			query: ({ id, product }: { id: number; product: Partial<Product> }) => ({
				url: `products/${id}`,
				method: "PUT",
				body: product,
			}),
			invalidatesTags: (result: any, error: any, { id }: { id: number }) => [
				{ type: "Inventory", id },
				{ type: "Inventory", id: "LIST" },
			],
		}),
		archiveProduct: builder.mutation<void, number>({
			query: (id: number) => ({
				url: `products/${id}`,
				method: "DELETE",
			}),
			invalidatesTags: [{ type: "Inventory", id: "LIST" }],
		}),
		restoreProduct: builder.mutation<void, number>({
			query: (id: number) => ({
				url: `inventory/${id}/restore`,
				method: "POST",
			}),
			invalidatesTags: [{ type: "Inventory", id: "LIST" }],
		}),
		updateProductStatus: builder.mutation<
			Product,
			{ id: number; status: "approved" | "rejected" }
		>({
			query: ({ id, status }: { id: number; status: "approved" | "rejected" }) => ({
				url: `inventory/products/${id}/status`,
				method: "PATCH",
				body: { status },
			}),
			invalidatesTags: [{ type: "Inventory", id: "LIST" }],
		}),
		getInventoryHistory: builder.query<
			PaginatedResponse<InventoryHistoryEntry>,
			PaginationParams & { warehouseId?: number }
		>({
			query: ({ warehouseId, pageNumber, pageSize }: PaginationParams & { warehouseId?: number }) => ({
				url: "inventory/history",
				params: { 
					page_number: pageNumber,
					page_size: pageSize,
					warehouse_id: warehouseId,
				},
			}),
			transformResponse: normalizePaginatedResponse<InventoryHistoryEntry>,
			providesTags: ["Inventory"],
		}),
		getRestockRequests: builder.query<
			PaginatedResponse<RestockRequest>,
			PaginationParams & { 
				warehouseId?: number;
				sortBy?: string;
				sortDirection?: "asc" | "desc";
			}
		>({
			query: ({ warehouseId, pageNumber, pageSize, sortBy, sortDirection }: any) => ({
				url: "restockrequests",
				params: { 
					page_number: pageNumber,
					page_size: pageSize,
					warehouse_id: warehouseId,
					sort_by: sortBy,
					sort_direction: sortDirection,
				},
			}),
			transformResponse: normalizePaginatedResponse<RestockRequest>,
			providesTags: ["Inventory"],
		}),
		createRestockRequest: builder.mutation<
			RestockRequest,
			Partial<RestockRequest>
		>({
			query: (request: Partial<RestockRequest>) => ({
				url: "restockrequests",
				method: "POST",
				body: request,
			}),
			invalidatesTags: ["Inventory"],
		}),
		updateRestockRequestStatus: builder.mutation<
			void,
			{
				id: string;
				status: string;
				admin_reason?: string;
				date_to_deliver?: string | null;
			}
		>({
			query: ({ id, status, admin_reason, date_to_deliver }: { id: string; status: string; admin_reason?: string; date_to_deliver?: string | null }) => ({
				url: `restockrequests/${id}/status`,
				method: "PUT",
				body: { 
					status, 
					adminReason: admin_reason,
					dateToDeliver: date_to_deliver,
				},
			}),
			invalidatesTags: ["Inventory"],
		}),
		getWarehouses: builder.query<Warehouse[], void>({
			query: () => "warehouses",
			providesTags: ["Inventory"],
		}),
		createWarehouse: builder.mutation<Warehouse, Partial<Warehouse>>({
			query: (warehouse: Partial<Warehouse>) => ({
				url: "warehouses",
				method: "POST",
				body: warehouse,
			}),
			invalidatesTags: ["Inventory"],
		}),
		updateWarehouse: builder.mutation<
			void,
			{ id: number; warehouse: Partial<Warehouse> }
		>({
			query: ({ id, warehouse }: { id: number; warehouse: Partial<Warehouse> }) => ({
				url: `warehouses/${id}`,
				method: "PUT",
				body: warehouse,
			}),
			invalidatesTags: ["Inventory"],
		}),
		uploadProductsCsv: builder.mutation<any, File>({
			query: (file: File) => {
				const formData = new FormData();
				formData.append("file", file);
				return {
					url: "inventory/products/bulk-upload",
					method: "POST",
					body: formData,
				};
			},
			invalidatesTags: [{ type: "Inventory", id: "LIST" }],
		}),
		uploadWarehousesCsv: builder.mutation<any, File>({
			query: (file: File) => {
				const formData = new FormData();
				formData.append("file", file);
				return {
					url: "inventory/warehouses/bulk-upload",
					method: "POST",
					body: formData,
				};
			},
			invalidatesTags: ["Inventory"],
		}),
		getProductBySku: builder.query<Product, string>({
			query: (sku) => `inventory/sku/${sku}`,
			providesTags: (result: any, error: any, sku: string) => [
				{ type: "Inventory", id: `SKU-${sku}` },
			],
		}),
		getInventoryHealth: builder.query<any[], number | void>({
			query: (warehouseId: number | void) => ({
				url: "inventory/health",
				params: warehouseId ? { warehouse_id: warehouseId } : undefined,
			}),
			providesTags: ["Inventory"],
		}),
		getWarehouseValuations: builder.query<any[], number | void>({
			query: (warehouseId: number | void) => ({
				url: "inventory/valuations",
				params: warehouseId ? { warehouse_id: warehouseId } : undefined,
			}),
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
	useUploadProductsCsvMutation,
	useUploadWarehousesCsvMutation,
	useGetProductBySkuQuery,
	useGetInventoryHealthQuery,
	useGetWarehouseValuationsQuery,
	useArchiveProductMutation,
	useRestoreProductMutation,
	useUpdateProductStatusMutation,
} = inventoryApi;
