import { baseApi } from "../../../core/api/baseApi";
import { PaginatedResponse, PaginationParams } from "../../../core/api/types";

export interface Supplier {
    supplier_id: number;
    supplier_name: string;
    contact_person: string;
    phone_number: string;
    email: string;
    status: string;
}

export interface PurchaseOrder {
    po_id: string;
    supplier_id: number;
    ordered_by: string;
    status: string;
    total_cost: number;
    created_at: string;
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
