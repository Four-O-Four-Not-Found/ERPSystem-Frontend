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
import AuditLogDrawer from "../../audit/components/AuditLogDrawer";
import { useGetAuditLogsQuery, AuditLog } from "../../audit/api/auditApi";
import * as Tabs from "@radix-ui/react-tabs";
import { cn } from "../../../app/components/ui/utils";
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
	const [selectedAuditLog, setSelectedAuditLog] = useState<AuditLog | null>(
		null,
	);

	useEffect(() => {
		const requestedTab = searchParams.get("tab");
		if (requestedTab) {
			setActiveTab(requestedTab);
		}
	}, [searchParams]);

	const { data: auditLogs, isLoading: auditLoading } = useGetAuditLogsQuery({
		tableName: "expenses",
	}); // Or multiple tables if possible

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
					<FinanceCharts 
						data={revenueExpenseData} 
						loading={loading} 
					/>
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
					<div className="flex-1 min-h-0 overflow-hidden">
						<DataTable
							data={accountsReceivable}
							columns={[
								{
									header: "INSTITUTIONAL COUNTERPARTY",
									accessorKey: "customer",
									cell: ({ row }: any) => (
										<span className="text-[10px] font-black text-foreground uppercase tracking-tight">
											{row.customer}
										</span>
									),
								},
								{
									header: "SETTLEMENT MATURITY",
									accessorKey: "due_date",
									cell: ({ row }: any) => (
										<span className="text-[10px] font-bold text-mutedForeground uppercase tracking-widest">
											{row.due_date}
										</span>
									),
								},
								{
									header: "PRINCIPAL OWED",
									accessorKey: "amount",
									cell: ({ row }: any) => (
										<span className="text-[10px] font-black text-foreground tracking-tighter">
											PHP {row.amount.toLocaleString()}
										</span>
									),
								},
								{
									header: "FISCAL STATUS",
									accessorKey: "status",
									cell: ({ row }: any) => (
										<Badge
											variant={row.status === "overdue" ? "danger" : "success"}
											className="text-[9px]"
										>
											{row.status}
										</Badge>
									),
								},
							]}
							className="border-none shadow-none"
						/>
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
					<div className="flex-1 min-h-0 overflow-hidden">
						<DataTable
							data={accountsPayable}
							columns={[
								{
									header: "SOURCE",
									accessorKey: "source",
									cell: ({ row }: any) => (
										<span className="text-[10px] font-black text-foreground uppercase tracking-tight">
											{row.source}
										</span>
									),
								},
								{
									header: "PAYMENT DEADLINE",
									accessorKey: "due_date",
									cell: ({ row }: any) => (
										<span className="text-[10px] font-bold text-mutedForeground uppercase tracking-widest">
											{row.due_date}
										</span>
									),
								},
								{
									header: "DETAIL",
									accessorKey: "description",
									cell: ({ row }: any) => (
										<span className="text-[10px] font-bold text-mutedForeground">
											{row.description}
										</span>
									),
								},
								{
									header: "LIABILITY AMOUNT",
									accessorKey: "amount",
									cell: ({ row }: any) => (
										<span className="text-[10px] font-black text-foreground tracking-tighter">
											PHP {row.amount.toLocaleString()}
										</span>
									),
								},
								{
									header: "SETTLEMENT STATE",
									accessorKey: "status",
									cell: ({ row }: any) => (
										<Badge
											variant={row.status === "overdue" ? "danger" : "success"}
											className="text-[9px]"
										>
											{row.status}
										</Badge>
									),
								},
							]}
							className="border-none shadow-none"
						/>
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
			id: "expenses",
			label: "Expenses Ledger",
			icon: TrendingDown,
			content: (
				<ExpensesPage
					isAdmin={isAdmin}
					onUpdateStatus={handleUpdateStatus}
					onCreateExpense={handleCreateExpense}
				/>
			),
		},
		{
			id: "requests",
			label: "Funding Requests",
			icon: CreditCard,
			content: <ExpenseRequestsPage />,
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
							{
								header: "TIMEDATE",
								accessorKey: "created_at",
								cell: ({ row }: any) => (
									<span className="text-[10px] font-bold uppercase text-mutedForeground">
										{new Date(row.created_at).toLocaleString()}
									</span>
								),
							},
							{
								header: "RECORD ID",
								accessorKey: "record_id",
								cell: ({ row }: any) => (
									<span className="font-mono text-[10px] font-black uppercase tracking-tight text-primary">
										#{row.record_id}
									</span>
								),
							},
							{
								header: "ACTION",
								accessorKey: "action",
								cell: ({ row }: any) => (
									<span className="rounded-full border border-primary/20 bg-primary/10 px-2 py-0.5 text-[9px] font-black uppercase tracking-widest text-primary">
										{row.action}
									</span>
								),
							},
							{
								header: "PERFORMED BY",
								accessorKey: "performed_by",
								cell: ({ row }: any) => (
									<span className="text-[11px] font-black uppercase text-foreground">
										{row.performed_by}
									</span>
								),
							},
						]}
						onRowClick={(row: any) => setSelectedAuditLog(row)}
						className="border-none shadow-none"
					/>
				</div>
			),
		},
	];

	return (
		<HubPageLayout tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab}>
			<AuditLogDrawer
				log={selectedAuditLog}
				onClose={() => setSelectedAuditLog(null)}
			/>
		</HubPageLayout>
	);
}
