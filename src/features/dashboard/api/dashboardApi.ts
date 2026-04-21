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
      async queryFn(_arg, _api, _extraOptions, fetchWithBQ) {
        const [summaryResult, restockResult, warehouseResult, productResult, orderResult] =
          await Promise.all([
            fetchWithBQ('dashboard/summary'),
            fetchWithBQ('restockrequests'),
            fetchWithBQ('warehouses'),
            fetchWithBQ('products'),
            fetchWithBQ('orders'),
          ]);

        if (summaryResult.error) {
          return { error: summaryResult.error };
        }

        const summary = summaryResult.data as any;
        const restockRequests = Array.isArray(restockResult.data)
          ? (restockResult.data as any[])
          : [];
        const warehouses = Array.isArray(warehouseResult.data)
          ? (warehouseResult.data as any[])
          : [];
        const products = Array.isArray(productResult.data)
          ? (productResult.data as any[])
          : [];
        const orders = Array.isArray(orderResult.data)
          ? (orderResult.data as any[])
          : [];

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

        const todayOrders = orders.filter((order) => isToday(order.createdAt));
        const walkInRevenueToday = todayOrders
          .filter((order) => String(order.orderType || '').toLowerCase() !== 'delivery')
          .reduce((sum, order) => sum + Number(order.totalAmount ?? 0), 0);
        const deliveryRevenueToday = todayOrders
          .filter((order) => String(order.orderType || '').toLowerCase() === 'delivery')
          .reduce((sum, order) => sum + Number(order.totalAmount ?? 0), 0);

        return {
          data: {
            revenue_today: Number(summary.walkInRevenueToday ?? 0) + Number(summary.deliveryRevenueToday ?? 0),
            orders_today: Number(summary.totalSales ?? 0),
            low_stock_items: Number(summary.lowStockInventoryCount ?? 0),
            net_profit_today:
              Number(summary.walkInRevenueToday ?? 0) + Number(summary.deliveryRevenueToday ?? 0),
            total_revenue: Number(summary.totalRevenue ?? 0),
            total_expenses: Number(summary.totalExpenses ?? 0),
            net_profit: Number(summary.totalProfitLoss ?? 0),
            cash_balance:
              Number(summary.totalRevenue ?? 0) - Number(summary.totalExpenses ?? 0),
            accounts_receivable: 0,
            accounts_payable: 0,
            revenue_change: '0%',
            orders_change: '0%',
            stock_change: '0%',
            profit_change: '0%',
            pending_restock_requests: Number(summary.pendingRestockRequests ?? restockRequests.filter(
              (request) => String(request.status || '').toLowerCase() === 'pending',
            ).length),
            inbound_purchase_orders: Number(summary.numberOfPurchaseOrders ?? 0),
            warehouses_count: Number(summary.warehousesCount ?? warehouses.filter((warehouse) => !warehouse.isArchived).length),
            products_count: Number(summary.productsCount ?? products.filter((product) => !product.isArchived).length),
            walk_in_revenue_today: Number(summary.walkInRevenueToday ?? walkInRevenueToday),
            delivery_revenue_today: Number(summary.deliveryRevenueToday ?? deliveryRevenueToday),
          },
        };
      },
      providesTags: ['Dashboard'],
    }),
    getRecentActivity: builder.query<RecentActivity, void>({
      async queryFn(_arg, _api, _extraOptions, fetchWithBQ) {
        const [ordersResult, inventoriesResult] = await Promise.all([
          fetchWithBQ('orders'),
          fetchWithBQ('inventories'),
        ]);

        const orders = Array.isArray(ordersResult.data) ? (ordersResult.data as any[]) : [];
        const inventories = Array.isArray(inventoriesResult.data)
          ? (inventoriesResult.data as any[])
          : [];

        return {
          data: {
            recent_transactions: [...orders]
              .sort(
                (a, b) =>
                  new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime(),
              )
              .slice(0, 5)
              .map((order) => ({
                id: String(order.id),
                customer: order.cashierUsername ?? `Order #${order.id}`,
                amount: Number(order.totalAmount ?? 0),
                status: String(order.paymentStatus || '').toLowerCase(),
                time: order.createdAt,
              })),
            low_stock_items: inventories
              .filter((item) => Number(item.quantity ?? 0) <= 5)
              .slice(0, 5)
              .map((item) => ({
                sku: item.productSku ?? 'N/A',
                name: item.productName ?? 'Unknown Product',
                stock: Number(item.quantity ?? 0),
                min: 5,
                warehouse: item.warehouseName ?? 'Unknown Warehouse',
              })),
          },
        };
      },
      providesTags: ['Dashboard', 'Inventory', 'POS'],
    }),
  }),
});

export const { 
  useGetDashboardStatsQuery, 
  useGetRecentActivityQuery,
} = dashboardApi;
