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
    <B.PageContainer className="overflow-hidden">
      <div className="flex items-center justify-between mb-6 shrink-0">
        <div>
          <h1 className="text-xl font-black text-slate-900 tracking-[0.2em] uppercase">Executive Terminal</h1>
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1">Institutional Operations Oversight // Node-01</p>
        </div>
        <button 
            onClick={() => setIsMessagesOpen(true)}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-slate-900 text-white shadow-xl shadow-slate-200 active:scale-95 transition-all"
        >
            <Bell size={18} />
            <span className="text-[10px] font-black uppercase tracking-widest">Comm Hub</span>
        </button>
      </div>

      <div className="flex-1 overflow-auto no-scrollbar space-y-8 pr-2">
        {/* Row 1: KPI Cards */}
        <section>
          <KPISection data={kpiData} loading={statsLoading} />
        </section>

        {/* Row 2: Sales Trend (Full Width) */}
        <section className="bg-white rounded-[2rem] border border-slate-100 p-8 shadow-sm">
           <DashboardCharts data={salesChart || []} loading={salesLoading} layout="stacked" />
        </section>

        {/* Row 3: Interactive Summary Reports */}
        <section>
          <DashboardReports 
            expandedReports={expandedReports}
            toggleReport={toggleReport}
            onGenerateReport={handleGenerateReport}
            salesData={salesChart || []}
            inventoryData={activity?.lowStockItems || []}
            financialData={financialData || []}
            supplierData={supplierData || []}
          />
        </section>
      </div>

      <MessageDrawer isOpen={isMessagesOpen} onClose={() => setIsMessagesOpen(false)} />
    </B.PageContainer>
  );
};

export default Dashboard;
