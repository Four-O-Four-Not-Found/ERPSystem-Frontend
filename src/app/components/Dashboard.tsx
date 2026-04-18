import { useState, useEffect } from "react";
import { DollarSign, Truck, Receipt, Wallet, Bell } from "lucide-react";
import KPISection from "./dashboard/KPISection";
import DashboardCharts from "./dashboard/DashboardCharts";
import DashboardReports from "./dashboard/DashboardReports";
import { 
  useGetDashboardStatsQuery, 
  useGetSalesChartQuery, 
  useGetRecentActivityQuery,
  useGetFinancialReportQuery,
  useGetSupplierPerformanceQuery
} from "../../features/dashboard/api/dashboardApi";
import * as B from "../../core/styles/BaseComponents.styles";
import AlertsPanel from "./dashboard/AlertsPanel";
import UnifiedActivityFeed from "./dashboard/UnifiedActivityFeed";
import MessageDrawer from "./ui/MessageDrawer";

const Dashboard = () => {
  console.log("Dashboard: Rendering Pillar Transformation layout");
  const [expandedReports, setExpandedReports] = useState<string[]>(["sales"]);
  const [isMessagesOpen, setIsMessagesOpen] = useState(false);

  const { data: stats, isLoading: statsLoading } = useGetDashboardStatsQuery();
  const { data: salesChart, isLoading: salesLoading } = useGetSalesChartQuery();
  const { data: activity } = useGetRecentActivityQuery();
  const { data: financialData } = useGetFinancialReportQuery();
  const { data: supplierData } = useGetSupplierPerformanceQuery();

  const handleGenerateReport = (reportType: string) => {
    console.log("Generating report:", reportType);
  };

  const toggleReport = (report: string) => {
    setExpandedReports((prev: string[]) => 
      prev.includes(report) ? prev.filter((r: string) => r !== report) : [...prev, report]
    );
  };

  const kpiData = [
    { 
      id: "revenue", 
      label: "Gross Sales Today", 
      value: stats ? `₱${(stats.revenueToday || 0).toLocaleString()}` : "₱0", 
      change: stats?.revenueChange || "+0%", 
      trend: "up" as const, 
      icon: DollarSign 
    },
    { 
      id: "expenses", 
      label: "Total Expenses (Month)", 
      value: stats ? `₱${(stats.netProfitToday * 0.4 || 45200).toLocaleString()}` : "₱45,200", 
      change: "+12.5%", 
      trend: "up" as const, 
      icon: Wallet 
    },
    { 
      id: "deliveries", 
      label: "Pending Deliveries", 
      value: (stats?.ordersToday || 12).toString(), 
      change: "-2 from yesterday", 
      trend: "down" as const, 
      icon: Truck 
    },
  ];

  const mockAlerts = [
    {
        id: 'msg-1',
        type: 'message' as const,
        title: 'New Message from Supplier',
        message: 'Industrial Hardware Inc. sent a voucher update 10m ago.',
        count: 1
    },
    ...(activity?.lowStockItems?.slice(0, 2).map((item: any) => ({
        id: item.sku,
        type: 'stock' as const,
        title: `LOW STOCK: ${item.sku}`,
        message: `${item.name} is low in ${item.warehouse}.`,
        count: item.stock
    })) || [])
  ];

  const mockActivities = activity?.recentTransactions?.map((txn: any) => ({
    id: txn.id,
    type: 'sale' as const,
    title: `Order Processed: ${txn.id}`,
    user: "System Admin",
    timestamp: txn.time,
    details: `Sale to ${txn.customer} worth ₱${txn.amount.toLocaleString()}`,
    amount: `₱${txn.amount.toLocaleString()}`
  })) || [];

  return (
    <B.PageContainer>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-xl font-black text-slate-900 tracking-[0.2em] uppercase">Executive Terminal</h1>
        <button 
            onClick={() => setIsMessagesOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white shadow-xl shadow-slate-200 active:scale-95 transition-all"
        >
            <Bell size={18} />
            <span className="text-[10px] font-black uppercase tracking-widest">Comm Hub</span>
        </button>
      </div>

      <div className="mb-8">
        <KPISection data={kpiData} loading={statsLoading} />
      </div>

      <B.Grid columns={{ default: 1, lg: 3 }} gap="1.5rem" className="mb-8">
        <div className="lg:col-span-1 h-[450px]">
          <AlertsPanel alerts={mockAlerts} onAlertClick={() => setIsMessagesOpen(true)} />
        </div>
        <div className="lg:col-span-2 h-[450px]">
          <DashboardCharts data={salesChart || []} loading={salesLoading} />
        </div>
      </B.Grid>

      <B.Grid columns={{ default: 1, lg: 3 }} gap="1.5rem">
        <div className="lg:col-span-2 min-h-[500px]">
          <UnifiedActivityFeed activities={mockActivities} />
        </div>
        <div className="lg:col-span-1">
          <DashboardReports 
            expandedReports={expandedReports}
            toggleReport={toggleReport}
            onGenerateReport={handleGenerateReport}
            salesData={salesChart || []}
            inventoryData={activity?.lowStockItems || []}
            financialData={financialData || []}
            supplierData={supplierData || []}
          />
        </div>
      </B.Grid>

      <MessageDrawer isOpen={isMessagesOpen} onClose={() => setIsMessagesOpen(false)} />
    </B.PageContainer>
  );
};

export default Dashboard;
