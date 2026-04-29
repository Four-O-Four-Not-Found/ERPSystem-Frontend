import { PaginationParams } from "@/core/api/types";
import { baseApi } from "../../../core/api/baseApi";
import { normalizePaginatedResponse } from "../../../core/api/pagination";
import { Order } from "../../../core/types/pos";

export interface DeliveryProof {
	id: string;
	delivery_id: string;
	photo_urls: string;
	notes?: string;
	status: string;
	created_at: string;
}

export interface DeliveryTicket {
	id: number;
	delivery_info_id: number;
	order_id: string;
	recipient: string;
	location: string;
	barangay?: string;
	purok?: string;
	phone: string;
	warehouse_id?: string;
	warehouse_name?: string;
	delivery_status:
		| "pending"
		| "in_transit"
		| "delivered"
		| "failed"
		| "rescheduled"
		| "cancelled";
	priority: "normal" | "express";
	driver?: string;
	total_weight_kg?: number;
	distance_km?: number;
	gas_price_at_time?: number;
	preferred_time?: string | null;
	additional_notes?: string;
	created_at: string;
	latitude?: number;
	longitude?: number;
	subtotal?: number;
	total_amount?: number;
	scheduled_date?: string;
	order_items?: any[];
	delivery_fee?: number;
	order?: Order;
	proofs?: DeliveryProof[];
}

export const deliveryApi = baseApi.injectEndpoints({
	endpoints: (builder) => ({
		getActiveDeliveries: builder.query<
			DeliveryTicket[],
			Partial<PaginationParams> | void
		>({
			query: (params) => ({
				url: "deliveries",
				params: {
					page_number: params?.pageNumber ?? 1,
					page_size: params?.pageSize ?? 100,
					status: "pending",
					searchTerm: params?.searchTerm,
				},
			}),
			transformResponse: (response: any) =>
				normalizePaginatedResponse(response).data.map((delivery: any) => ({
					id: delivery.id || delivery.delivery_info_id,
					delivery_info_id: delivery.id || delivery.delivery_info_id,
					order_id: String(delivery.order_id || delivery.orderId),
					recipient:
						delivery.recipient_name ||
						delivery.recipientName ||
						`Order #${delivery.order_id || delivery.orderId}`,
					location: delivery.address || delivery.location,
					barangay: delivery.barangay || delivery.Barangay,
					purok: delivery.purok || delivery.Purok,
					phone: delivery.recipient_phone || delivery.recipientPhone || "",
					delivery_status: (() => {
						const s = String(
							delivery.status || delivery.delivery_status || "",
						).toLowerCase();
						if (s === "0" || s === "pending") return "pending";
						if (s === "2" || s === "delivered") return "delivered";
						if (s === "1" || s === "intransit" || s === "in_transit")
							return "in_transit";
						if (s === "3" || s === "rescheduled") return "rescheduled";
						if (s === "4" || s === "cancelled") return "cancelled";
						return "in_transit"; // Default
					})(),

					priority: "normal",
					driver: String(
						delivery.driver_id ||
							delivery.driverId ||
							delivery.driver ||
							delivery.delivery_informations?.driver ||
							"",
					),
					warehouse_id: String(
						delivery.warehouse_id ||
							delivery.fulfillment_warehouse_id ||
							delivery.order?.fulfillment_warehouse_id ||
							delivery.order?.warehouse_id ||
							delivery.order?.warehouseId ||
							"",
					),
					warehouse_name:
						delivery.warehouse_name ||
						delivery.order?.warehouse_name ||
						delivery.order?.warehouse?.warehouse_name ||
						"",
					created_at: delivery.created_at || delivery.createdAt,
					latitude: delivery.latitude,
					longitude: delivery.longitude,
					subtotal: delivery.subtotal || delivery.subTotal || 0,
					total_amount: delivery.total_amount || delivery.totalAmount || 0,
					scheduled_date: delivery.scheduled_date || delivery.scheduledDate,
					order_items: delivery.order_items,
					delivery_fee: delivery.delivery_fee || delivery.deliveryFee || 0,
					proofs: (delivery.proofs || []).map((p: any) => ({
						id: p.id,
						delivery_id: p.deliveryId || p.delivery_id,
						photo_urls:
							p.photoUrls || p.photo_urls || p.PhotoUrls || p.PhotoUrl || "",
						notes: p.notes,
						status: p.status,
						created_at: p.createdAt || p.created_at,
					})),
				})),
			providesTags: ["POS", "Delivery" as any],
		}),
		getAllDeliveries: builder.query<
			DeliveryTicket[],
			(Partial<PaginationParams> & { driver?: string }) | void
		>({
			query: (params) => ({
				url: "deliveries",
				params: {
					page_number: params?.pageNumber ?? 1,
					page_size: params?.pageSize ?? 100,
					driver: params?.driver,
					searchTerm: params?.searchTerm,
				},
			}),
			transformResponse: (response: any) =>
				normalizePaginatedResponse(response).data.map((delivery: any) => ({
					id: delivery.id || delivery.delivery_info_id,
					delivery_info_id: delivery.id || delivery.delivery_info_id,
					order_id: String(delivery.order_id || delivery.orderId),
					recipient:
						delivery.recipient_name ||
						delivery.recipientName ||
						`Order #${delivery.order_id || delivery.orderId}`,
					location: delivery.address || delivery.location,
					barangay: delivery.barangay || delivery.Barangay,
					purok: delivery.purok || delivery.Purok,
					phone: delivery.recipient_phone || delivery.recipientPhone || "",
					delivery_status: (() => {
						const s = String(
							delivery.status || delivery.delivery_status || "",
						).toLowerCase();
						if (s === "0" || s === "pending") return "pending";
						if (s === "2" || s === "delivered") return "delivered";
						if (s === "1" || s === "intransit" || s === "in_transit")
							return "in_transit";
						if (s === "3" || s === "rescheduled") return "rescheduled";
						if (s === "4" || s === "cancelled") return "cancelled";
						return "in_transit"; // Default
					})(),

					priority: "normal",
					driver: String(
						delivery.driver_id ||
							delivery.driverId ||
							(typeof delivery.driver === "object"
								? delivery.driver?.id || delivery.driver?.Id
								: delivery.driver) ||
							delivery.delivery_informations?.driver ||
							"",
					),
					warehouse_id: String(
						delivery.warehouse_id ||
							delivery.fulfillment_warehouse_id ||
							delivery.order?.fulfillment_warehouse_id ||
							delivery.order?.warehouse_id ||
							delivery.order?.warehouseId ||
							"",
					),
					warehouse_name:
						delivery.warehouse_name ||
						delivery.order?.warehouse_name ||
						delivery.order?.warehouse?.warehouse_name ||
						"",
					created_at: delivery.created_at || delivery.createdAt,
					latitude: delivery.latitude,
					longitude: delivery.longitude,
					subtotal: delivery.subtotal,
					total_amount: delivery.total_amount,
					scheduled_date: delivery.scheduled_date || delivery.scheduledDate,
					order_items: delivery.order_items,
					delivery_fee: delivery.delivery_fee || delivery.deliveryFee || 0,
					proofs: (delivery.proofs || delivery.Proofs || []).map((p: any) => ({
						id: p.id,
						delivery_id: p.deliveryId || p.delivery_id,
						photo_urls:
							p.photoUrls || p.photo_urls || p.PhotoUrls || p.PhotoUrl || "",
						notes: p.notes,
						status: p.status,
						created_at: p.createdAt || p.created_at,
					})),
				})),
			providesTags: ["POS", "Delivery" as any],
		}),
		updateDeliveryStatus: builder.mutation<
			void,
			{ order_id: string; status: string }
		>({
			async queryFn({ order_id, status }, _api, _extraOptions, fetchWithBQ) {
				const deliveriesResult = await fetchWithBQ("deliveries");
				const deliveries = normalizePaginatedResponse(
					deliveriesResult.data as any,
				).data;
				const delivery = deliveries.find(
					(item: any) =>
						String(item.order_id || item.orderId) === String(order_id),
				) as any;

				if (!delivery) {
					return {
						error: {
							status: 404,
							data: {
								message: `Delivery for order ${order_id} was not found.`,
							},
						} as any,
					};
				}

				const updateResult = await fetchWithBQ({
					url: `deliveries/${delivery.id || delivery.delivery_info_id}`,
					method: "PUT",
					body: {
						status:
							status === "delivered"
								? "Delivered"
								: status === "failed"
									? "Failed"
									: status === "in_transit"
										? "InTransit"
										: "Pending",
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
			invalidatesTags: ["POS", "Delivery" as any],
		}),
		assignDriver: builder.mutation<
			void,
			{ order_id: string; driver_id: string }
		>({
			async queryFn({ order_id, driver_id }, _api, _extraOptions, fetchWithBQ) {
				const deliveriesResult = await fetchWithBQ("deliveries");
				const deliveries = normalizePaginatedResponse(
					deliveriesResult.data as any,
				).data;
				const delivery = deliveries.find(
					(item: any) =>
						String(item.order_id || item.orderId) === String(order_id),
				) as any;

				if (!delivery) {
					return {
						error: {
							status: 404,
							data: {
								message: `Delivery for order ${order_id} was not found.`,
							},
						} as any,
					};
				}

				const assignResult = await fetchWithBQ({
					url: `deliveries/${delivery.id || delivery.delivery_info_id}/assign`,
					method: "PUT",
					body: { driver_id: String(driver_id) },
				});

				if (assignResult.error) {
					return { error: assignResult.error };
				}

				return { data: undefined };
			},
			invalidatesTags: ["POS", "Delivery" as any],
		}),
		submitDeliveryProof: builder.mutation<
			void,
			{
				delivery_id: string;
				photo?: File;
				notes?: string;
				status: "delivered" | "rescheduled" | "cancelled" | "in_transit";
			}
		>({
			query: ({ delivery_id, photo, notes, status }) => {
				const formData = new FormData();
				if (photo) formData.append("photo", photo, photo.name);
				formData.append(
					"status",
					status === "delivered"
						? "Delivered"
						: status === "rescheduled"
							? "Rescheduled"
							: status === "cancelled"
								? "Cancelled"
								: "InTransit",
				);
				if (notes) formData.append("notes", notes);

				return {
					url: `deliveries/${delivery_id}/proof`,
					method: "POST",
					body: formData,
				};
			},
			invalidatesTags: ["POS", "Delivery" as any],
		}),
		batchTransit: builder.mutation<{ count: number }, void>({
			query: () => ({
				url: "deliveries/batch-transit",
				method: "POST",
			}),
			invalidatesTags: ["POS", "Delivery" as any],
		}),
	}),
});

export const {
	useGetActiveDeliveriesQuery,
	useGetAllDeliveriesQuery,
	useUpdateDeliveryStatusMutation,
	useAssignDriverMutation,
	useSubmitDeliveryProofMutation,
	useBatchTransitMutation,
} = deliveryApi;
