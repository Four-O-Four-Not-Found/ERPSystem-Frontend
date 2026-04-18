import { useState, useEffect } from "react";
import { DollarSign, Truck, Receipt, Wallet, Bell, ArrowRight, History, Box, User as UserIcon } from "lucide-react";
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
import RightDrawer from "./ui/RightDrawer";

const Dashboard = () => {
  const [isMessagesOpen, setIsMessagesOpen] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<any>(null);

  const { data: stats, isLoading: statsLoading } = useGetDashboardStatsQuery();
  const { data: salesChart, isLoading: salesLoading } = useGetSalesChartQuery();
  const { data: activity } = useGetRecentActivityQuery();
  const { data: financialData } = useGetFinancialReportQuery();
  const { data: supplierData } = useGetSupplierPerformanceQuery();

  const handleGenerateReport = (reportType: string) => {
    console.log("Generating report:", reportType);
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

  const recentTransactions = activity?.recentTransactions || [];

  return (
    <B.PageContainer className="overflow-hidden">
      <div className="flex items-center justify-end mb-6 shrink-0 gap-3">
            <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 rounded-xl border border-emerald-100">
                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-700">System Link Active</span>
            </div>
            <button 
                onClick={() => setIsMessagesOpen(true)}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-slate-900 text-white shadow-xl shadow-slate-200 active:scale-95 transition-all"
            >
                <Bell size={18} />
                <span className="text-[10px] font-black uppercase tracking-widest">Comm Hub</span>
            </button>
      </div>

      <div className="flex-1 overflow-auto no-scrollbar space-y-8 pr-2 pb-10">
        <section>
          <KPISection data={kpiData} loading={statsLoading} />
        </section>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            <section className="xl:col-span-2 bg-white rounded-[2.5rem] border border-slate-100 p-8 shadow-sm">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest">Revenue Velocity</h2>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Institutional Growth Index</p>
                    </div>
                </div>
                <div className="h-[400px]">
                    <DashboardCharts data={salesChart || []} loading={salesLoading} layout="grid" />
                </div>
            </section>

            <section className="bg-white rounded-[2.5rem] border border-slate-100 p-8 shadow-sm flex flex-col">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest">Recent Activity</h2>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Live Transaction Stream</p>
                    </div>
                    <History size={18} className="text-slate-300" />
                </div>
                <div className="flex-1 space-y-4 overflow-auto custom-scrollbar pr-2">
                    {recentTransactions.map((txn: any) => (
                        <div 
                            key={txn.id} 
                            onClick={() => setSelectedActivity(txn)}
                            className="p-4 rounded-2xl bg-slate-50 border border-transparent hover:border-blue-100 hover:bg-white transition-all cursor-pointer group"
                        >
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-[9px] font-black uppercase text-blue-500 tracking-widest">{txn.id}</span>
                                <span className="text-[9px] font-black text-slate-400 uppercase">{txn.time}</span>
                            </div>
                            <h4 className="text-xs font-black text-slate-900 uppercase tracking-tight">{txn.customer || "Walking Customer"}</h4>
                            <div className="flex items-center justify-between mt-3">
                                <p className="text-[10px] font-medium text-slate-500">Amount: ₱{txn.amount.toLocaleString()}</p>
                                <ArrowRight size={14} className="text-slate-300 group-hover:text-blue-500 transition-colors" />
                            </div>
                        </div>
                    ))}
                    {recentTransactions.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-10 text-slate-300 italic text-xs">
                            Synthesizing live logs...
                        </div>
                    )}
                </div>
            </section>
        </div>

        <section>
          <DashboardReports 
            expandedReports={[]}
            toggleReport={() => {}}
            onGenerateReport={handleGenerateReport}
            salesData={salesChart || []}
            inventoryData={activity?.lowStockItems || []}
            financialData={financialData || []}
            supplierData={supplierData || []}
          />
        </section>
      </div>

      <MessageDrawer isOpen={isMessagesOpen} onClose={() => setIsMessagesOpen(false)} />

      <RightDrawer
        isOpen={!!selectedActivity}
        onClose={() => setSelectedActivity(null)}
        title="Activity Node Analysis"
        description="Deep dive into system transaction event"
      >
        {selectedActivity && (
          <div className="space-y-8">
            <div className="flex flex-col items-center text-center p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100">
               <div className="h-20 w-20 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-blue-500 mb-6 shadow-sm">
                  <Receipt size={32} />
               </div>
               <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Sale Processed</h3>
               <p className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-500 mt-2">TXN_ID: {selectedActivity.id}</p>
            </div>

            <div className="p-6 bg-white border border-slate-100 rounded-3xl space-y-4">
                <div className="flex items-center justify-between">
                    <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Merchant Node</span>
                    <span className="text-[10px] font-bold text-slate-900">Main POS Terminal</span>
                </div>
                <div className="flex items-center justify-between">
                    <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Timestamp</span>
                    <span className="text-[10px] font-bold text-slate-900">{selectedActivity.time}</span>
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-900">Total Value</span>
                    <span className="text-lg font-black text-blue-600">₱{selectedActivity.amount.toLocaleString()}</span>
                </div>
            </div>

            <div className="space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Associated Entities</h4>
                <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-3">
                        <UserIcon size={16} className="text-slate-400" />
                        <div>
                            <span className="text-[8px] font-black uppercase text-slate-400 block">Operator</span>
                            <span className="text-[10px] font-bold text-slate-900">System Admin</span>
                        </div>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-3">
                        <Box size={16} className="text-slate-400" />
                        <div>
                            <span className="text-[8px] font-black uppercase text-slate-400 block">Warehouse</span>
                            <span className="text-[10px] font-bold text-slate-900">WH-Alpha</span>
                        </div>
                    </div>
                </div>
            </div>
          </div>
        )}
      </RightDrawer>
    </B.PageContainer>
  );
};

export default Dashboard;
