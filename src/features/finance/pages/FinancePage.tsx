import { useState, useMemo } from "react";
import {
	BarChart3,
	TrendingUp,
	TrendingDown,
	ArrowUpRight,
	ArrowDownRight,
	History,
	LayoutGrid,
	Wallet,
	Info
} from "lucide-react";
import HubPageLayout from "../../../app/components/layout/HubPageLayout";
import AuditLogDrawer from "../../audit/components/AuditLogDrawer";
import { useGetAuditLogsQuery, AuditLog } from "../../audit/api/auditApi";
import * as Tabs from "@radix-ui/react-tabs";
import { DataTable } from "../../../app/components/ui/DataTable";
import { cn } from "../../../app/components/ui/utils";
import { useAuth } from "../../../app/auth";
import { Tooltip, TooltipContent, TooltipTrigger } from "../../../app/components/ui/tooltip";

// Components
import PageLayout7030 from "../../../app/components/layout/PageLayout7030";
import CashFlowGrid from "../components/CashFlowGrid";
import SalesPage from "./SalesPage";
import ExpensesPage from "./ExpensesPage";

// Hooks & API
import { useFinancePage } from "../hooks/useFinancePage";

// Styles
import * as B from "../../../core/styles/BaseComponents.styles";

export default function FinancePage() {
	const { user } = useAuth();
	const isAdmin = user?.staff_type === "admin";

	const {
		summaryData,
		accountsPayable,
		accountsReceivable,
		liquidityForecast,
		handleUpdateStatus,
		handleCreateExpense,
	} = useFinancePage();

	const [activeTab, setActiveTab] = useState("overview");
    const [selectedAuditLog, setSelectedAuditLog] = useState<AuditLog | null>(null);

    const { data: auditLogs, isLoading: auditLoading } = useGetAuditLogsQuery({ tableName: "expenses" }); // Or multiple tables if possible

    const fiscalSummary = useMemo(() => [
        { 
            metric: "Institutional Liquidity", 
            value: `₱${liquidityForecast.net_forecast.toLocaleString()}`, 
            status: "OPTIMAL",
            description: "Comprehensive financial health: (Cash Balance + Outstanding Receivables) minus Pending Liabilities."
        },
        { 
            metric: "Accounts Receivable (Total)", 
            value: `₱${accountsReceivable.reduce((acc: number, currValue: any) => acc + currValue.amount, 0).toLocaleString()}`, 
            status: "INFLOW",
            description: "Outstanding capital owed to the enterprise from pending or unfulfilled delivery settlements."
        },
        { 
            metric: "Accounts Payable (Total)", 
            value: `₱${accountsPayable.reduce((acc: number, currValue: any) => acc + currValue.amount, 0).toLocaleString()}`, 
            status: "LIABILITY",
            description: "Cumulative fiscal liabilities including open supplier POs and unapproved expense claims."
        }
    ], [liquidityForecast, accountsReceivable, accountsPayable]);


    const tabs = [
        {
            id: "overview",
            label: "Overview",
            icon: LayoutGrid,
            content: (
                <div className="p-5 overflow-auto h-full custom-scrollbar bg-slate-50/20">
                    <div className="grid grid-cols-4 gap-4 mb-6">
                        {summaryData.map((item: any, idx: number) => {
                            const Icon = item.icon;
                            return (
                                <div key={idx} className="p-5 bg-white border border-slate-200 rounded-xl flex flex-col gap-3 shadow-sm hover:border-slate-300 transition-all">
                                    <div className="flex items-center justify-between text-slate-500">
                                        <span className="text-[10px] font-black uppercase tracking-widest">{item.label}</span>
                                        <Icon size={14} />
                                    </div>
                                    <div className="font-black text-2xl text-slate-900 tracking-tight">
                                        {item.value}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                    <DataTable 
                            data={fiscalSummary}
                            columns={[
                                { 
                                    header: "Economic Component", 
                                    accessorKey: "metric",
                                    cell: ({row}: any) => (
                                        <div className="flex items-center gap-2">
                                            <span className="font-medium text-slate-600">{row.metric}</span>
                                            <Tooltip>
                                                <TooltipTrigger asChild>
                                                    <button className="text-slate-400 hover:text-slate-600 transition-colors">
                                                        <Info size={14} />
                                                    </button>
                                                </TooltipTrigger>
                                                <TooltipContent side="right" className="max-w-[200px] text-[10px] font-medium leading-relaxed bg-slate-900 text-white">
                                                    {row.description}
                                                </TooltipContent>
                                            </Tooltip>
                                        </div>
                                    )
                                },
                                { header: "Performance Value", accessorKey: "value", cell: ({row}: any) => <span className="font-black text-slate-900 uppercase tracking-widest">{row.value}</span> },
                                { 
                                    header: "Status", 
                                    accessorKey: "status",
                                    cell: ({row}: any) => (
                                        <span className={cn(
                                            "text-[10px] font-black uppercase tracking-widest",
                                            row.status === "OPTIMAL" ? "text-emerald-500" : 
                                            row.status === "INFLOW" ? "text-blue-500" : 
                                            row.status === "LIABILITY" ? "text-rose-500" : "text-slate-400"
                                        )}>
                                            {row.status}
                                        </span>
                                    )
                                }
                            ]}
                            className="border-none shadow-none"
                        />
                    </div>
            )
        },
        {
            id: "receivables",
            label: "Receivables",
            icon: ArrowUpRight,
            content: (
                <div className="h-full flex flex-col">
                    <div className="flex-1 min-h-0 overflow-hidden">
                        <DataTable 
                            data={accountsReceivable}
                            columns={[
                                { header: "Counterparty (Customer)", accessorKey: "customer" },
                                { header: "Settlement Maturity (Due Date)", accessorKey: "due_date" },
                                { 
                                    header: "Principal Owed", 
                                    accessorKey: "amount",
                                    cell: ({row}: any) => <span className="font-black">₱{row.amount.toLocaleString()}</span>
                                },
                                {
                                    header: "Fiscal Status",
                                    accessorKey: "status",
                                    cell: ({row}: any) => (
                                        <span className={cn(
                                            "px-3 py-1 rounded-md text-[9px] font-black uppercase tracking-widest",
                                            row.status === "overdue" ? "bg-rose-50 text-rose-500" : "bg-emerald-50 text-emerald-500"
                                        )}>
                                            {row.status}
                                        </span>
                                    )
                                }
                            ]}
                            className="border-none shadow-none"
                        />
                    </div>
                </div>
            )
        },
        {
            id: "payables",
            label: "Payables",
            icon: ArrowDownRight,
            content: (
                <div className="h-full flex flex-col">
                    <div className="flex-1 min-h-0 overflow-hidden">
                        <DataTable 
                            data={accountsPayable}
                            columns={[
                                { header: "Vendor Entity", accessorKey: "vendor" },
                                { header: "Payment Deadline", accessorKey: "due_date" },
                                { 
                                    header: "Liability Amount", 
                                    accessorKey: "amount",
                                    cell: ({row}: any) => <span className="font-black">₱{row.amount.toLocaleString()}</span>
                                },
                                {
                                    header: "Settlement State",
                                    accessorKey: "status",
                                    cell: ({row}: any) => (
                                        <span className={cn(
                                            "px-3 py-1 rounded-md text-[9px] font-black uppercase tracking-widest",
                                            row.status === "overdue" ? "bg-rose-50 text-rose-500" : "bg-blue-50 text-blue-500"
                                        )}>
                                            {row.status}
                                        </span>
                                    )
                                }
                            ]}
                            className="border-none shadow-none"
                        />
                    </div>
                </div>
            )
        },
        {
            id: "sales",
            label: "Sales Ledger",
            icon: TrendingUp,
            content: <SalesPage />
        },
        {
            id: "expenses",
            label: "Expenses Ledger",
            icon: TrendingDown,
            content: (
                <ExpensesPage 
                    isAdmin={isAdmin} 
                    onUpdateStatus={handleUpdateStatus} 
                    onCreateExpense={handleCreateExpense} 
                />
            )
        },
        {
            id: "audit",
            label: "Audit Stream",
            icon: History,
            content: (
                <div className="h-full">
                    <DataTable 
                        data={auditLogs || []}
                        isLoading={auditLoading}
                        columns={[
                            { header: "Timestamp", accessorKey: "CreatedAt", cell: ({row}: any) => <span>{new Date(row.CreatedAt).toLocaleString()}</span> },
                            { header: "Action", accessorKey: "Action", cell: ({row}: any) => <span className="font-black uppercase text-indigo-600">{row.Action}</span> },
                            { header: "Operator", accessorKey: "PerformedBy" },
                            { header: "Log ID", accessorKey: "LogId" }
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
            tabs={tabs}
            activeTab={activeTab}
            onTabChange={setActiveTab}
        >
            <AuditLogDrawer 
                log={selectedAuditLog}
                onClose={() => setSelectedAuditLog(null)}
            />
        </HubPageLayout>
	);
}
