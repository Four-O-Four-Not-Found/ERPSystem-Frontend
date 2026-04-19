import { baseApi } from "../../../core/api/baseApi";
import { Order } from "../../../core/types/pos";

export interface DeliveryTicket {
    delivery_info_id: number;
    order_id: string;
    recipient: string;
    location: string;
    phone: string;
    delivery_status: 'pending' | 'in_transit' | 'delivered' | 'failed';
    priority: 'normal' | 'express';
    driver?: string;
    total_weight_kg?: number;
    distance_km?: number;
    gas_price_at_time?: number;
    preferred_time?: string | null;
    created_at: string;
}

export const deliveryApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getActiveDeliveries: builder.query<DeliveryTicket[], void>({
            query: () => '/deliveries/active',
            providesTags: ['POS', 'Delivery' as any],
        }),
        getAllDeliveries: builder.query<DeliveryTicket[], void>({
            query: () => '/deliveries',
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
    useGetAllDeliveriesQuery,
    useUpdateDeliveryStatusMutation,
} = deliveryApi;
