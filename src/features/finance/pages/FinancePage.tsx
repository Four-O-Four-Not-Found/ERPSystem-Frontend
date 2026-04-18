import { useState } from "react";
import {
	PieChart,
	TrendingUp,
	TrendingDown,
	ArrowUpRight,
	ArrowDownRight,
	BarChart3,
} from "lucide-react";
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
	const [activeTab, setActiveTab] = useState("intelligence");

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

    const tabs = [
        { id: "intelligence", label: "Intelligence", icon: BarChart3 },
        { id: "receivables", label: "Receivables", icon: ArrowUpRight },
        { id: "payables", label: "Payables", icon: ArrowDownRight },
        { id: "sales", label: "Sales Ledger", icon: TrendingUp },
        { id: "expenses", label: "Expenses Ledger", icon: TrendingDown },
    ];

	return (
		<B.PageContainer
			className="p-0 flex flex-col bg-slate-50/50"
			style={{ height: "100vh", maxHeight: "100vh", gap: 0 }}
		>
			<div
				className="flex items-center justify-between px-8 bg-white border-b border-slate-100 shrink-0"
				style={{ height: "10vh" }}
			>
                <div>
                    <h1 className="text-xl font-black text-slate-900 uppercase tracking-tight">Financial Oversight</h1>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1">Capital Flux & Liquidity Governance</p>
                </div>
				<Tabs.Root value={activeTab} onValueChange={setActiveTab}>
					<Tabs.List className="bg-slate-50 p-1 rounded-xl border border-slate-100 flex gap-1 shadow-sm">
						{tabs.map((tab) => (
							<Tabs.Trigger
								key={tab.id}
								value={tab.id}
								className="px-6 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 data-[state=active]:bg-slate-900 data-[state=active]:text-white text-slate-400 hover:text-slate-600"
							>
								<tab.icon size={14} />
								{tab.label}
							</Tabs.Trigger>
						))}
					</Tabs.List>
				</Tabs.Root>
			</div>

			<div className="flex-1 min-h-0 overflow-hidden bg-white mt-4 mx-8 mb-8 rounded-xl border border-slate-100 shadow-sm flex flex-col">
				<div className="flex-1 min-h-0 overflow-hidden">
					{activeTab === "intelligence" && (
                        <div className="h-full p-8 overflow-auto custom-scrollbar">
                            <div className="max-w-4xl mx-auto space-y-12">
                                <div>
                                    <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-6">Strategic Institutional KPIs</h2>
                                    <DataTable 
                                        data={summaryData}
                                        columns={[
                                            { header: "Economic Metric", accessorKey: "label" },
                                            { 
                                                header: "Performance Index", 
                                                accessorKey: "value",
                                                cell: ({row}: any) => (
                                                    <div className="flex items-center justify-between gap-12">
                                                        <span className="font-black text-slate-900 uppercase tracking-widest">{row.value}</span>
                                                        <div className={cn(
                                                            "flex items-center gap-1 text-[10px] font-black",
                                                            row.trend === "up" ? "text-emerald-500" : "text-rose-500"
                                                        )}>
                                                            {row.trend === "up" ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                                                            {row.change}
                                                        </div>
                                                    </div>
                                                )
                                            }
                                        ]}
                                        className="border-none shadow-none"
                                    />
                                </div>
                                <div className="p-8 bg-slate-900 rounded-2xl text-white">
                                     <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-2">Liquidity Net Position</h3>
                                     <p className="text-4xl font-black">₱{liquidityForecast.net_forecast.toLocaleString()}</p>
                                     <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-4">Automated projection based on AR/AP aging cycles</p>
                                </div>
                            </div>
                        </div>
                    )}
					{activeTab === "receivables" && (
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
                    )}
					{activeTab === "payables" && (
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
                    )}
					{activeTab === "sales" && <SalesPage />}
					{activeTab === "expenses" && (
						<ExpensesPage 
							isAdmin={isAdmin} 
							onUpdateStatus={handleUpdateStatus} 
							onCreateExpense={handleCreateExpense} 
						/>
					)}
				</div>
			</div>
		</B.PageContainer>
	);
}
