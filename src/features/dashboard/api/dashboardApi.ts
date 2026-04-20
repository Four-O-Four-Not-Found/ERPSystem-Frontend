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
      query: () => '/dashboard/stats',
      providesTags: ['Dashboard'],
    }),
    getSalesChart: builder.query<ChartData[], void>({
      query: () => '/dashboard/sales-chart',
      providesTags: ['Dashboard'],
    }),
    getRecentActivity: builder.query<RecentActivity, void>({
      query: () => '/dashboard/activity',
      providesTags: ['Dashboard', 'Inventory', 'POS'],
    }),
    getFinancialReport: builder.query<any[], void>({
      query: () => '/dashboard/financial-report',
      providesTags: ['Dashboard', 'Finance'],
    }),
    getSupplierPerformance: builder.query<any[], void>({
      query: () => '/suppliers/performance',
      providesTags: ['Dashboard', 'Suppliers'],
    }),
  }),
});

export const { 
  useGetDashboardStatsQuery, 
  useGetSalesChartQuery, 
  useGetRecentActivityQuery,
  useGetFinancialReportQuery,
  useGetSupplierPerformanceQuery
} = dashboardApi;
