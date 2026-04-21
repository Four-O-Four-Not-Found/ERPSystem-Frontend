import { baseApi } from "../../../core/api/baseApi";
import { normalizePaginatedResponse } from "../../../core/api/pagination";
import { PaginatedResponse, PaginationParams } from "../../../core/api/types";
import { Order } from "../../../core/types/pos";

export const posApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getTransactionHistory: builder.query<PaginatedResponse<Order>, any>({
            query: (params: any) => ({
                url: 'orders',
                params: {
                    searchQuery: params.searchQuery,
                    filterType: params.filterType,
                    pageNumber: params.pageNumber,
                    pageSize: params.pageSize
                },
            }),
            transformResponse: normalizePaginatedResponse<Order>,
            providesTags: ['POS'],
        }),
        createTransaction: builder.mutation<Order, Partial<Order>>({
            query: (order: Partial<Order>) => ({
                url: 'orders',
                method: 'POST',
                body: order,
            }),
            invalidatesTags: ['POS', 'Inventory'],
        }),
        getOrderById: builder.query<Order, string>({
            query: (id: string) => `orders/${id}`,
            providesTags: (result, error, id) => [{ type: 'POS', id }],
        }),
        voidTransaction: builder.mutation<void, string>({
            query: (id: string) => ({
                url: `transactions/${id}/void`,
                method: 'PUT',
            }),
            invalidatesTags: ['POS', 'Inventory', 'Finance'],
        }),
        getDeliveryHotspots: builder.query<{ lat: number, lng: number }[], void>({
            query: () => 'pos/delivery-hotspots',
            providesTags: ['POS'],
        }),
    }),
});

export const {
    useGetTransactionHistoryQuery,
    useCreateTransactionMutation,
    useGetOrderByIdQuery,
    useVoidTransactionMutation,
    useGetDeliveryHotspotsQuery,
} = posApi;
