import { baseApi } from "../../../core/api/baseApi";
import { normalizePaginatedResponse } from "../../../core/api/pagination";
import { Order } from "../../../core/types/pos";
import { InventoryRecord, Product, RestockRequest, Warehouse } from "../../../core/types/inventory";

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
  number_of_online_users: number;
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
    getDashboardStats: builder.query<DashboardStats, { staff_id: string; role: string } | void>({
      async queryFn(user, _api, _extraOptions, fetchWithBQ) {
        const [summaryResult, restockResult, warehouseResult, productResult, orderResult] =
          await Promise.all([
            fetchWithBQ('dashboard/summary'),
            fetchWithBQ('restockrequests'),
            fetchWithBQ('warehouses'),
            fetchWithBQ('products'),
            fetchWithBQ('orders'),
          ]);

        if (summaryResult.error) {
          return {
            data: {
              revenue_today: 0,
              orders_today: 0,
              low_stock_items: 0,
              net_profit_today: 0,
              total_revenue: 0,
              total_expenses: 0,
              net_profit: 0,
              cash_balance: 0,
              accounts_receivable: 0,
              accounts_payable: 0,
              revenue_change: '0%',
              orders_change: '0%',
              stock_change: '0%',
              profit_change: '0%',
              pending_restock_requests: 0,
              inbound_purchase_orders: 0,
              warehouses_count: 0,
              products_count: 0,
              walk_in_revenue_today: 0,
              delivery_revenue_today: 0,
              number_of_online_users: 0,
            },
          };
        }

        const summary = summaryResult.data as any;
        const isManager = user?.role === 'inventory_manager' || user?.role === 'warehouse_staff';
        const rawRestock = normalizePaginatedResponse<RestockRequest>(restockResult.data as any).data;
        const rawWarehouses = normalizePaginatedResponse<Warehouse>(warehouseResult.data as any).data;
        const rawProducts = normalizePaginatedResponse<Product>(productResult.data as any).data;
        const rawOrders = normalizePaginatedResponse<Order>(orderResult.data as any).data;

        const managedWarehouses = isManager 
          ? rawWarehouses.filter(w => String(w.manager_id) === String(user?.staff_id))
          : rawWarehouses;
        const managedWarehouseIds = managedWarehouses.map(w => String(w.warehouse_id));

        const restockRequests = isManager 
          ? rawRestock.filter(r => managedWarehouseIds.includes(String(r.warehouse_id)))
          : rawRestock;
        const warehouses = managedWarehouses;
        const products = isManager 
          ? rawProducts.filter(p => !p.inventory || managedWarehouseIds.includes(String(p.inventory.warehouse_id)))
          : rawProducts;
        const orders = rawOrders;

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

        const todayOrders = orders.filter((order: Order) => isToday(order.created_at));
        const walkInRevenueToday = todayOrders
          .filter((order: Order) => String(order.order_type || '').toLowerCase() !== 'delivery')
          .reduce((sum: number, order: Order) => sum + Number(order.total_amount ?? 0), 0);
        const deliveryRevenueToday = todayOrders
          .filter((order: Order) => String(order.order_type || '').toLowerCase() === 'delivery')
          .reduce((sum: number, order: Order) => sum + Number(order.total_amount ?? 0), 0);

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
              (request: RestockRequest) => String(request.status || '').toLowerCase() === 'pending',
            ).length),
            inbound_purchase_orders: Number(summary.numberOfPurchaseOrders ?? 0),
            warehouses_count: Number(summary.warehousesCount ?? warehouses.filter((warehouse: any) => !warehouse.isArchived).length),
            products_count: Number(summary.productsCount ?? products.filter((product: any) => !product.isArchived).length),
            walk_in_revenue_today: Number(summary.walkInRevenueToday ?? walkInRevenueToday),
            delivery_revenue_today: Number(summary.deliveryRevenueToday ?? deliveryRevenueToday),
            number_of_online_users: Number(summary.numberOfOnlineUsers ?? 0),
          },
        };
      },
      providesTags: ['Dashboard'],
    }),
    getRecentActivity: builder.query<RecentActivity, { staff_id: string; role: string } | void>({
      async queryFn(user, _api, _extraOptions, fetchWithBQ) {
        const [ordersResult, inventoriesResult] = await Promise.all([
          fetchWithBQ('orders'),
          fetchWithBQ('inventories'),
        ]);

        const orders = normalizePaginatedResponse<Order>(ordersResult.data as any).data;
        const allInventories = normalizePaginatedResponse<InventoryRecord>(inventoriesResult.data as any).data;

        const isManager = user?.role === 'inventory_manager' || user?.role === 'warehouse_staff';
        
        let managedWarehouseIds: string[] = [];
        if (isManager) {
          const warehouseResult = await fetchWithBQ('warehouses');
          const rawWarehouses = normalizePaginatedResponse<Warehouse>(warehouseResult.data as any).data;
          managedWarehouseIds = rawWarehouses
            .filter(w => String(w.manager_id) === String(user?.staff_id))
            .map(w => String(w.warehouse_id));
        }

        const inventories = isManager 
          ? allInventories.filter(i => managedWarehouseIds.includes(String(i.warehouse_id)))
          : allInventories;

        return {
          data: {
            recent_transactions: [...orders]
              .sort(
                (a: Order, b: Order) =>
                  new Date(b.created_at ?? 0).getTime() - new Date(a.created_at ?? 0).getTime(),
              )
              .slice(0, 5)
              .map((order: Order) => ({
                id: String(order.order_id),
                customer: order.cashier_name ?? `Order #${order.order_id}`,
                amount: Number(order.total_amount ?? 0),
                status: order.is_void ? "voided" : "completed",
                time: order.created_at || '',
              })),
            low_stock_items: inventories
              .filter((item: any) => Number(item.quantity ?? 0) <= 5)
              .slice(0, 5)
              .map((item: any) => ({
                product_id: item.product_id,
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
