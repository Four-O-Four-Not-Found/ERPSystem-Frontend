import { baseApi } from "../../../core/api/baseApi";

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
		inventory_id: string;
		product_id: string;
		name: string;
		stock: number;
		min: number;
		warehouse: string;
	}>;
}

export const dashboardApi = baseApi.injectEndpoints({
	endpoints: (builder) => ({
		getDashboardStats: builder.query<DashboardStats, void>({
			query: () => "dashboard/summary",
			transformResponse: (response: any) => ({
				revenue_today:
					(response.walkInRevenueToday || 0) +
					(response.deliveryRevenueToday || 0),
				orders_today: response.totalSales || 0,
				low_stock_items: response.lowStockInventoryCount || 0,
				net_profit_today: response.netProfit || 0,
				total_revenue: response.totalRevenue || 0,
				total_expenses: response.totalExpenses || 0,
				net_profit: response.netProfit || 0,
				cash_balance: response.totalRevenue - response.totalExpenses,
				accounts_payable: response.accountsPayable || 0,
				revenue_change: "+0%",
				orders_change: "+0%",
				stock_change: "0%",
				profit_change: "0%",
				profit_loss_percentage: response.profitLossPercentage || 0,
				pending_restock_requests: response.pendingRestockRequests || 0,
				inbound_purchase_orders: response.numberOfPurchaseOrders || 0,
				number_of_deliveries: response.numberOfDeliveries || 0,
				warehouses_count: response.warehousesCount || 0,
				products_count: response.productsCount || 0,
				walk_in_revenue_today: response.walkInRevenueToday || 0,
				delivery_revenue_today: response.deliveryRevenueToday || 0,
				number_of_online_users: response.numberOfOnlineUsers || 0,
				monthly_purchase_order_spend: response.monthlyPurchaseOrderSpend || 0,
			}),
			providesTags: ["Dashboard"],
		}),
		getRecentActivity: builder.query<RecentActivity, void>({
			query: () => "dashboard/recent-activity",
			transformResponse: (response: any) => ({
				recent_transactions: (response.recentTransactions || []).map((t: any) => ({
					id: t.id,
					customer: t.customer,
					amount: t.amount,
					status: t.status,
					time: t.time,
				})),
				low_stock_items: (response.lowStockItems || []).map((i: any) => ({
					inventory_id: i.inventoryId,
					product_id: i.productId,
					name: i.name,
					stock: i.stock,
					min: i.min,
					warehouse: i.warehouse,
				})),
			}),
			providesTags: ["Dashboard", "Inventory", "POS"],
		}),
		getTotalExpenses: builder.query<
			number,
			{ startDate?: string; endDate?: string } | void
		>({
			query: (params) => ({
				url: "dashboard/total-expenses",
				params: params || undefined,
			}),
			providesTags: ["Dashboard", "Finance"],
		}),
	}),
});

export const {
	useGetDashboardStatsQuery,
	useGetRecentActivityQuery,
	useGetTotalExpensesQuery,
} = dashboardApi;
