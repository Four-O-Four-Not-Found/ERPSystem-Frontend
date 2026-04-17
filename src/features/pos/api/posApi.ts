import { baseApi } from "../../../core/api/baseApi";
import { PaginatedResponse, PaginationParams } from "../../../core/api/types";
import { Order } from "../../../core/types/pos";

export const posApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getTransactionHistory: builder.query<PaginatedResponse<Order>, PaginationParams>({
            query: (params) => ({
                url: '/pos/history',
                params,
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
    }),
});

export const {
    useGetTransactionHistoryQuery,
    useCreateTransactionMutation,
} = posApi;
