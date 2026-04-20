import { baseApi } from "../../../core/api/baseApi";
import { PaginatedResponse, PaginationParams } from "../../../core/api/types";
import { Order } from "../../../core/types/pos";

export const posApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getTransactionHistory: builder.query<{ data: Order[], count: number }, any>({
            query: (params) => ({
                url: '/pos/history',
                params: {
                    searchQuery: params.searchQuery,
                    filterType: params.filterType,
                    page: params.pageNumber,
                    pageSize: params.pageSize
                },
            }),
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
