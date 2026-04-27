import { useEffect, useMemo, useState } from "react";
import {
	faDollarSign,
	faReceipt,
	faArrowTrendUp,
	faPrint,
	faBan,
	faRotateLeft,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useAppSelector, useAppDispatch } from "../../../app/store";
import { useAuth } from "../../../app/auth";
import { toast } from "sonner";

// Components
import TransactionDetailView from "../../../app/components/transactions/TransactionDetailView";
import TaxModal from "../../../app/components/transactions/TaxModal";
import RightDrawer from "../../../app/components/ui/RightDrawer";
import { DataTable } from "../../../app/components/ui/DataTable";
import UniversalTableHeader from "../../../app/components/ui/UniversalTableHeader";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogDescription,
	DialogFooter,
} from "../../../app/components/ui/dialog";
import { Button } from "../../../core/styles/Controls.styles";
import {
	Badge,
	UnifiedCard,
	StatCard,
	GlassPanel,
} from "../../../core/styles/Surfaces.styles";
import { exportService } from "../../../core/services/exportService";
import * as B from "../../../core/styles/BaseComponents.styles";

// Hooks & API
import { useVoidTransactionMutation } from "../../pos/api/posApi";
import { useGetTransactionsQuery } from "../api/financeApi";
import { useGetProductsQuery } from "../../inventory/api/inventoryApi";
import { setTaxConfiguration, setTaxHistory } from "../redux/financeSlice";
import { formatTimestamp } from "../../../app/components/ui/utils";
import { useExportWithSigner } from "../../../core/hooks/useExportWithSigner";
import ExportSignerModal from "../../../core/components/ExportSignerModal";

export default function SalesPage() {
	const { user } = useAuth();
	const dispatch = useAppDispatch();
	const { startExport, signerModalProps } = useExportWithSigner();

	// -- Filtering & Pagination State --
	const [salesPage, setSalesPage] = useState(1);
	const [pageSize, setPageSize] = useState(20);
	const [searchQuery, setSearchQuery] = useState("");
	const [dateFilterMode, setDateFilterMode] = useState<"all" | "custom">("all");
	const [dateFrom, setDateFrom] = useState("");
	const [dateTo, setDateTo] = useState("");
	const [typeFilter, setTypeFilter] = useState<
		"all" | "order" | "purchase_order" | "expense"
	>("all");

	// -- Transactions DATA --
	const { data: historyData, isLoading: salesLoading } =
		useGetTransactionsQuery({
			pageNumber: salesPage,
			pageSize: pageSize,
			searchQuery: searchQuery || undefined,
			startDate:
				dateFilterMode === "custom" ? dateFrom || undefined : undefined,
			endDate: dateFilterMode === "custom" ? dateTo || undefined : undefined,
			sortBy: "updated_at",
			sortOrder: "desc",
		} as any);
	const { data: allTransactionsData, isLoading: allTransactionsLoading } =
		useGetTransactionsQuery({
			pageNumber: 1,
			pageSize: 1000,
			searchQuery: searchQuery || undefined,
			startDate:
				dateFilterMode === "custom" ? dateFrom || undefined : undefined,
			endDate: dateFilterMode === "custom" ? dateTo || undefined : undefined,
		} as any);
	const { users: staffInformation } = useAppSelector((state) => state.users);
	const { taxConfiguration, taxHistory } = useAppSelector(
		(state) => state.finance,
	);
	const { data: productsData } = useGetProductsQuery({
		pageNumber: 1,
		pageSize: 200,
	});
	const products = productsData?.data || [];

	const [selectedTransactionId, setSelectedTransactionId] = useState<
		string | null
	>(null);
	const [voidTransaction, { isLoading: isVoidingTxn }] =
		useVoidTransactionMutation();
	const [isVoiding, setIsVoiding] = useState(false);
	const [voidReason, setVoidReason] = useState("");

	const transactions = useMemo(() => {
		let raw = [...(historyData?.data || [])].map((item) => ({
			...item,
			display_id: item.id,
			order_id: item.order_id || "N/A",
			purchase_order_id: item.purchase_order_id || "N/A",
			expense_request_id: item.expense_request_id || "N/A",
			handled_by_id: item.handled_by_id,
			created_at: item.created_at || item.date,
			updated_at: item.updated_at || "N/A",
			is_archived: item.is_archived,
			is_deleted: item.status === "voided" || item.status === "refunded",
		}));

		if (typeFilter !== "all") {
			raw = raw.filter((item) => {
				if (typeFilter === "order")
					return item.order_id && item.order_id !== "N/A";
				if (typeFilter === "purchase_order")
					return item.purchase_order_id && item.purchase_order_id !== "N/A";
				if (typeFilter === "expense")
					return (
						(item.expense_request_id && item.expense_request_id !== "N/A") ||
						item.type === "expense"
					);
				return true;
			});
		}

		return raw;
	}, [historyData, typeFilter]);

	const selectedTransaction = useMemo(
		() =>
			transactions.find((item) => item.id === selectedTransactionId) ?? null,
		[transactions, selectedTransactionId],
	);

	const filteredTransactions = transactions;

	useEffect(() => {
		setSalesPage(1);
	}, [searchQuery, dateFilterMode, dateFrom, dateTo, typeFilter]);

	const exportTotals = useMemo(
		() => ({
			count: filteredTransactions.length,
			total: filteredTransactions.reduce(
				(acc: number, txn: any) => acc + Number(txn.total || txn.amount || 0),
				0,
			),
		}),
		[filteredTransactions],
	);

	// -- HANDLERS --
	const handleVoidTransaction = async () => {
		if (!voidReason) {
			toast.error("Please provide a reason for voiding this transaction.");
			return;
		}

		try {
			if (!selectedTransactionId) return;
			await voidTransaction({ id: selectedTransactionId }).unwrap();
			toast.success("Transaction voided and items restocked.");
			setIsVoiding(false);
			setVoidReason("");
			setSelectedTransactionId(null);
		} catch (err: any) {
			toast.error(err.data?.message || "Failed to void transaction");
		}
	};

	return (
		<div className="h-full w-full flex flex-col overflow-hidden">
			<div className="flex-1 flex flex-col min-h-0">
				<DataTable
					data={filteredTransactions}
					columns={[
						{
							header: "AMOUNT",
							accessorKey: "amount",
							cell: ({ row }: any) => (
								<span className="text-[11px] font-black text-primary">
									₱
									{(row.amount ?? 0).toLocaleString(undefined, {
										minimumFractionDigits: 2,
									})}
								</span>
							),
						},
						{
							header: "TYPE",
							accessorKey: "type",
							cell: ({ row }: any) => {
								let typeLabel = "TRANSACTION";
								let variant: "success" | "danger" | "warning" | "info" =
									"success";

								if (row.order_id && row.order_id !== "N/A") {
									typeLabel = "ORDER";
									variant = "success";
								} else if (
									row.purchase_order_id &&
									row.purchase_order_id !== "N/A"
								) {
									typeLabel = "PURCHASE ORDER";
									variant = "info";
								} else if (
									row.expense_request_id &&
									row.expense_request_id !== "N/A"
								) {
									typeLabel = "EXPENSE";
									variant = "danger";
								} else if (row.type === "expense") {
									typeLabel = "EXPENSE";
									variant = "danger";
								}

								return (
									<Badge
										variant={variant}
										className="text-[8px] uppercase tracking-widest font-black"
									>
										{typeLabel}
									</Badge>
								);
							},
						},
						{
							header: "HANDLED BY",
							accessorKey: "handled_by_id",
							cell: ({ row }: any) => {
								const staff = staffInformation.find(
									(s: any) => s.staff_id === row.handled_by_id,
								);
								const name =
									row.handledBy ||
									(staff
										? `${staff.firstname} ${staff.lastname}`.trim()
										: row.handled_by_id || "SYSTEM");
								return (
									<div className="flex flex-col">
										<span className="text-[10px] font-black text-foreground uppercase tracking-tight">
											{name}
										</span>
										<span className="text-[8px] font-bold text-mutedForeground opacity-50 uppercase">
											ID: {row.handled_by_id}
										</span>
									</div>
								);
							},
						},
						{
							header: "STATUS",
							accessorKey: "status",
							cell: ({ row }: any) => {
								const isArchived = row.is_archived;
								return (
									<Badge
										variant={
											isArchived || row.status === "voided"
												? "secondary"
												: row.status === "refunded"
													? "warning"
													: "success"
										}
										className="text-[8px] uppercase tracking-widest font-black"
									>
										{isArchived ? "VOIDED" : row.status}
									</Badge>
								);
							},
						},
						{
							header: "TIMEDATE",
							accessorKey: "created_at",
							cell: ({ row }: any) => (
								<span className="text-[9px] font-bold text-mutedForeground uppercase tracking-widest">
									{formatTimestamp(row.created_at)}
								</span>
							),
						},
					]}
					selectedId={selectedTransactionId ?? undefined}
					onRowClick={(row: any) => setSelectedTransactionId(row.id)}
					// Integrated Header Props
					searchQuery={searchQuery}
					onSearchChange={setSearchQuery}
					searchPlaceholder="Search transaction, order, handler, type..."
					filterActions={
						<div className="flex flex-wrap items-center gap-3">
							<select
								value={typeFilter}
								onChange={(e) => setTypeFilter(e.target.value as any)}
								className="h-12 rounded-xl border border-slate-200 bg-white px-4 text-[11px] font-black uppercase tracking-widest text-slate-600 outline-none focus:border-blue-400"
							>
								<option value="all">All Types</option>
								<option value="order">Sales Orders</option>
								<option value="purchase_order">Purchase Orders</option>
								<option value="expense">Direct Expenses</option>
							</select>
							<select
								value={dateFilterMode}
								onChange={(e) => {
									const nextMode = e.target.value as "all" | "custom";
									setDateFilterMode(nextMode);
									if (nextMode === "all") {
										setDateFrom("");
										setDateTo("");
									}
								}}
								className="h-12 rounded-xl border border-slate-200 bg-white px-4 text-[11px] font-black uppercase tracking-widest text-slate-600 outline-none focus:border-blue-400"
							>
								<option value="all">All</option>
								<option value="custom">Custom Range</option>
							</select>
							{dateFilterMode === "custom" && (
								<>
									<input
										type="date"
										value={dateFrom}
										onChange={(e) => setDateFrom(e.target.value)}
										className="h-12 rounded-xl border border-slate-200 bg-white px-4 text-[11px] font-black uppercase tracking-widest text-slate-600 outline-none focus:border-blue-400"
										aria-label="Date from"
									/>
									<input
										type="date"
										value={dateTo}
										onChange={(e) => setDateTo(e.target.value)}
										className="h-12 rounded-xl border border-slate-200 bg-white px-4 text-[11px] font-black uppercase tracking-widest text-slate-600 outline-none focus:border-blue-400"
										aria-label="Date to"
									/>
								</>
							)}
							<B.IconButton
								className="h-12 w-12 border border-slate-200"
								onClick={() => {
									setDateFilterMode("all");
									setDateFrom("");
									setDateTo("");
								}}
								title="Reset Filters"
							>
								<FontAwesomeIcon
									icon={faRotateLeft}
									style={{ fontSize: "18px" }}
								/>
							</B.IconButton>
						</div>
					}
					// Pagination Props
					currentPage={salesPage}
					totalPages={historyData?.total_pages || 1}
					pageSize={pageSize}
					onPageChange={setSalesPage}
					onPageSizeChange={setPageSize}
					isLoading={salesLoading || allTransactionsLoading}
					dense={true}
					className="border-none shadow-none rounded-none"
					rightActions={
						<B.IconButton
							className="h-10 w-10 border border-border bg-card"
							onClick={() => {
								startExport(
									exportService.exportTransactionsToPDF,
									filteredTransactions,
									dateFilterMode === "all"
										? "all-transactions"
										: "custom-range-transactions",
									exportTotals,
								);
							}}
							disabled={filteredTransactions.length === 0}
							title="Export Transactions"
						>
							<FontAwesomeIcon icon={faPrint} style={{ fontSize: "18px" }} />
						</B.IconButton>
					}
				/>
			</div>

			<RightDrawer
				isOpen={!!selectedTransactionId}
				onClose={() => setSelectedTransactionId(null)}
				title="Transaction Detail"
				description="Complete itemization & delivery audit"
				footer={
					<div className="flex gap-3">
						<Button
							variant="secondary"
							size="md"
							className="flex-1"
							onClick={() => toast.info("Printing receipt...")}
						>
							<FontAwesomeIcon
								icon={faPrint}
								className="mr-2"
								style={{ fontSize: "16px" }}
							/>
							Print Receipt
						</Button>
						{user?.staff_type === "admin" &&
							!selectedTransaction?.is_deleted && (
								<Button
									variant="primary"
									size="md"
									className="flex-1"
									onClick={() => setIsVoiding(true)}
									disabled={isVoidingTxn}
								>
									<FontAwesomeIcon
										icon={faBan}
										className="mr-2"
										style={{ fontSize: "16px" }}
									/>
									{isVoidingTxn ? "Voiding..." : "Void"}
								</Button>
							)}
					</div>
				}
			>
				<TransactionDetailView
					transaction={selectedTransaction}
					products={products}
				/>
			</RightDrawer>

			{/* Void Confirmation Modal */}
			<Dialog open={isVoiding} onOpenChange={setIsVoiding}>
				<DialogContent className="sm:max-w-[425px]">
					<DialogHeader>
						<DialogTitle className="text-xl font-black uppercase tracking-tight">
							Void Transaction
						</DialogTitle>
						<DialogDescription className="text-xs font-bold text-slate-400 uppercase tracking-widest">
							This action is irreversible and will be logged to the audit trail.
						</DialogDescription>
					</DialogHeader>
					<div className="py-6 space-y-4">
						<div className="space-y-2">
							<label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
								Reason for Voiding
							</label>
							<select
								className="w-full p-4 border border-slate-100 rounded-2xl bg-slate-50 text-xs font-bold uppercase transition-all focus:ring-2 focus:ring-red-100 outline-none"
								value={voidReason}
								onChange={(e) => setVoidReason(e.target.value)}
							>
								<option value="">Select a reason...</option>
								<option value="Customer Cancelled">Customer Cancelled</option>
								<option value="Clerical Error">Clerical Error</option>
								<option value="Spoiled Goods">Spoiled Goods</option>
								<option value="Wrong Item">Wrong Item</option>
								<option value="Pricing Error">Pricing Error</option>
							</select>
						</div>
					</div>
					<DialogFooter>
						<Button
							variant="outline"
							size="sm"
							onClick={() => setIsVoiding(false)}
						>
							Cancel
						</Button>
						<Button
							variant="primary"
							size="sm"
							onClick={handleVoidTransaction}
							disabled={!voidReason}
						>
							Confirm Void
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
			<ExportSignerModal {...signerModalProps} />
		</div>
	);
}
