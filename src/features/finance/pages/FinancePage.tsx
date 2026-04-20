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
	Info,
} from "lucide-react";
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

// Hooks & API
import { useFinancePage } from "../hooks/useFinancePage";

// Styles
import * as B from "../../../core/styles/BaseComponents.styles";

export default function FinancePage() {
	const theme = useTheme();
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
	const [selectedAuditLog, setSelectedAuditLog] = useState<AuditLog | null>(
		null,
	);

	const { data: auditLogs, isLoading: auditLoading } = useGetAuditLogsQuery({
		tableName: "expenses",
	}); // Or multiple tables if possible

	const fiscalSummary = useMemo(
		() => [
			{
				metric: "Institutional Liquidity",
				value: `₱${liquidityForecast.net_forecast.toLocaleString()}`,
				status: "OPTIMAL",
				description:
					"Comprehensive financial health: (Cash Balance + Outstanding Receivables) minus Pending Liabilities.",
			},
			{
				metric: "Accounts Receivable (Total)",
				value: `₱${accountsReceivable.reduce((acc: number, currValue: any) => acc + currValue.amount, 0).toLocaleString()}`,
				status: "INFLOW",
				description:
					"Outstanding capital owed to the enterprise from pending or unfulfilled delivery settlements.",
			},
			{
				metric: "Accounts Payable (Total)",
				value: `₱${accountsPayable.reduce((acc: number, currValue: any) => acc + currValue.amount, 0).toLocaleString()}`,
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
					<DataTable
						data={fiscalSummary}
						columns={[
							{
								header: "FISCAL COMPONENT",
								accessorKey: "metric",
								cell: ({ row }: any) => (
									<div className="flex items-center gap-2">
										<span className="text-[10px] font-black text-foreground uppercase tracking-tight">
											{row.metric}
										</span>
										<Tooltip>
											<TooltipTrigger asChild>
												<button className="text-mutedForeground hover:text-primary transition-colors">
													<Info size={12} />
												</button>
											</TooltipTrigger>
											<TooltipContent
												side="right"
												className="max-w-[200px] text-[10px] font-medium leading-relaxed bg-foreground text-background"
											>
												{row.description}
											</TooltipContent>
										</Tooltip>
									</div>
								),
							},
							{
								header: "PERFORMANCE VALUE",
								accessorKey: "value",
								cell: ({ row }: any) => (
									<span className="text-[10px] font-black text-foreground uppercase tracking-widest">
										{row.value}
									</span>
								),
							},
							{
								header: "STATUS",
								accessorKey: "status",
								cell: ({ row }: any) => (
									<Badge
										variant={
											row.status === "OPTIMAL"
												? "success"
												: row.status === "INFLOW"
													? "success"
													: row.status === "LIABILITY"
														? "danger"
														: "secondary"
										}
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
			),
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
											₱{row.amount.toLocaleString()}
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
				<div className="h-full flex flex-col">
					<div className="flex-1 min-h-0 overflow-hidden">
						<DataTable
							data={accountsPayable}
							columns={[
								{
									header: "VENDOR ENTITY",
									accessorKey: "vendor",
									cell: ({ row }: any) => (
										<span className="text-[10px] font-black text-foreground uppercase tracking-tight">
											{row.vendor}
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
									header: "LIABILITY AMOUNT",
									accessorKey: "amount",
									cell: ({ row }: any) => (
										<span className="text-[10px] font-black text-rose-500 tracking-tighter">
											₱{row.amount.toLocaleString()}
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
									<span className="text-[10px] font-bold text-slate-500 uppercase">
										{new Date(row.created_at).toLocaleString()}
									</span>
								),
							},
							{
								header: "RECORD ID",
								accessorKey: "record_id",
								cell: ({ row }: any) => (
									<span className="font-mono text-[10px] font-black text-blue-500 uppercase tracking-tight">
										#{row.record_id}
									</span>
								),
							},
							{
								header: "ACTION",
								accessorKey: "action",
								cell: ({ row }: any) => (
									<span className="px-2 py-0.5 rounded bg-blue-50 text-blue-600 text-[9px] font-black uppercase tracking-widest border border-blue-100">
										{row.action}
									</span>
								),
							},
							{
								header: "PERFORMED BY",
								accessorKey: "performed_by",
								cell: ({ row }: any) => (
									<span className="text-[11px] font-black text-slate-900 uppercase">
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
