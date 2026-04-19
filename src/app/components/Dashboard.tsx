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
        metric: "Operational Revenue", 
        value: stats ? `₱${(stats.revenueToday || 0).toLocaleString()}` : "₱0", 
        change: stats?.revenueChange,
        icon: DollarSign,
        color: "blue",
        description: "Gross value of all non-voided sales transactions recorded today."
    },
    { 
        metric: "Net Profit (Today)", 
        value: stats ? `₱${(stats.netProfitToday || 0).toLocaleString()}` : "₱0", 
        change: stats?.profitChange,
        icon: Wallet,
        color: "emerald",
        description: "Immediate fiscal gain: (Today's Sales Revenue) - (Expenses logged today)."
    },
    { 
        metric: "Logistics Queue", 
        value: (stats?.ordersToday || 0).toString(), 
        change: stats?.ordersChange,
        icon: Truck,
        color: "amber",
        description: "Real-time count of active orders currently in the fulfillment pipeline."
    },
    { 
        metric: "Inventory Scarcity", 
        value: (stats?.lowStockItems || 0).toString(), 
        change: stats?.stockChange,
        icon: Box,
        color: (stats?.lowStockItems || 0) > 0 ? "red" : "slate",
        description: "Count of product SKUs whose inventory has fallen below the critical threshold."
    },
    { 
        metric: "Cash on Hand", 
        value: stats ? `₱${(stats.cashBalance || 0).toLocaleString()}` : "₱0", 
        icon: Receipt,
        color: "emerald",
        description: "Total aggregated cash availability across all institutional accounts."
    },
    { 
        metric: "Aggregate Revenue", 
        value: stats ? `₱${(stats.totalRevenue || 0).toLocaleString()}` : "₱0", 
        icon: LayoutGrid,
        color: "indigo",
        description: "Cumulative gross revenue recorded across the entire system history."
    },
    { 
        metric: "Accounts Receivable", 
        value: stats ? `₱${(stats.accountsReceivable || 0).toLocaleString()}` : "₱0", 
        icon: UserIcon,
        color: "blue",
        description: "Outstanding institutional credits and pending customer payments."
    },
    { 
        metric: "Accounts Payable", 
        value: stats ? `₱${(stats.accountsPayable || 0).toLocaleString()}` : "₱0", 
        icon: History,
        color: "rose",
        description: "Outstanding obligations and pending supplier invoices."
    }
  ], [stats]);

  const recentTransactions = activity?.recentTransactions || [];

  const icons: Record<string, any> = {
    blue: "bg-blue-50 text-blue-600 border-blue-100",
    emerald: "bg-emerald-50 text-emerald-600 border-emerald-100",
    amber: "bg-amber-50 text-amber-600 border-amber-100",
    red: "bg-red-50 text-red-600 border-red-100",
    indigo: "bg-indigo-50 text-indigo-600 border-indigo-100",
    rose: "bg-rose-50 text-rose-600 border-rose-100",
    slate: "bg-slate-50 text-slate-600 border-slate-100"
  };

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
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Global Operational Status</h3>
            <B.Grid columns={{ default: 4, md: 4, lg: 4 }} gap="1rem">
                {globalSummaryData.map((item, idx) => {
                    const Icon = item.icon;
                    return (
                        <B.StatCard key={idx} className="relative overflow-hidden group">
                           <div className="space-y-4 w-full">
                                <div className="flex items-center justify-between">
                                    <div className={cn("p-2 rounded-xl border transition-all duration-300 group-hover:scale-110", icons[item.color] || icons.slate)}>
                                        <Icon size={16} />
                                    </div>
                                    {item.change && (
                                        <span className={cn(
                                            "text-[10px] font-black px-2 py-0.5 rounded-full",
                                            item.change.startsWith('+') ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"
                                        )}>
                                            {item.change}
                                        </span>
                                    )}
                                </div>
                                <div className="space-y-1">
                                    <div className="flex items-center gap-1.5 label text-[9px]">
                                        {item.metric}
                                        <TooltipProvider>
                                            <Tooltip>
                                                <TooltipTrigger asChild>
                                                    <Info size={10} className="cursor-help text-slate-300" />
                                                </TooltipTrigger>
                                                <TooltipContent side="top">
                                                    <p className="w-48 text-[10px]">{item.description}</p>
                                                </TooltipContent>
                                            </Tooltip>
                                        </TooltipProvider>
                                    </div>
                                    <div className="value truncate text-xl lg:text-2xl">{item.value}</div>
                                </div>
                           </div>
                           <div className={cn("absolute bottom-0 left-0 h-1 transition-all duration-500", 
                                item.color === "blue" ? "bg-blue-500/10 group-hover:w-full" : 
                                item.color === "emerald" ? "bg-emerald-500/10 group-hover:w-full" :
                                "bg-slate-500/10 group-hover:w-full"
                           )} style={{ width: '0%' }} />
                        </B.StatCard>
                    );
                })}
            </B.Grid>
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
