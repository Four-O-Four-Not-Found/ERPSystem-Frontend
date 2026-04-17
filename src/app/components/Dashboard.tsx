import { useState } from "react";
import { TrendingUp, TrendingDown, AlertTriangle, DollarSign, ShoppingBag } from "lucide-react";
import * as B from "../../core/styles/BaseComponents.styles";
import KPISection from "./dashboard/KPISection";
import DashboardCharts from "./dashboard/DashboardCharts";
import DashboardReports from "./dashboard/DashboardReports";
import RecentActivity from "./dashboard/RecentActivity";
import { 
  useGetDashboardStatsQuery, 
  useGetSalesChartQuery, 
  useGetRecentActivityQuery, 
  useGetFinancialReportQuery,
  useGetSupplierPerformanceQuery
} from "../../features/dashboard/api/dashboardApi";

const Dashboard = () => {
  console.log("Dashboard: Rendering index component");
  const [expandedReports, setExpandedReports] = useState<string[]>(["sales"]);

  const { data: stats, isLoading: statsLoading } = useGetDashboardStatsQuery();
  const { data: salesChart, isLoading: salesLoading } = useGetSalesChartQuery();
  const { data: activity, isLoading: activityLoading } = useGetRecentActivityQuery();
  const { data: financialData } = useGetFinancialReportQuery();
  const { data: supplierData } = useGetSupplierPerformanceQuery();
  console.log("Dashboard: Data check:", { stats: !!stats, sales: !!salesChart, activity: !!activity });

  const handleGenerateReport = (reportType: string) => {
    // Report generation logic remains same but could be improved later with real data export
    let csvContent = "";
    let filename = "";

    switch (reportType) {
      case "Sales Summary":
        filename = "sales_summary_report.csv";
        csvContent = "data:text/csv;charset=utf-8,Month,Revenue,Orders\n";
        salesChart?.forEach((item: any) => {
          csvContent += `${item.month},${item.revenue},${item.orders}\n`;
        });
        break;
      // ... other reports
      default:
        return;
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const toggleReport = (report: string) => {
    setExpandedReports(prev => 
      prev.includes(report) ? prev.filter(r => r !== report) : [...prev, report]
    );
  };

  const kpiData = [
    { id: "revenue", label: "Total Revenue", value: stats ? `₱${(stats.revenueToday || 0).toLocaleString()}` : "₱0", change: stats?.revenueChange || "+0%", trend: "up", icon: DollarSign },
    { id: "orders", label: "Orders Today", value: (stats?.ordersToday || 0).toString(), change: stats?.ordersChange || "+0%", trend: "up", icon: ShoppingBag },
    { id: "stock", label: "Low Stock Items", value: (stats?.lowStockItems || 0).toString(), change: stats?.stockChange || "0", trend: "down", icon: AlertTriangle },
    { id: "profit", label: "Net Profit", value: stats ? `₱${(stats.netProfitToday || 0).toLocaleString()}` : "₱0", change: stats?.profitChange || "+0%", trend: "up", icon: TrendingUp },
  ];

  return (
    <B.PageContainer>
      <KPISection data={kpiData} loading={statsLoading} />
      <DashboardCharts data={salesChart || []} loading={salesLoading} />
      <DashboardReports 
        expandedReports={expandedReports}
        toggleReport={toggleReport}
        onGenerateReport={handleGenerateReport}
        salesData={salesChart || []}
        inventoryData={activity?.lowStockItems || []}
        financialData={financialData || []}
        supplierData={supplierData || []}
      />
      <RecentActivity 
        transactions={activity?.recentTransactions || []}
        lowStockItems={activity?.lowStockItems || []}
        loading={activityLoading}
      />
    </B.PageContainer>
  );
};

export default Dashboard;
