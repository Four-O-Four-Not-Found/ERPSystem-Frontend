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
import { DataTable } from "../../../app/components/ui/DataTable";
import { cn } from "../../../app/components/ui/utils";
import { useAuth } from "../../../app/auth";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "../../../app/components/ui/tooltip";
import { 
	StatCard, 
	Badge, 
	UnifiedCard 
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
				<div className="p-8 overflow-auto h-full custom-scrollbar bg-background/5">
					<div className="grid grid-cols-4 gap-6 mb-8">
						{summaryData.map((item: any, idx: number) => (
							<StatCard
								key={idx}
								title={item.label}
								value={item.value}
								icon={item.icon}
							/>
						))}
					</div>
					<DataTable
						data={fiscalSummary}
						columns={[
							{
								header: "Economic Component",
								accessorKey: "metric",
								cell: ({ row }: any) => (
									<div className="flex items-center gap-2">
										<span className="font-bold text-foreground">
											{row.metric}
										</span>
										<Tooltip>
											<TooltipTrigger asChild>
												<button className="text-mutedForeground hover:text-primary transition-colors">
													<Info size={14} />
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
								header: "Performance Value",
								accessorKey: "value",
								cell: ({ row }: any) => (
									<span className="font-black text-foreground uppercase tracking-widest">
										{row.value}
									</span>
								),
							},
							{
								header: "Status",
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
								{ header: "Counterparty (Customer)", accessorKey: "customer" },
								{
									header: "Settlement Maturity (Due Date)",
									accessorKey: "due_date",
								},
								{
									header: "Principal Owed",
									accessorKey: "amount",
									cell: ({ row }: any) => (
										<span className="font-black">
											₱{row.amount.toLocaleString()}
										</span>
									),
								},
								{
									header: "Fiscal Status",
									accessorKey: "status",
									cell: ({ row }: any) => (
										<Badge
											variant={row.status === "overdue" ? "danger" : "success"}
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
								{ header: "Vendor Entity", accessorKey: "vendor" },
								{ header: "Payment Deadline", accessorKey: "due_date" },
								{
									header: "Liability Amount",
									accessorKey: "amount",
									cell: ({ row }: any) => (
										<span className="font-black">
											₱{row.amount.toLocaleString()}
										</span>
									),
								},
								{
									header: "Settlement State",
									accessorKey: "status",
									cell: ({ row }: any) => (
										<Badge
											variant={row.status === "overdue" ? "danger" : "success"}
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
			label: "Sales Ledger",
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
								header: "Timestamp",
								accessorKey: "created_at",
								cell: ({ row }: any) => (
									<span>{new Date(row.created_at).toLocaleString()}</span>
								),
							},
							{
								header: "Action",
								accessorKey: "action",
								cell: ({ row }: any) => (
									<Badge variant="info">{row.action}</Badge>
								),
							},
							{ header: "Operator", accessorKey: "performed_by" },
							{ header: "Log ID", accessorKey: "log_id" },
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
