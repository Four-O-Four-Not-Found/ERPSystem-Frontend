import { baseApi } from "../../../core/api/baseApi";
import { PaginatedResponse, PaginationParams } from "../../../core/api/types";

export interface Order {
    orderId: string;
    orderType: string;
    dateTime: string;
    cashierId: string;
    subtotal: number;
    taxAmount: number;
    deliveryFee: number;
    totalAmount: number;
    isVoid: boolean;
}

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
