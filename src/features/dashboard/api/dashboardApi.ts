import { baseApi } from "../../../core/api/baseApi";

export interface DashboardStats {
	revenue_today: number;
	orders_today: number;
	low_stock_items: number;
	out_of_stock_items: number;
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
	inventory_items_count: number;
	walk_in_revenue_today: number;
	delivery_revenue_today: number;
	average_order_value: number;
	inventory_valuation: number;
	active_purchase_orders: number;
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
					(response.walk_in_revenue_today || 0) +
					(response.delivery_revenue_today || 0),
				orders_today: response.total_sales || 0,
				low_stock_items: response.low_stock_inventory_count || 0,
				out_of_stock_items: response.out_of_stock_inventory_count || 0,
				net_profit_today: response.net_profit || 0,
				total_revenue: response.total_revenue || 0,
				total_expenses: response.total_expenses || 0,
				net_profit: response.net_profit || 0,
				cash_balance: response.cash_balance || 0,
				accounts_payable: response.accounts_payable || 0,
				revenue_change: response.revenueChange || "+0%",
				orders_change: response.ordersChange || "+0%",
				stock_change: "0%",
				profit_change: "0%",
				profit_loss_percentage: response.profit_loss_percentage || 0,
				pending_restock_requests: response.pending_restock_requests || 0,
				inbound_purchase_orders: response.number_of_purchase_orders || 0,
				number_of_deliveries: response.number_of_deliveries || 0,
				warehouses_count: response.warehouses_count || 0,
				products_count: response.products_count || 0,
				inventory_items_count: response.inventoryItemsCount || 0,
				walk_in_revenue_today: response.walk_in_revenue_today || 0,
				delivery_revenue_today: response.delivery_revenue_today || 0,
				average_order_value: response.average_order_value || 0,
				inventory_valuation: response.inventory_valuation || 0,
				active_purchase_orders: response.active_purchase_orders || 0,
				number_of_online_users: response.number_of_online_users || 0,
				monthly_purchase_order_spend: response.monthly_purchase_order_spend || 0,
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
