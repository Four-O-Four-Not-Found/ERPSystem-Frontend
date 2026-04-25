import { baseApi } from "../../../core/api/baseApi";
import { normalizePaginatedResponse } from "../../../core/api/pagination";
import { Order } from "../../../core/types/pos";
import {
	InventoryRecord,
	Product,
	RestockRequest,
	Warehouse,
} from "../../../core/types/inventory";

export interface DashboardStats {
	revenue_today: number;
	orders_today: number;
	low_stock_items: number;
	net_profit_today: number;
	total_revenue: number;
	total_expenses: number;
	net_profit: number;
	cash_balance: number;
	accounts_payable: number;
	revenue_change: string;
	orders_change: string;
	stock_change: string;
	profit_change: string;
	profit_loss_percentage: number;
	pending_restock_requests: number;
	inbound_purchase_orders: number;
	number_of_deliveries: number;
	warehouses_count: number;
	products_count: number;
	walk_in_revenue_today: number;
	delivery_revenue_today: number;
	number_of_online_users: number;
	monthly_purchase_order_spend: number;
}

export interface ChartData {
	month: string;
	revenue: number;
	orders: number;
}

export interface RecentActivity {
	recent_transactions: Array<{
		id: string;
		customer: string;
		amount: number;
		status: string;
		time: string;
	}>;
	low_stock_items: Array<{
		product_id: number;
		name: string;
		stock: number;
		min: number;
		warehouse: string;
	}>;
}

export const dashboardApi = baseApi.injectEndpoints({
	endpoints: (builder) => ({
		getDashboardStats: builder.query<
			DashboardStats,
			{ staff_id: string; role: string } | void
		>({
			async queryFn(user, _api, _extraOptions, fetchWithBQ) {
				const results = await Promise.allSettled([
					fetchWithBQ("dashboard/summary"),
					fetchWithBQ("restockrequests"),
					fetchWithBQ("warehouses"),
					fetchWithBQ("products"),
					fetchWithBQ("orders"),
					fetchWithBQ("purchaseorders"),
					fetchWithBQ("deliveries"),
				]);

				const [
					summaryResult,
					restockResult,
					warehouseResult,
					productResult,
					orderResult,
					purchaseOrderResult,
					deliveryResult,
				] = results.map((r) =>
					r.status === "fulfilled" ? r.value : { data: null },
				);

				const summary = (summaryResult.data as any) || {};
				const isManager =
					user?.role === "inventory_manager" ||
					user?.role === "warehouse_staff";

				const rawRestock =
					normalizePaginatedResponse<RestockRequest>(restockResult.data as any)
						.data || [];
				const rawWarehouses =
					normalizePaginatedResponse<Warehouse>(warehouseResult.data as any)
						.data || [];
				const rawProducts =
					normalizePaginatedResponse<Product>(productResult.data as any).data ||
					[];
				const rawOrders =
					normalizePaginatedResponse<Order>(orderResult.data as any).data || [];
				const rawPurchaseOrders =
					normalizePaginatedResponse<any>(purchaseOrderResult.data as any)
						.data || [];
				const rawDeliveries =
					normalizePaginatedResponse<any>(deliveryResult.data as any).data ||
					[];

				const managedWarehouses = isManager
					? rawWarehouses.filter(
							(w) => String(w.manager_id) === String(user?.staff_id),
						)
					: rawWarehouses;
				const managedWarehouseIds = managedWarehouses.map((w) =>
					String(w.warehouse_id),
				);

				const restockRequests = isManager
					? rawRestock.filter((r) =>
							managedWarehouseIds.includes(String(r.warehouse_id)),
						)
					: rawRestock;
				const warehouses = managedWarehouses;
				const products = isManager
					? rawProducts.filter(
							(p) =>
								!p.inventory ||
								managedWarehouseIds.includes(String(p.inventory.warehouse_id)),
						)
					: rawProducts;
				const orders = rawOrders;

				// Accounts Payable: Sum of (RequestedQuantity * CostPrice) for POs not yet received
				const accountsPayable = rawPurchaseOrders
					.filter((po) => {
						const status = String(po.status || "").toLowerCase();
						return status !== "received" && status !== "cancelled";
					})
					.reduce((sum, po) => {
						const restock = rawRestock.find(
							(r) =>
								String(r.request_id || r.id) ===
								String(po.restock_request_id || po.restockRequestId),
						);
						if (!restock) return sum;
						const product = rawProducts.find(
							(p) => String(p.product_id) === String(restock.product_id),
						);
						const costPrice = Number(product?.cost_price || 0);
						return sum + Number(restock.quantity || 0) * costPrice;
					}, 0);

				const now = new Date();
				const isToday = (value?: string) => {
					if (!value) return false;
					const date = new Date(value);
					return (
						date.getFullYear() === now.getFullYear() &&
						date.getMonth() === now.getMonth() &&
						date.getDate() === now.getDate()
					);
				};

				const todayOrders = orders.filter((order: Order) =>
					isToday(order.created_at),
				);
				const todayOrderCount = todayOrders.length;
				const walkInRevenueToday = todayOrders
					.filter(
						(order: Order) =>
							String(order.order_type || "").toLowerCase() !== "delivery",
					)
					.reduce(
						(sum: number, order: Order) =>
							sum + Number(order.total_amount ?? 0),
						0,
					);
				const deliveryRevenueToday = todayOrders
					.filter(
						(order: Order) =>
							String(order.order_type || "").toLowerCase() === "delivery",
					)
					.reduce(
						(sum: number, order: Order) =>
							sum + Number(order.total_amount ?? 0),
						0,
					);

				return {
					data: {
						revenue_today:
							Number(
								summary.walk_in_revenue_today ??
									summary.WalkInRevenueToday ??
									0,
							) +
							Number(
								summary.delivery_revenue_today ??
									summary.DeliveryRevenueToday ??
									0,
							) ||
							walkInRevenueToday + deliveryRevenueToday,
						orders_today:
							Number(summary.total_sales ?? summary.TotalSales ?? 0) ||
							todayOrderCount,
						low_stock_items: Number(
							summary.low_stock_inventory_count ??
								summary.LowStockInventoryCount ??
								0,
						),
						net_profit_today:
							Number(
								summary.walk_in_revenue_today ??
									summary.WalkInRevenueToday ??
									0,
							) +
							Number(
								summary.delivery_revenue_today ??
									summary.DeliveryRevenueToday ??
									0,
							) ||
							walkInRevenueToday + deliveryRevenueToday,
						total_revenue: Number(
							summary.total_revenue ?? summary.TotalRevenue ?? 0,
						),
						total_expenses: Number(
							summary.total_expenses ?? summary.TotalExpenses ?? 0,
						),
						net_profit: Number(
							summary.net_profit ??
								summary.NetProfit ??
								summary.total_profit_loss ??
								summary.TotalProfitLoss ??
								0,
						),
						cash_balance:
							Number(summary.total_revenue ?? summary.TotalRevenue ?? 0) -
							Number(summary.total_expenses ?? summary.TotalExpenses ?? 0),
						accounts_payable: Number(
							summary.accounts_payable ??
								summary.AccountsPayable ??
								accountsPayable,
						),
						profit_loss_percentage: Number(
							summary.profit_loss_percentage ??
								summary.ProfitLossPercentage ??
								0,
						),
						revenue_change: "0%",
						orders_change: "0%",
						stock_change: "0%",
						profit_change: "0%",
						pending_restock_requests: Number(
							summary.pending_restock_requests ??
								summary.PendingRestockRequests ??
								restockRequests.filter(
									(request: RestockRequest) =>
										String(request.status || "").toLowerCase() === "pending",
								).length,
						),
						inbound_purchase_orders: Number(
							summary.number_of_purchase_orders ??
								summary.NumberOfPurchaseOrders ??
								rawPurchaseOrders.filter(
									(po: any) =>
										String(po.status || "").toLowerCase() !== "received",
								).length,
						),
						number_of_deliveries: Number(
							summary.number_of_deliveries ??
								summary.NumberOfDeliveries ??
								rawDeliveries.filter(
									(delivery: any) =>
										!delivery.is_archived && !delivery.isArchived,
								).length,
						),
						warehouses_count: Number(
							summary.warehouses_count ??
								summary.WarehousesCount ??
								warehouses.filter((warehouse: any) => !warehouse.isArchived)
									.length,
						),
						products_count: Number(
							summary.products_count ??
								summary.ProductsCount ??
								products.filter((product: any) => !product.isArchived).length,
						),
						walk_in_revenue_today: Number(
							summary.walk_in_revenue_today ??
								summary.WalkInRevenueToday ??
								walkInRevenueToday,
						),
						delivery_revenue_today: Number(
							summary.delivery_revenue_today ??
								summary.DeliveryRevenueToday ??
								deliveryRevenueToday,
						),
						number_of_online_users: Number(
							summary.number_of_online_users ??
								summary.NumberOfOnlineUsers ??
								0,
						),
						monthly_purchase_order_spend: Number(
							summary.monthly_purchase_order_spend ??
								summary.MonthlyPurchaseOrderSpend ??
								0,
						),
					},
				};
			},
			providesTags: ["Dashboard"],
		}),
		getRecentActivity: builder.query<
			RecentActivity,
			{ staff_id: string; role: string } | void
		>({
			async queryFn(user, _api, _extraOptions, fetchWithBQ) {
				const [ordersResult, inventoriesResult] = await Promise.all([
					fetchWithBQ("orders"),
					fetchWithBQ("inventories"),
				]);

				const orders = normalizePaginatedResponse<Order>(
					ordersResult.data as any,
				).data;
				const allInventories = normalizePaginatedResponse<InventoryRecord>(
					inventoriesResult.data as any,
				).data;

				const isManager =
					user?.role === "inventory_manager" ||
					user?.role === "warehouse_staff";

				let managedWarehouseIds: string[] = [];
				if (isManager) {
					const warehouseResult = await fetchWithBQ("warehouses");
					const rawWarehouses = normalizePaginatedResponse<Warehouse>(
						warehouseResult.data as any,
					).data;
					managedWarehouseIds = rawWarehouses
						.filter((w) => String(w.manager_id) === String(user?.staff_id))
						.map((w) => String(w.warehouse_id));
				}

				const inventories = isManager
					? allInventories.filter((i) =>
							managedWarehouseIds.includes(String(i.warehouse_id)),
						)
					: allInventories;

				return {
					data: {
						recent_transactions: [...orders]
							.sort(
								(a: Order, b: Order) =>
									new Date(b.created_at ?? 0).getTime() -
									new Date(a.created_at ?? 0).getTime(),
							)
							.slice(0, 5)
							.map((order: Order) => ({
								id: String(order.order_id),
								customer: order.cashier_name ?? `${order.order_id}`,
								amount: Number(order.total_amount ?? 0),
								status: order.is_void ? "voided" : "completed",
								time: order.created_at || "",
							})),
						low_stock_items: inventories
							.filter((item: any) => Number(item.quantity ?? 0) <= 5)
							.slice(0, 5)
							.map((item: any) => ({
								inventory_id: item.inventory_id || item.inventoryId,
								product_id: item.product_id || item.productId,
								name:
									item.product_name || item.productName || "Unknown Product",
								stock: Number(item.quantity ?? 0),
								min: 5,
								warehouse:
									item.warehouse_name ||
									item.warehouseName ||
									"Unknown Warehouse",
							})),
					},
				};
			},
			providesTags: ["Dashboard", "Inventory", "POS"],
		}),
	}),
});

export const { useGetDashboardStatsQuery, useGetRecentActivityQuery } =
	dashboardApi;
