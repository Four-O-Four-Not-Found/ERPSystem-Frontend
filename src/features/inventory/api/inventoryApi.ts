import { baseApi } from "../../../core/api/baseApi";
import { Product, InventoryHistoryEntry, RestockRequest, Warehouse } from "../../../core/types/inventory";
import { PaginatedResponse, PaginationParams } from "../../../core/api/types";

export const inventoryApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getProducts: builder.query<PaginatedResponse<Product>, PaginationParams>({
      query: (params: PaginationParams) => ({
        url: '/inventory',
        params,
      }),
      providesTags: (result: PaginatedResponse<Product> | undefined) =>
        result
          ? [
              ...result.data.map(({ product_id }: { product_id: number }) => ({ type: 'Inventory' as const, id: product_id })),
              { type: 'Inventory', id: 'LIST' },
            ]
          : [{ type: 'Inventory', id: 'LIST' }],
    }),
    createProduct: builder.mutation<Product, Partial<Product>>({
      query: (product: Partial<Product>) => ({
        url: '/inventory',
        method: 'POST',
        body: product,
      }),
      invalidatesTags: [{ type: 'Inventory', id: 'LIST' }],
    }),
    updateProduct: builder.mutation<void, { id: number; product: Partial<Product> }>({
      query: ({ id, product }: { id: number; product: Partial<Product> }) => ({
        url: `/inventory/${id}`,
        method: 'PUT',
        body: product,
      }),
      async onQueryStarted({ id, product }: { id: number; product: Partial<Product> }, { dispatch, queryFulfilled }: { dispatch: any; queryFulfilled: any }) {
        const patchResult = dispatch(
          inventoryApi.util.updateQueryData('getProducts', { pageNumber: 1, pageSize: 50 }, (draft: PaginatedResponse<Product>) => {
            const index = draft.data.findIndex((p: Product) => p.product_id === id);
            if (index !== -1) {
              draft.data[index] = { ...draft.data[index], ...product };
            }
          })
        );
        try {
          await queryFulfilled;
        } catch {
          patchResult.undo();
        }
      },
      invalidatesTags: (result: any, error: any, { id }: { id: number }) => [{ type: 'Inventory', id }],
    }),
    getInventoryHistory: builder.query<PaginatedResponse<InventoryHistoryEntry>, PaginationParams>({
      query: (params) => ({
        url: '/inventory/history',
        params,
      }),
      providesTags: ['Inventory'],
    }),
    getRestockRequests: builder.query<PaginatedResponse<RestockRequest>, PaginationParams>({
      query: (params) => ({
        url: '/inventory/restock-requests',
        params,
      }),
      providesTags: ['Inventory'],
    }),
    createRestockRequest: builder.mutation<RestockRequest, Partial<RestockRequest>>({
      query: (request) => ({
        url: '/inventory/restock-requests',
        method: 'POST',
        body: request,
      }),
      invalidatesTags: ['Inventory'],
    }),
    updateRestockRequestStatus: builder.mutation<void, { id: string; status: string; adminReason?: string; dateToDeliver?: string | null }>({ 
      query: ({ id, status, adminReason, dateToDeliver }) => ({
        url: `/inventory/restock-requests/${id}/status`,
        method: 'PATCH',
        body: { status, adminReason, dateToDeliver },
      }),
      invalidatesTags: ['Inventory'],
    }),
    getWarehouses: builder.query<Warehouse[], void>({
      query: () => '/inventory/warehouses',
      providesTags: ['Inventory'],
    }),
    createWarehouse: builder.mutation<Warehouse, Partial<Warehouse>>({
      query: (warehouse) => ({
        url: '/inventory/warehouses',
        method: 'POST',
        body: warehouse,
      }),
      invalidatesTags: ['Inventory'],
    }),
    updateWarehouse: builder.mutation<void, { id: number; warehouse: Partial<Warehouse> }>({
      query: ({ id, warehouse }) => ({
        url: `/inventory/warehouses/${id}`,
        method: 'PUT',
        body: warehouse,
      }),
      invalidatesTags: ['Inventory'],
    }),
    uploadProductsCsv: builder.mutation<any, File>({
      query: (file: File) => {
        const formData = new FormData();
        formData.append('file', file);
        return {
          url: '/inventory/products/bulk-upload',
          method: 'POST',
          body: formData,
        };
      },
      invalidatesTags: [{ type: 'Inventory', id: 'LIST' }],
    }),
    uploadWarehousesCsv: builder.mutation<any, File>({
      query: (file: File) => {
        const formData = new FormData();
        formData.append('file', file);
        return {
          url: '/inventory/warehouses/bulk-upload',
          method: 'POST',
          body: formData,
        };
      },
      invalidatesTags: ['Inventory'],
    }),
    getProductBySku: builder.query<Product, string>({
      query: (sku) => `/inventory/sku/${sku}`,
      providesTags: (result, error, sku) => [{ type: 'Inventory', id: `SKU-${sku}` }],
    }),
    getInventoryHealth: builder.query<any[], void>({
      query: () => '/inventory/health',
      providesTags: ['Inventory'],
    }),
    getWarehouseValuations: builder.query<any[], void>({
      query: () => '/inventory/warehouses/valuations',
      providesTags: ['Inventory'],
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
} = inventoryApi;

