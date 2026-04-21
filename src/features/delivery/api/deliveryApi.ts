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
    additional_notes?: string;
    created_at: string;
    order?: Order;
}

export const deliveryApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getActiveDeliveries: builder.query<DeliveryTicket[], void>({
            query: () => ({
                url: 'deliveries',
                params: { status: 'pending' },
            }),
            transformResponse: (response: any) =>
                (Array.isArray(response) ? response : []).map((delivery: any) => ({
                    delivery_info_id: delivery.id,
                    order_id: String(delivery.orderId),
                    recipient: `Order #${delivery.orderId}`,
                    location: delivery.address,
                    phone: '',
                    delivery_status:
                        String(delivery.status || '').toLowerCase() === 'pending'
                            ? 'pending'
                            : String(delivery.status || '').toLowerCase() === 'delivered'
                                ? 'delivered'
                                : String(delivery.status || '').toLowerCase() === 'failed'
                                    ? 'failed'
                                    : 'in_transit',
                    priority: 'normal',
                    driver: String(delivery.driverId),
                    created_at: delivery.createdAt,
                })),
            providesTags: ['POS', 'Delivery' as any],
        }),
        getAllDeliveries: builder.query<DeliveryTicket[], { driver?: string } | void>({
            query: (params) => ({
                url: 'deliveries',
                params: params || undefined
            }),
            transformResponse: (response: any) =>
                (Array.isArray(response) ? response : []).map((delivery: any) => ({
                    delivery_info_id: delivery.id,
                    order_id: String(delivery.orderId),
                    recipient: `Order #${delivery.orderId}`,
                    location: delivery.address,
                    phone: '',
                    delivery_status:
                        String(delivery.status || '').toLowerCase() === 'pending'
                            ? 'pending'
                            : String(delivery.status || '').toLowerCase() === 'delivered'
                                ? 'delivered'
                                : String(delivery.status || '').toLowerCase() === 'failed'
                                    ? 'failed'
                                    : 'in_transit',
                    priority: 'normal',
                    driver: String(delivery.driverId),
                    created_at: delivery.createdAt,
                })),
            providesTags: ['POS', 'Delivery' as any],
        }),
        updateDeliveryStatus: builder.mutation<void, { order_id: string; status: string }>({
            query: ({ order_id, status }) => ({
                url: `deliveries/${order_id}`,
                method: 'PUT',
                body: { status },
            }),
            async onQueryStarted({ order_id, status }, { dispatch, queryFulfilled }) {
                try {
                    await queryFulfilled;
                } catch {}
            },
            invalidatesTags: ['POS', 'Delivery' as any],
        }),
        assignDriver: builder.mutation<void, { order_id: string; driver_id: string }>({
            query: ({ order_id, driver_id }) => ({
                url: `deliveries/${order_id}/assign`,
                method: 'PATCH',
                body: { driver_id },
            }),
            invalidatesTags: ['POS', 'Delivery' as any],
        }),
    }),
});

export const {
    useGetActiveDeliveriesQuery,
    useGetAllDeliveriesQuery,
    useUpdateDeliveryStatusMutation,
    useAssignDriverMutation,
} = deliveryApi;
