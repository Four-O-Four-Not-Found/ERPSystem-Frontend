import { useState, useMemo } from "react";
import {
	BarChart3,
	TrendingUp,
	TrendingDown,
	ArrowUpRight,
	ArrowDownRight,
	History,
	LayoutGrid,
	Wallet
} from "lucide-react";
import HubPageLayout from "../../../app/components/layout/HubPageLayout";
import AuditLogDrawer from "../../audit/components/AuditLogDrawer";
import { useGetAuditLogsQuery, AuditLog } from "../../audit/api/auditApi";
import * as Tabs from "@radix-ui/react-tabs";
import { DataTable } from "../../../app/components/ui/DataTable";
import { cn } from "../../../app/components/ui/utils";
import { useAuth } from "../../../app/auth";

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
        { metric: "Institutional Liquidity", value: `₱${liquidityForecast.net_forecast.toLocaleString()}`, status: "OPTIMAL" },
        { metric: "Accounts Receivable (Total)", value: `₱${accountsReceivable.reduce((acc: number, currValue: any) => acc + currValue.amount, 0).toLocaleString()}`, status: "INFLOW" },
        { metric: "Accounts Payable (Total)", value: `₱${accountsPayable.reduce((acc: number, currValue: any) => acc + currValue.amount, 0).toLocaleString()}`, status: "LIABILITY" },
        { metric: "Monthly Burn Rate", value: "₱124,500", status: "STABLE" }
    ], [liquidityForecast, accountsReceivable, accountsPayable]);


    const tabs = [
        {
            id: "overview",
            label: "Overview",
            icon: LayoutGrid,
            content: (
                <div className="p-8 space-y-12 overflow-auto h-full custom-scrollbar">
                    <div className="space-y-6">
                        <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">Hub Strategic Summary</h3>
                        <DataTable 
                            data={fiscalSummary}
                            columns={[
                                { header: "Economic Component", accessorKey: "metric" },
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
                </div>
            )
        },
        {
            id: "receivables",
            label: "Receivables",
            icon: ArrowUpRight,
            content: (
                <div className="h-full flex flex-col">
                    <div className="px-8 py-6 border-b border-slate-50">
                        <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest">Accounts Receivable Ledger</h2>
                        <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">Institutional Inflow Cycle</p>
                    </div>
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
                    <div className="px-8 py-6 border-b border-slate-50">
                        <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest">Accounts Payable Obligations</h2>
                        <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">Vendor Liability Governance</p>
                    </div>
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
                        onRowClick={(row) => setSelectedAuditLog(row)}
                        className="border-none shadow-none"
                    />
                </div>
            )
        }
    ];

    return (
        <HubPageLayout
            title="Fiscal Governance"
            subtitle="Institutional Capital Flux & Liquidity Control"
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
