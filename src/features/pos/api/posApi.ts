import { baseApi } from "../../../core/api/baseApi";
import { PaginatedResponse, PaginationParams } from "../../../core/api/types";

export interface Order {
    order_id: string;
    order_type: string;
    date_time: string;
    cashier_id: string;
    subtotal: number;
    tax_amount: number;
    delivery_fee: number;
    total_amount: number;
    is_void: boolean;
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
