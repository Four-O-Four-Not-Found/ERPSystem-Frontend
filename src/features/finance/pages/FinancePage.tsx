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
	const [activeTab, setActiveTab] = useState("overview");

	// -- OVERVIEW DATA --
	const {
		summaryData,
		accountsPayable,
		accountsReceivable,
		liquidityForecast,
	} = useFinancePage();

	const financeStats = summaryData;

	// -- RENDER HELPERS --
	const renderOverview = () => (
		<PageLayout7030
			tableContent={
				<CashFlowGrid
					receivables={accountsReceivable}
					payables={accountsPayable}
					liquidity={liquidityForecast}
				/>
			}
			cardContent={
				<div className="space-y-6">
                    <div className="bg-white rounded-[2.5rem] border border-slate-100 p-8 shadow-sm overflow-hidden">
                        <div className="mb-6">
                            <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Strategic KPIs</h2>
                        </div>
                        <DataTable 
                            data={financeStats}
                            columns={[
                                { header: "Metric", accessorKey: "label" },
                                { 
                                    header: "Performance", 
                                    accessorKey: "value",
                                    cell: ({row}) => (
                                        <div className="flex items-center justify-between gap-4">
                                            <span className="font-black text-slate-900">{row.value}</span>
                                            <div className={cn(
                                                "flex items-center gap-1 text-[9px] font-black",
                                                row.trend === "up" ? "text-emerald-500" : "text-rose-500"
                                            )}>
                                                {row.trend === "up" ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                                                {row.change}
                                            </div>
                                        </div>
                                    )
                                }
                            ]}
                            className="border-none shadow-none"
                        />
                    </div>
				</div>
			}
		/>
	);

	return (
		<B.PageContainer
			className="p-0 flex flex-col bg-slate-50/50"
			style={{ height: "100vh", maxHeight: "100vh", gap: 0 }}
		>
			<div
				className="flex items-center justify-center"
				style={{ height: "10vh" }}
			>
				<Tabs.Root value={activeTab} onValueChange={setActiveTab}>
					<Tabs.List className="bg-white p-1.5 rounded-2xl border border-slate-100 flex gap-1 shadow-sm transition-all duration-500 ease-in-out">
						{[
							{ id: "overview", label: "Overview", icon: PieChart },
							{ id: "sales", label: "Sales Ledger", icon: TrendingUp },
							{ id: "expenses", label: "Expenses", icon: TrendingDown },
						].map((tab) => (
							<Tabs.Trigger
								key={tab.id}
								value={tab.id}
								className="px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 data-[state=active]:bg-slate-900 data-[state=active]:text-white text-slate-400 hover:text-slate-600"
							>
								<tab.icon size={14} />
								{tab.label}
							</Tabs.Trigger>
						))}
					</Tabs.List>
				</Tabs.Root>
			</div>

			<div
				className="flex-1 min-h-0 overflow-hidden"
				style={{ height: "90vh" }}
			>
				<div className="h-full w-full transition-opacity duration-500 ease-in-out">
					{activeTab === "overview" && renderOverview()}
					{activeTab === "sales" && <SalesPage />}
					{activeTab === "expenses" && <ExpensesPage />}
				</div>
			</div>
		</B.PageContainer>
	);
}
