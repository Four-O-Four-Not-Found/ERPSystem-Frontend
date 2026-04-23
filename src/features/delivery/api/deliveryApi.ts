import { baseApi } from "../../../core/api/baseApi";
import { normalizePaginatedResponse } from "../../../core/api/pagination";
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
                params: { page_number: 1, page_size: 100, status: 'pending' },
            }),
            transformResponse: (response: any) =>
                normalizePaginatedResponse(response).data.map((delivery: any) => ({
                    delivery_info_id: delivery.id || delivery.delivery_info_id,
                    order_id: String(delivery.order_id || delivery.orderId),
                    recipient: `Order #${delivery.order_id || delivery.orderId}`,
                    location: delivery.address || delivery.location,
                    phone: '',
                    delivery_status:
                        String(delivery.status || delivery.delivery_status || '').toLowerCase() === 'pending'
                            ? 'pending'
                            : String(delivery.status || delivery.delivery_status || '').toLowerCase() === 'delivered'
                                ? 'delivered'
                                : String(delivery.status || delivery.delivery_status || '').toLowerCase() === 'failed'
                                    ? 'failed'
                                    : 'in_transit',
                    priority: 'normal',
                    driver: String(delivery.driver_id || delivery.driverId || ''),
                    created_at: delivery.created_at || delivery.createdAt,
                })),
            providesTags: ['POS', 'Delivery' as any],
        }),
        getAllDeliveries: builder.query<DeliveryTicket[], { driver?: string } | void>({
            query: (params) => ({
                url: 'deliveries',
                params: { page_number: 1, page_size: 100, ...(params || {}) }
            }),
            transformResponse: (response: any) =>
                normalizePaginatedResponse(response).data.map((delivery: any) => ({
                    delivery_info_id: delivery.id || delivery.delivery_info_id,
                    order_id: String(delivery.order_id || delivery.orderId),
                    recipient: `Order #${delivery.order_id || delivery.orderId}`,
                    location: delivery.address || delivery.location,
                    phone: '',
                    delivery_status:
                        String(delivery.status || delivery.delivery_status || '').toLowerCase() === 'pending'
                            ? 'pending'
                            : String(delivery.status || delivery.delivery_status || '').toLowerCase() === 'delivered'
                                ? 'delivered'
                                : String(delivery.status || delivery.delivery_status || '').toLowerCase() === 'failed'
                                    ? 'failed'
                                    : 'in_transit',
                    priority: 'normal',
                    driver: String(delivery.driver_id || delivery.driverId || ''),
                    created_at: delivery.created_at || delivery.createdAt,
                })),
            providesTags: ['POS', 'Delivery' as any],
        }),
        updateDeliveryStatus: builder.mutation<void, { order_id: string; status: string }>({
            async queryFn({ order_id, status }, _api, _extraOptions, fetchWithBQ) {
                const deliveriesResult = await fetchWithBQ('deliveries');
                const deliveries = normalizePaginatedResponse(deliveriesResult.data as any).data;
                const delivery = deliveries.find(
                    (item: any) => String(item.order_id || item.orderId) === String(order_id),
                ) as any;

                if (!delivery) {
                    return {
                        error: {
                            status: 404,
                            data: { message: `Delivery for order ${order_id} was not found.` },
                        } as any,
                    };
                }

                const updateResult = await fetchWithBQ({
                    url: `deliveries/${delivery.id || delivery.delivery_info_id}`,
                    method: 'PUT',
                    body: {
                        status:
                            status === 'delivered'
                                ? 'Delivered'
                                : status === 'failed'
                                    ? 'Failed'
                                    : status === 'in_transit'
                                        ? 'InTransit'
                                        : 'Pending',
                        address: delivery.address || delivery.location,
                    },
                });

                if (updateResult.error) {
                    return { error: updateResult.error };
                }

                return { data: undefined };
            },
            async onQueryStarted({ order_id, status }, { dispatch, queryFulfilled }) {
                try {
                    await queryFulfilled;
                } catch {}
            },
            invalidatesTags: ['POS', 'Delivery' as any],
        }),
        assignDriver: builder.mutation<void, { order_id: string; driver_id: string }>({
            async queryFn({ order_id, driver_id }, _api, _extraOptions, fetchWithBQ) {
                const deliveriesResult = await fetchWithBQ('deliveries');
                const deliveries = normalizePaginatedResponse(deliveriesResult.data as any).data;
                const delivery = deliveries.find(
                    (item: any) => String(item.order_id || item.orderId) === String(order_id),
                ) as any;

                if (!delivery) {
                    return {
                        error: {
                            status: 404,
                            data: { message: `Delivery for order ${order_id} was not found.` },
                        } as any,
                    };
                }

                const assignResult = await fetchWithBQ({
                    url: `deliveries/${delivery.id || delivery.delivery_info_id}/assign`,
                    method: 'PUT',
                    body: { driver_id: String(driver_id) },
                });

                if (assignResult.error) {
                    return { error: assignResult.error };
                }

                return { data: undefined };
            },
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
