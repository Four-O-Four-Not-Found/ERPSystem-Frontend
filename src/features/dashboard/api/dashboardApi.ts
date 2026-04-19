import { baseApi } from "../../../core/api/baseApi";

export interface DashboardStats {
  revenueToday: number;
  ordersToday: number;
  lowStockItems: number;
  netProfitToday: number;
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
  cashBalance: number;
  accountsReceivable: number;
  accountsPayable: number;
  revenueChange: string;
  ordersChange: string;
  stockChange: string;
  profitChange: string;
}

export interface ChartData {
  month: string;
  revenue: number;
  orders: number;
}

export interface RecentActivity {
  recentTransactions: Array<{
    id: string;
    customer: string;
    amount: number;
    status: string;
    time: string;
  }>;
  lowStockItems: Array<{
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
      query: () => '/dashboard/supplier-performance',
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
