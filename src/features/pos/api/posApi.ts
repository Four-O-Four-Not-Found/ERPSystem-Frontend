import { baseApi } from "../../../core/api/baseApi";
import { normalizePaginatedResponse } from "../../../core/api/pagination";
import { PaginatedResponse, PaginationParams } from "../../../core/api/types";
import { Order, DeliveryInformation } from "../../../core/types/pos";

const normalizePaymentMethod = (method: Order["payment_method"] | undefined) => {
	if (typeof method === "number") return method;
	switch (String(method || "cash").toLowerCase()) {
		case "card":
			return 1;
		case "online":
			return 2;
		default:
			return 0;
	}
};

export const posApi = baseApi.injectEndpoints({
	endpoints: (builder) => ({
		getTransactionHistory: builder.query<PaginatedResponse<Order>, any>({
			query: (params: any) => ({
				url: "orders",
				params: {
					searchQuery: params.searchQuery,
					orderType: params.orderType,
					cashier_id: params.cashierId,
					startDate: params.startDate,
					endDate: params.endDate,
					sortBy: params.sortBy,
					sortOrder: params.sortOrder,
					page_number: params.pageNumber,
					page_size: params.pageSize,
				},
			}),
			transformResponse: (response: any) =>
				normalizePaginatedResponse<Order>(
					normalizePaginatedResponse(response).data.map((order: any) => ({
						order_id: String(order.id),
						order_type:
							String(order.order_type || "").toLowerCase() === "delivery"
								? "delivery"
								: "instore",
						fulfillment_warehouse_id: String(
							order.fulfillment_warehouse_id ?? "",
						),
						cashier_id: String(order.cashier_id),
						subtotal: Number(order.subtotal ?? 0),
						tax_amount: Number(order.tax ?? 0),
						delivery_fee: Number(order.delivery_fee ?? 0),
						total_amount: Number(order.total_amount ?? 0),
						amount_given: Number(order.amount_given ?? 0),
						change_amount: Number(order.change_amount ?? 0),
						payment_method: order.payment_method ?? "cash",
						status:
							Number(order.status) === 1
								? "voided"
								: Number(order.status) === 2
									? "refunded"
									: Number(order.status) === 3
										? "exchange"
										: "completed",
						is_void: !!order.is_archived,
						date_time: order.created_at,
						created_at: order.created_at,
						updated_at: order.created_at,
						is_deleted: !!order.is_archived,
						order_items: (order.order_items || []).map(
							(item: any, index: number) => ({
								item_id: String(item.id || index),
								inventory_id: String(item.inventory_id),
								product_id: item.product_id
									? String(item.product_id)
									: undefined,
								product_name: item.product_name,
								quantity: Number(item.quantity ?? 0),
								unit_price: Number(item.unit_price ?? 0),
								line_total: Number(item.total_price ?? 0),
							}),
						),
					})),
				),
			providesTags: ["POS"],
		}),
		createTransaction: builder.mutation<Order, Partial<Order>>({
			query: (order: Partial<Order>) => {
				const body = {
					order_type: order.order_type === "delivery" ? "delivery" : "in_store",
					cashier_id: order.cashier_id,
					subtotal: order.subtotal ?? 0,
					tax: order.tax_amount ?? 0,
					total_amount: order.total_amount ?? 0,
					amount_given: order.amount_given ?? order.total_amount ?? 0,
					change_amount: order.change_amount ?? 0,
					payment_method: normalizePaymentMethod(order.payment_method),
					items: (order.order_items || []).map((item) => {
						const inventoryId = String(item.inventory_id || "").trim();
						const normalizedInventoryId = inventoryId.toLowerCase();

						if (
							!inventoryId ||
							normalizedInventoryId === "virtual" ||
							normalizedInventoryId === "00000000-0000-0000-0000-000000000000"
						) {
							throw new Error(
								`Invalid inventory id for product ${item.product_id ?? "unknown"} in warehouse ${item.warehouse_id ?? "unknown"}.`,
							);
						}

						const unitPrice = Number(item.unit_price ?? 0);
						const quantity = Number(item.quantity ?? 0);

						return {
							inventory_id: inventoryId,
							quantity,
							unit_price: unitPrice,
							total_price: item.line_total ?? unitPrice * quantity,
						};
					}),
				};

				console.log(
					"FINAL ORDER BODY BEING SENT:",
					JSON.stringify(body, null, 2),
				);

				return {
					url: "orders",
					method: "POST",
					body,
				};
			},
			transformResponse: (response: any) => ({
				...response,
				order_id: String(response.id ?? response.order_id),
				id: String(response.id ?? response.order_id), // Add both for safety
			}),
			invalidatesTags: ["POS", "Inventory"],
		}),
		getOrderById: builder.query<Order, string>({
			query: (id: string) => `orders/${id}`,
			transformResponse: (order: any) =>
				({
					order_id: String(order.id),
					order_type:
						String(order.order_type || "").toLowerCase() === "delivery"
							? "delivery"
							: "instore",
					payment_status:
						String(order.payment_status || "").toLowerCase() === "pending"
							? "pending"
							: String(order.payment_status || "").toLowerCase() === "refunded"
								? "refunded"
								: "paid",
					fulfillment_warehouse_id: String(
						order.fulfillment_warehouse_id ?? "",
					),
					cashier_id: String(order.cashier_id ?? ""),
					cashier_name: order.cashier_name ?? "Unknown",
					subtotal: Number(order.subtotal ?? 0),
					tax_amount: Number(order.tax ?? 0),
					delivery_fee: Number(order.delivery_fee ?? 0),
					total_amount: Number(order.total_amount ?? 0),
					amount_given: Number(order.amount_given ?? 0),
					change_amount: Number(order.change_amount ?? 0),
					payment_method: order.payment_method ?? "cash",
					is_void: !!order.is_archived,
					date_time: order.created_at,
					created_at: order.created_at,
					updated_at: order.created_at,
					is_deleted: !!order.is_archived,
					order_items: (order.order_items || []).map(
						(item: any, index: number) => ({
							item_id: String(item.id || index),
							inventory_id: String(item.inventory_id),
							product_id: item.product_id ? String(item.product_id) : undefined,
							product_name: item.product_name,
							quantity: Number(item.quantity ?? 0),
							unit_price: Number(item.unit_price ?? 0),
							line_total: Number(item.total_price ?? 0),
						}),
					),
				}) as any,
			providesTags: (result, error, id) => [{ type: "POS", id }],
		}),
		voidTransaction: builder.mutation<
			void,
			{ id: string; isExchange?: boolean }
		>({
			query: ({ id, isExchange }) => ({
				url: `orders/${id}/void`,
				method: "PUT",
				params: { isExchange: !!isExchange },
			}),
			invalidatesTags: ["POS", "Inventory", "Finance"],
		}),
		getDeliveryHotspots: builder.query<{ lat: number; lng: number }[], void>({
			queryFn: async () => ({ data: [] }),
			providesTags: ["POS"],
		}),
		createDelivery: builder.mutation<any, Partial<DeliveryInformation>>({
			query: (delivery: Partial<DeliveryInformation>) => ({
				url: "deliveries",
				method: "POST",
				body: {
					driver_id: delivery.driver_id,
					order_id: delivery.order_id,
					address: delivery.address,
					barangay: delivery.barangay,
					purok: delivery.purok,
					scheduled_date: delivery.scheduled_date,
				},
			}),
			invalidatesTags: ["POS"],
		}),
	}),
});

export const {
	useGetTransactionHistoryQuery,
	useCreateTransactionMutation,
	useGetOrderByIdQuery,
	useVoidTransactionMutation,
	useGetDeliveryHotspotsQuery,
	useCreateDeliveryMutation,
} = posApi;
