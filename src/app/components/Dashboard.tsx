import { useState, useMemo, useEffect } from "react";
import { DollarSign, Truck, Receipt, Wallet, Bell, History, Box, User as UserIcon, LayoutGrid, Terminal } from "lucide-react";
import HubPageLayout from "./layout/HubPageLayout";
import AuditLogDrawer from "../../features/audit/components/AuditLogDrawer";
import { useGetAuditLogsQuery, AuditLog } from "../../features/audit/api/auditApi";
import { 
  useGetDashboardStatsQuery, 
  useGetRecentActivityQuery,
} from "../../features/dashboard/api/dashboardApi";
import * as B from "../../core/styles/BaseComponents.styles";
import MessageDrawer from "./ui/MessageDrawer";
import { DataTable } from "./ui/DataTable";
import { cn } from "./ui/utils";
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "./ui/tooltip";
import { Info } from "lucide-react";

const Dashboard = () => {
  const [isMessagesOpen, setIsMessagesOpen] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<any>(null);

  const { data: stats } = useGetDashboardStatsQuery();
  const { data: activity } = useGetRecentActivityQuery();

  const [activeTab, setActiveTab] = useState("overview");
  const [selectedAuditLog, setSelectedAuditLog] = useState<AuditLog | null>(null);

  const { data: globalAuditLogs, isLoading: auditLoading } = useGetAuditLogsQuery({});

  const globalSummaryData = useMemo(() => [
    { 
        metric: "Operational Revenue (Today)", 
        value: stats ? `₱${(stats.revenueToday || 0).toLocaleString()}` : "₱0", 
        status: "STABLE",
        description: "Gross value of all non-voided sales transactions recorded on the master ledger since midnight (00:00)."
    },
    { 
        metric: "Institutional Profit (Net Today)", 
        value: stats ? `₱${(stats.netProfitToday || 0).toLocaleString()}` : "₱0", 
        status: "OPTIMAL",
        description: "Immediate fiscal gain: (Today's Sales Revenue) - (Generic Expenses logged today)."
    },
    { 
        metric: "Logistics Queue (Deliveries)", 
        value: (stats?.ordersToday || 0).toString(), 
        status: "ACTIVE",
        description: "Real-time count of active orders currently in the fulfillment or logistics dispatch pipeline."
    },
    { 
        metric: "Inventory Scarcity (Low Stock)", 
        value: (stats?.lowStockItems || 0).toString(), 
        status: stats?.lowStockItems && stats.lowStockItems > 0 ? "CRITICAL" : "OPTIMAL",
        description: "Count of product SKUs whose total aggregated inventory has fallen below the 20% critical threshold."
    }
  ], [stats]);

  const recentTransactions = activity?.recentTransactions || [];

  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const tabs = [
    {
      id: "overview",
      label: "System Overview",
      icon: LayoutGrid,
      content: (
        <div className="p-8 space-y-12 overflow-auto h-full custom-scrollbar">
          <div className="space-y-6">
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">Global Operational Status</h3>
            <DataTable 
              data={globalSummaryData}
              columns={[
                { 
                    header: "Institutional Metric", 
                    accessorKey: "metric",
                    cell: ({row}: any) => (
                        <div className="flex items-center gap-2">
                             <span className="font-medium text-slate-600">{row.metric}</span>
                             <Tooltip>
                                <TooltipTrigger asChild>
                                    <button className="text-slate-300 hover:text-slate-500 transition-colors">
                                        <Info size={10} />
                                    </button>
                                </TooltipTrigger>
                                <TooltipContent side="right" className="max-w-[200px] text-[10px] font-medium leading-relaxed">
                                    {row.description}
                                </TooltipContent>
                             </Tooltip>
                        </div>
                    )
                },
                { header: "Current Value", accessorKey: "value", cell: ({row}: any) => <span className="font-black text-slate-900 uppercase tracking-widest">{row.value}</span> },
                { 
                  header: "Hub Status", 
                  accessorKey: "status",
                  cell: ({row}: any) => (
                    <span className={cn(
                      "text-[10px] font-black uppercase tracking-widest",
                      row.status === "OPTIMAL" ? "text-emerald-500" : 
                      row.status === "ACTIVE" ? "text-blue-500" : "text-slate-400"
                    )}>
                      {row.status}
                    </span>
                  )
                }
              ]}
              className="border-none shadow-none"
            />
          </div>

          <div className="space-y-6 pt-12 border-t border-slate-50">
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">Real-time Transaction Edge</h3>
            <DataTable 
                data={recentTransactions}
                columns={[
                    { header: "Event ID", accessorKey: "id" },
                    { header: "Institutional Counterparty", accessorKey: "customer" },
                    { header: "Nominal Amount", accessorKey: "amount", cell: ({row}: any) => <span className="font-black">₱{(row.amount ?? 0).toLocaleString()}</span> }
                ]}
                onRowClick={(row: any) => setSelectedActivity(row)}
                className="border-none shadow-none"
            />
          </div>
        </div>
      )
    },
    {
      id: "audit",
      label: "Global Audit Stream",
      icon: Terminal,
      content: (
        <div className="h-full">
            <DataTable 
                data={globalAuditLogs || []}
                isLoading={auditLoading}
                columns={[
                    { header: "Timestamp", accessorKey: "CreatedAt", cell: ({row}: any) => <span>{new Date(row.CreatedAt).toLocaleString()}</span> },
                    { header: "Domain Hub", accessorKey: "TableName", cell: ({row}: any) => <span className="font-black uppercase text-slate-400">{row.TableName}</span> },
                    { header: "System Action", accessorKey: "Action", cell: ({row}: any) => <span className="font-black uppercase text-blue-600">{row.Action}</span> },
                    { header: "Responsible Staff", accessorKey: "PerformedBy" }
                ]}
                onRowClick={(row: any) => setSelectedAuditLog(row)}
                className="border-none shadow-none"
            />
        </div>
      )
    }
  ];

  return (
    <HubPageLayout
      title="Executive Oversight"
      subtitle="Institutional Governance & Logistics Management"
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      rightActions={
        <div className="flex items-center gap-3">
             <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 rounded-xl border border-emerald-100">
                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-700">System Link Active</span>
            </div>
            <B.IconButton onClick={() => setIsMessagesOpen(true)}>
                <Bell size={18} />
            </B.IconButton>
        </div>
      }
    >
      <MessageDrawer isOpen={isMessagesOpen} onClose={() => setIsMessagesOpen(false)} />
      
      <AuditLogDrawer 
        log={selectedAuditLog}
        onClose={() => setSelectedAuditLog(null)}
      />
    </HubPageLayout>
  );
};

export default Dashboard;
