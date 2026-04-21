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
  accounts_receivable: number;
  accounts_payable: number;
  revenue_change: string;
  orders_change: string;
  stock_change: string;
  profit_change: string;
  pending_restock_requests: number;
  inbound_purchase_orders: number;
  warehouses_count: number;
  products_count: number;
  walk_in_revenue_today: number;
  delivery_revenue_today: number;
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
    sku: string;
    name: string;
    stock: number;
    min: number;
    warehouse: string;
  }>;
}

export const dashboardApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDashboardStats: builder.query<DashboardStats, void>({
      query: () => 'dashboard/summary',
      transformResponse: (response: any) => ({
        revenue_today: Number(response.totalRevenue ?? 0),
        orders_today: Number(response.totalSales ?? 0),
        low_stock_items: Number(response.lowStockInventoryCount ?? 0),
        net_profit_today: Number(response.totalProfitLoss ?? 0),
        total_revenue: Number(response.totalRevenue ?? 0),
        total_expenses: Number(response.totalExpenses ?? 0),
        net_profit: Number(response.totalProfitLoss ?? 0),
        cash_balance: Number(response.totalRevenue ?? 0) - Number(response.totalExpenses ?? 0),
        accounts_receivable: 0,
        accounts_payable: 0,
        revenue_change: '0%',
        orders_change: '0%',
        stock_change: '0%',
        profit_change: '0%',
        pending_restock_requests: 0,
        inbound_purchase_orders: Number(response.numberOfPurchaseOrders ?? 0),
        warehouses_count: 0,
        products_count: 0,
        walk_in_revenue_today: 0,
        delivery_revenue_today: 0,
      }),
      providesTags: ['Dashboard'],
    }),
    getRecentActivity: builder.query<RecentActivity, void>({
      queryFn: async () => ({
        data: {
          recent_transactions: [],
          low_stock_items: [],
        },
      }),
      providesTags: ['Dashboard', 'Inventory', 'POS'],
    }),
  }),
});

export const { 
  useGetDashboardStatsQuery, 
  useGetRecentActivityQuery,
} = dashboardApi;
