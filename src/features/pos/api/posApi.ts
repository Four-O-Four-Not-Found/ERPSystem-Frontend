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
                    page_number: params.pageNumber,
                    page_size: params.pageSize
                },
            }),
            transformResponse: (response: any) =>
                normalizePaginatedResponse<Order>(
                    normalizePaginatedResponse(response).data.map((order: any) => ({
                        order_id: String(order.id),
                        order_type:
                            String(order.orderType || '').toLowerCase() === 'delivery'
                                ? 'delivery'
                                : 'instore',
                        payment_status: (
                            String(order.paymentStatus || '').toLowerCase() === 'pending'
                                ? 'pending'
                                : String(order.paymentStatus || '').toLowerCase() === 'refunded'
                                    ? 'refunded'
                                    : 'paid'
                        ) as Order['payment_status'],
                        fulfillment_warehouse_id: 0,
                        cashier_id: String(order.cashierId),
                        subtotal: Number(order.subtotal ?? 0),
                        tax_amount: Number(order.tax ?? 0),
                        delivery_fee: 0,
                        total_amount: Number(order.totalAmount ?? 0),
                        is_void: !!order.isArchived,
                        date_time: order.createdAt,
                        created_at: order.createdAt,
                        updated_at: order.createdAt,
                        is_deleted: !!order.isArchived,
                        order_items: (order.items || []).map((item: any, index: number) => ({
                            item_id: index,
                            order_id: String(order.id),
                            product_id: item.productId,
                            quantity: Number(item.quantity ?? 0),
                            unit_price: Number(item.unitPrice ?? 0),
                            line_total: Number(item.totalPrice ?? 0),
                        })),
                    })),
                ),
            providesTags: ['POS'],
        }),
        createTransaction: builder.mutation<Order, Partial<Order>>({
            query: (order: Partial<Order>) => ({
                url: 'orders',
                method: 'POST',
                body: {
                    orderType: order.order_type === 'delivery' ? 'Delivery' : 'InStore',
                    cashierId: Number(order.cashier_id ?? 0),
                    subtotal: order.subtotal ?? 0,
                    tax: order.tax_amount ?? 0,
                    totalAmount: order.total_amount ?? 0,
                    paymentStatus: String(order.payment_status || 'paid'),
                    items: (order.order_items || []).map((item) => ({
                        productId: item.product_id,
                        quantity: item.quantity,
                        unitPrice: item.unit_price,
                        totalPrice: item.line_total ?? item.unit_price * item.quantity,
                    })),
                },
            }),
            invalidatesTags: ['POS', 'Inventory'],
        }),
        getOrderById: builder.query<Order, string>({
            query: (id: string) => `orders/${id}`,
            transformResponse: (order: any) => ({
                order_id: String(order.id),
                order_type:
                    String(order.orderType || '').toLowerCase() === 'delivery'
                        ? 'delivery'
                        : 'instore',
                payment_status:
                    String(order.paymentStatus || '').toLowerCase() === 'pending'
                        ? 'pending'
                        : String(order.paymentStatus || '').toLowerCase() === 'refunded'
                            ? 'refunded'
                            : 'paid',
                fulfillment_warehouse_id: 0,
                cashier_id: String(order.cashierId ?? ''),
                cashier_name: order.cashierUsername ?? 'Unknown',
                subtotal: Number(order.subtotal ?? 0),
                tax_amount: Number(order.tax ?? 0),
                delivery_fee: 0,
                total_amount: Number(order.totalAmount ?? 0),
                is_void: !!order.isArchived,
                date_time: order.createdAt,
                created_at: order.createdAt,
                updated_at: order.createdAt,
                is_deleted: !!order.isArchived,
                order_items: (order.items || []).map((item: any, index: number) => ({
                    item_id: index,
                    order_id: String(order.id),
                    product_id: item.productId,
                    quantity: Number(item.quantity ?? 0),
                    unit_price: Number(item.unitPrice ?? 0),
                    line_total: Number(item.totalPrice ?? 0),
                })),
            }) as any,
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
            queryFn: async () => ({ data: [] }),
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
