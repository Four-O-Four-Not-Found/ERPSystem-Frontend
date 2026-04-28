import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router";
import {
	faChartSimple,
	faArrowTrendUp,
	faArrowTrendDown,
	faClockRotateLeft,
	faTableCellsLarge,
	faWallet,
	faCircleInfo,
	faCreditCard,
	faDownload,
	faCheck,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { toast } from "sonner";
import { useConfirm } from "../../../app/hooks/useConfirm";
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
import { Skeleton } from "../../../app/components/ui/skeleton";

// Hooks & API
import {
	useFinancePage,
	usePayPayableMutation,
} from "../hooks/useFinancePage";
import { useAppDispatch } from "../../../app/store";
import { useExportWithSigner } from "../../../core/hooks/useExportWithSigner";
import ExportSignerModal from "../../../core/components/ExportSignerModal";

// Styles
import * as B from "../../../core/styles/BaseComponents.styles";

export default function FinancePage() {
	const { startExport, signerModalProps } = useExportWithSigner();
	const dispatch = useAppDispatch();
	const theme = useTheme();
	const { user } = useAuth();
	const [payPayable] = usePayPayableMutation();
	const isAdmin = user?.staff_type === "admin";
	const confirm = useConfirm();
	const [searchParams] = useSearchParams();

	const {
		summaryData,
		accountsPayable,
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
				value: `₱ ${liquidityForecast.net_forecast.toLocaleString()}`,
				status: "OPTIMAL",
				description:
					"Comprehensive financial health: (Cash Balance minus Pending Liabilities).",
			},
			{
				metric: "Accounts Payable (Total)",
				value: `₱ ${accountsPayable.reduce((acc: number, currValue: any) => acc + currValue.amount, 0).toLocaleString()}`,
				status: "LIABILITY",
				description:
					"Cumulative fiscal liabilities including open supplier POs and unapproved expense claims.",
			},
		],
		[liquidityForecast, accountsPayable],
	);

	const tabs = useMemo(
		() => [
			{
				id: "overview",
				label: "Overview",
				icon: faTableCellsLarge,
				content: (
					<div className="p-4 sm:p-8 overflow-auto h-full custom-scrollbar bg-background/5">
						<div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 mb-8">
							{loading ? (
								<>
									{[1, 2, 3, 4].map((i) => (
										<Skeleton key={i} className="h-32 w-full rounded-[2rem]" />
									))}
								</>
							) : (
								summaryData.map((item: any, idx: number) => (
									<StatCard
										key={idx}
										title={item.label}
										value={item.value}
										icon={item.icon}
									/>
								))
							)}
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
				id: "payables",
				label: "Payables",
				icon: faArrowTrendDown,
				content: (
					<div className="flex flex-col h-full bg-background/5 overflow-hidden">
						<div className="flex-1 min-h-0">
						<DataTable
							data={accountsPayable}
							isLoading={loading}
							rightActions={
								<B.IconButton
									onClick={() => {
										startExport(
											exportService.exportPayablesToPDF,
											accountsPayable,
										);
									}}
									title="Export Payables Report"
									className="h-10 w-10 border border-border bg-card"
								>
									<FontAwesomeIcon icon={faDownload} className="text-sm" />
								</B.IconButton>
							}
							columns={[
								{
									header: "Source",
									accessorKey: "source",
									cell: ({ row }: any) => (
										<span className="font-bold text-slate-900">
											{row.source}
										</span>
									),
								},
								{
									header: "Description",
									accessorKey: "description",
									cell: ({ row }: any) => (
										<span className="text-xs text-slate-500 italic">
											{row.description}
										</span>
									),
								},
								{
									header: "Amount",
									accessorKey: "amount",
									cell: ({ row }: any) => (
										<span className="font-mono font-black text-rose-600">
											₱ {row.amount.toLocaleString()}
										</span>
									),
								},
								{
									header: "Deadline",
									accessorKey: "due_date",
									cell: ({ row }: any) => (
										<span className="text-[10px] font-bold text-slate-500 uppercase">
											{row.due_date}
										</span>
									),
								},
								{
									header: "Status",
									accessorKey: "status",
									cell: ({ row }: any) => (
										<Badge
											variant={row.status === "overdue" ? "danger" : "success"}
											className="text-[9px] font-black uppercase tracking-widest"
										>
											{row.status}
										</Badge>
									),
								},
								{
									header: "Actions",
									accessorKey: "id",
									cell: ({ row }: any) => (
										<B.Button
											variant="outline"
											size="sm"
											title="Pay"
											className="h-8 w-8 p-0 flex items-center justify-center border-emerald-200 text-emerald-600 hover:bg-emerald-50"
											onClick={async (e) => {
												e.stopPropagation();
												const confirmed = await confirm({
													title: "Mark as Paid",
													message: `Are you sure you want to mark this ${row.type === "ExpenseRequest" ? "expense" : "purchase order"} as paid?`,
													type: "warning",
													confirmText: "Confirm Payment",
												});
												if (confirmed) {
													try {
														await payPayable({ id: row.id, type: row.type }).unwrap();
														toast.success("Payable marked as paid.");
													} catch (err) {
														toast.error("Failed to pay payable.");
													}
												}
											}}
										>
											<FontAwesomeIcon icon={faCheck} className="text-[12px]" />
										</B.Button>
									),
								},
							]}
							className="border-none shadow-none h-full"
						/>
						</div>
					</div>
				),
			},
			{
				id: "sales",
				label: "Transactions",
				icon: faArrowTrendUp,
				content: <SalesPage />,
			},
			{
				id: "requests",
				label: "Funding Requests",
				icon: faCreditCard,
				content: <ExpenseRequestsPage />,
			},
		],
		[summaryData, loading, revenueExpenseData, accountsPayable, startExport],
	);

	return (
		<>
			<HubPageLayout
				tabs={tabs}
				activeTab={activeTab}
				onTabChange={setActiveTab}
			></HubPageLayout>
			<ExportSignerModal {...signerModalProps} />
		</>
	);
}
