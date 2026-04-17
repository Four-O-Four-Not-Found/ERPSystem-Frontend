import { baseApi } from "../../../core/api/baseApi";
import { PaginatedResponse, PaginationParams } from "../../../core/api/types";

export interface Supplier {
    supplierId: number;
    supplierName: string;
    contactPerson: string;
    phoneNumber: string;
    email: string;
    status: string;
}

export interface PurchaseOrder {
    poId: string;
    supplierId: number;
    orderedBy: string;
    status: string;
    totalCost: number;
    createdAt: string;
}

export const supplierApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getSuppliers: builder.query<PaginatedResponse<Supplier>, PaginationParams>({
            query: (params) => ({
                url: '/suppliers',
                params,
            }),
            providesTags: ['Suppliers'],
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
    }),
});

export const {
    useGetSuppliersQuery,
    useGetSupplierByIdQuery,
    useRestockMutation,
} = supplierApi;
