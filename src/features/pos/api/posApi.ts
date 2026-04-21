import { baseApi } from "../../../core/api/baseApi";
import { normalizePaginatedResponse } from "../../../core/api/pagination";
import { PaginatedResponse, PaginationParams } from "../../../core/api/types";
import { Order } from "../../../core/types/pos";

export const posApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getTransactionHistory: builder.query<PaginatedResponse<Order>, any>({
            query: (params) => ({
                url: '/pos/history',
                params: {
                    search_query: params.searchQuery,
                    filter_type: params.filterType,
                    page_number: params.pageNumber,
                    page_size: params.pageSize
                },
            }),
            transformResponse: normalizePaginatedResponse<Order>,
            providesTags: ['POS'],
        }),
        createTransaction: builder.mutation<Order, Partial<Order>>({
            query: (order) => ({
                url: '/pos/transaction',
                method: 'POST',
                body: order,
            }),
            invalidatesTags: ['POS', 'Inventory'],
        }),
        getOrderById: builder.query<Order, string>({
            query: (id) => `/pos/transaction/${id}`,
            providesTags: (result, error, id) => [{ type: 'POS', id }],
        }),
        voidTransaction: builder.mutation<void, string>({
            query: (id) => ({
                url: `/pos/transaction/${id}/void`,
                method: 'PATCH',
            }),
            invalidatesTags: ['POS', 'Inventory', 'Finance'],
        }),
        getDeliveryHotspots: builder.query<{ lat: number, lng: number }[], void>({
            query: () => '/pos/delivery-hotspots',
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
