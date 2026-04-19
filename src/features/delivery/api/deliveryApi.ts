import { baseApi } from "../../../core/api/baseApi";
import { Order } from "../../../core/types/pos";

export interface DeliveryTicket {
    order_id: string;
    customer: string;
    address: string;
    phone: string;
    status: 'pending' | 'transit' | 'delivered';
    priority: 'normal' | 'express';
    assigned_driver?: string;
}

export const deliveryApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getActiveDeliveries: builder.query<DeliveryTicket[], void>({
            query: () => '/deliveries/active',
            providesTags: ['POS', 'Delivery' as any],
        }),
        updateDeliveryStatus: builder.mutation<void, { order_id: string; status: string }>({
            query: ({ order_id, status }) => ({
                url: `/deliveries/${order_id}/status`,
                method: 'PATCH',
                body: { status },
            }),
            invalidatesTags: ['POS', 'Delivery' as any],
        }),
    }),
});

export const {
    useGetActiveDeliveriesQuery,
    useUpdateDeliveryStatusMutation,
} = deliveryApi;
