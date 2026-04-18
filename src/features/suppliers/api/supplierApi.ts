import { baseApi } from "../../../core/api/baseApi";
import { PaginatedResponse, PaginationParams } from "../../../core/api/types";
import { Supplier, PurchaseOrder } from "../../../core/types/supplier";

export type { Supplier, PurchaseOrder };

export const supplierApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getSuppliers: builder.query<PaginatedResponse<Supplier>, PaginationParams>({
      query: (params) => ({
        url: '/suppliers',
        params,
      }),
      providesTags: (result: PaginatedResponse<Supplier> | undefined) =>
        result
          ? [
              ...result.data.map(({ supplier_id }) => ({ type: 'Suppliers' as const, id: supplier_id })),
              { type: 'Suppliers', id: 'LIST' },
            ]
          : [{ type: 'Suppliers', id: 'LIST' }],
    }),
        getSupplierById: builder.query<Supplier, number>({
            query: (id) => `/suppliers/${id}`,
            providesTags: (result, error, id) => [{ type: 'Suppliers', id }],
        }),
        restock: builder.mutation<any, { id: number; request: any }>({
            query: ({ id, request }) => ({
                url: `/suppliers/${id}/restock`,
                method: 'POST',
                body: request,
            }),
            invalidatesTags: ['Suppliers', 'Inventory'],
        }),
        getSupplierMessages: builder.query<any[], number>({
            query: (id) => `/suppliers/${id}/messages`,
            providesTags: (result, error, id) => [{ type: 'Suppliers', id: `MESSAGES-${id}` }],
        }),
        updatePurchaseOrderStatus: builder.mutation<any, { id: string | number; status: string }>({
            query: ({ id, status }) => ({
                url: `/purchase-orders/${id}/status`,
                method: 'PATCH',
                body: { status },
            }),
            invalidatesTags: ['Suppliers', 'Inventory'],
        }),
        getPurchaseOrders: builder.query<PurchaseOrder[], void>({
            query: () => '/purchase-orders',
            providesTags: ['Suppliers'],
        }),
        getPurchaseOrderById: builder.query<PurchaseOrder, string | number>({
            query: (id) => `/purchase-orders/${id}`,
            providesTags: (result, error, id) => [{ type: 'Suppliers', id: `PO-${id}` }],
        }),
    }),
});

export const {
    useGetSuppliersQuery,
    useGetSupplierByIdQuery,
    useRestockMutation,
    useGetSupplierMessagesQuery,
    useUpdatePurchaseOrderStatusMutation,
    useGetPurchaseOrdersQuery,
    useGetPurchaseOrderByIdQuery,
} = supplierApi;
