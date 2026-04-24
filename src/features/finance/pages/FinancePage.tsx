import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router";
import {
	BarChart3,
	TrendingUp,
	TrendingDown,
	ArrowUpRight,
	ArrowDownRight,
	History,
	LayoutGrid,
	Wallet,
	Info,
	CreditCard,
	Download,
} from "lucide-react";
import { toast } from "sonner";
import { exportService } from "../../../core/services/exportService";
import HubPageLayout from "../../../app/components/layout/HubPageLayout";
import { AuditLog } from "../../audit/api/auditApi";
import * as Tabs from "@radix-ui/react-tabs";
import { cn, formatTimestamp } from "../../../app/components/ui/utils";
import ResponsiveHeader from "../../../app/components/ui/ResponsiveHeader";
import { DataTable } from "../../../app/components/ui/DataTable";
import { useAuth } from "../../../app/auth";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "../../../app/components/ui/tooltip";
import {
	StatCard,
	Badge,
	UnifiedCard,
} from "../../../core/styles/Surfaces.styles";
import { useTheme } from "@emotion/react";

// Components
import PageLayout7030 from "../../../app/components/layout/PageLayout7030";
import CashFlowGrid from "../components/CashFlowGrid";
import SalesPage from "./SalesPage";
import ExpensesPage from "./ExpensesPage";
import FinanceCharts from "../components/FinanceCharts";
import ExpenseRequestsPage from "./ExpenseRequestsPage";

// Hooks & API
import { useFinancePage } from "../hooks/useFinancePage";

// Styles
import * as B from "../../../core/styles/BaseComponents.styles";

export default function FinancePage() {
	const theme = useTheme();
	const { user } = useAuth();
	const isAdmin = user?.staff_type === "admin";
	const [searchParams] = useSearchParams();

	const {
		summaryData,
		accountsPayable,
		accountsReceivable,
		liquidityForecast,
		revenueExpenseData,
		handleUpdateStatus,
		handleCreateExpense,
		loading,
	} = useFinancePage();

	const [activeTab, setActiveTab] = useState("overview");

	useEffect(() => {
		const requestedTab = searchParams.get("tab");
		if (requestedTab) {
			setActiveTab(requestedTab);
		}
	}, [searchParams]);

	const fiscalSummary = useMemo(
		() => [
			{
				metric: "Institutional Liquidity",
				value: `PHP ${liquidityForecast.net_forecast.toLocaleString()}`,
				status: "OPTIMAL",
				description:
					"Comprehensive financial health: (Cash Balance + Outstanding Receivables) minus Pending Liabilities.",
			},
			{
				metric: "Accounts Receivable (Total)",
				value: `PHP ${accountsReceivable.reduce((acc: number, currValue: any) => acc + currValue.amount, 0).toLocaleString()}`,
				status: "INFLOW",
				description:
					"Outstanding capital owed to the enterprise from pending or unfulfilled delivery settlements.",
			},
			{
				metric: "Accounts Payable (Total)",
				value: `PHP ${accountsPayable.reduce((acc: number, currValue: any) => acc + currValue.amount, 0).toLocaleString()}`,
				status: "LIABILITY",
				description:
					"Cumulative fiscal liabilities including open supplier POs and unapproved expense claims.",
			},
		],
		[liquidityForecast, accountsReceivable, accountsPayable],
	);

	const tabs = [
		{
			id: "overview",
			label: "Overview",
			icon: LayoutGrid,
			content: (
				<div className="p-4 sm:p-8 overflow-auto h-full custom-scrollbar bg-background/5">
					<div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 mb-8">
						{summaryData.map((item: any, idx: number) => (
							<StatCard
								key={idx}
								title={item.label}
								value={item.value}
								icon={item.icon}
							/>
						))}
					</div>
					<ResponsiveHeader
						title="Fiscal Summary"
						subtitle="Enterprise Liquidity & Liabilities"
					/>
					<FinanceCharts data={revenueExpenseData} loading={loading} />
				</div>
			),
		},
		{
			id: "receivables",
			label: "Receivables",
			icon: ArrowUpRight,
			content: (
				<div className="h-full flex flex-col space-y-4">
					<div className="flex justify-end px-6 pt-4">
						<B.Button
							variant="outline"
							onClick={() => {
								exportService.exportReceivablesToPDF(accountsReceivable);
								toast.success("Receivables report exported");
							}}
							className="h-10 px-4 text-[10px] font-black uppercase tracking-widest gap-2"
						>
							<Download size={14} />
							Export Receivables PDF
						</B.Button>
					</div>
					<div className="flex-1 min-h-0 overflow-auto custom-scrollbar px-6 pb-8">
						<div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
							{accountsReceivable.map((item: any, idx: number) => (
								<div
									key={idx}
									className="bg-card border border-border rounded-2xl p-5 shadow-sm group hover:border-primary/20 transition-all flex flex-col justify-between"
								>
									<div className="flex justify-between items-start mb-4">
										<div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
											<ArrowUpRight size={20} />
										</div>
										<Badge
											variant={item.status === "overdue" ? "danger" : "success"}
											className="text-[9px]"
										>
											{item.status}
										</Badge>
									</div>
									<div>
										<p className="text-[10px] font-black uppercase tracking-widest text-mutedForeground mb-1">
											{item.customer}
										</p>
										<p className="text-xl font-black text-foreground">
											PHP {item.amount.toLocaleString()}
										</p>
									</div>
									<div className="mt-4 pt-4 border-t border-border/50 flex items-center justify-between">
										<span className="text-[9px] font-bold text-mutedForeground uppercase tracking-widest">
											Maturity: {item.due_date}
										</span>
										<div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
									</div>
								</div>
							))}
						</div>
					</div>
				</div>
			),
		},
		{
			id: "payables",
			label: "Payables",
			icon: ArrowDownRight,
			content: (
				<div className="h-full flex flex-col space-y-4">
					<div className="flex justify-end px-6 pt-4">
						<B.Button
							variant="outline"
							onClick={() => {
								exportService.exportPayablesToPDF(accountsPayable);
								toast.success("Payables report exported");
							}}
							className="h-10 px-4 text-[10px] font-black uppercase tracking-widest gap-2"
						>
							<Download size={14} />
							Export Payables PDF
						</B.Button>
					</div>
					<div className="flex-1 min-h-0 overflow-auto custom-scrollbar px-6 pb-8">
						<div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
							{accountsPayable.map((item: any, idx: number) => (
								<div
									key={idx}
									className="bg-card border border-border rounded-2xl p-5 shadow-sm group hover:border-primary/20 transition-all flex flex-col justify-between"
								>
									<div className="flex justify-between items-start mb-4">
										<div className="h-10 w-10 rounded-xl bg-rose-500/10 text-rose-600 flex items-center justify-center">
											<ArrowDownRight size={20} />
										</div>
										<Badge
											variant={item.status === "overdue" ? "danger" : "success"}
											className="text-[9px]"
										>
											{item.status}
										</Badge>
									</div>
									<div>
										<p className="text-[10px] font-black uppercase tracking-widest text-mutedForeground mb-1">
											{item.source}
										</p>
										<p className="text-xl font-black text-foreground">
											PHP {item.amount.toLocaleString()}
										</p>
										<p className="text-[10px] font-medium text-mutedForeground mt-2 line-clamp-1">
											{item.description}
										</p>
									</div>
									<div className="mt-4 pt-4 border-t border-border/50 flex items-center justify-between">
										<span className="text-[9px] font-bold text-mutedForeground uppercase tracking-widest">
											Deadline: {item.due_date}
										</span>
										<div className="h-1.5 w-1.5 rounded-full bg-rose-500" />
									</div>
								</div>
							))}
						</div>
					</div>
				</div>
			),
		},
		{
			id: "sales",
			label: "Transactions",
			icon: TrendingUp,
			content: <SalesPage />,
		},
		{
			id: "requests",
			label: "Funding Requests",
			icon: CreditCard,
			content: <ExpenseRequestsPage />,
		},
	];

	return (
		<HubPageLayout
			tabs={tabs}
			activeTab={activeTab}
			onTabChange={setActiveTab}
		></HubPageLayout>
	);
}
