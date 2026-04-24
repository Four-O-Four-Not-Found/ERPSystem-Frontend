import { useEffect, useMemo, useState } from "react";
import { DollarSign, Receipt, TrendingUp, Printer, Ban } from "lucide-react";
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

// Hooks & API
import { useVoidTransactionMutation } from "../../pos/api/posApi";
import { useGetTransactionsQuery } from "../api/financeApi";
import { useGetProductsQuery } from "../../inventory/api/inventoryApi";
import { setTaxConfiguration, setTaxHistory } from "../redux/financeSlice";

export default function SalesPage() {
	const { user } = useAuth();
	const dispatch = useAppDispatch();
	const [periodFilter, setPeriodFilter] = useState<
		"all" | "daily" | "monthly" | "yearly"
	>("all");
	const [dateFrom, setDateFrom] = useState("");
	const [dateTo, setDateTo] = useState("");

	// -- Transactions DATA --
	const [salesPage, setSalesPage] = useState(1);
	const [pageSize, setPageSize] = useState(20);
	const { data: historyData, isLoading: salesLoading } =
		useGetTransactionsQuery({
			pageNumber: salesPage,
			pageSize: pageSize,
		});
	const { data: allTransactionsData, isLoading: allTransactionsLoading } =
		useGetTransactionsQuery({
			pageNumber: 1,
			pageSize: 1000,
		});
	const { users: staffInformation } = useAppSelector((state) => state.users);
	const { taxConfiguration, taxHistory } = useAppSelector(
		(state) => state.finance,
	);
	const { data: productsData } = useGetProductsQuery({
		pageNumber: 1,
		pageSize: 200,
	});
	const products = productsData?.data || [];

	const [searchQuery, setSearchQuery] = useState("");
	const [selectedTransactionId, setSelectedTransactionId] = useState<
		string | null
	>(null);
	const [voidTransaction, { isLoading: isVoidingTxn }] =
		useVoidTransactionMutation();
	const [isVoiding, setIsVoiding] = useState(false);
	const [voidReason, setVoidReason] = useState("");

	const transactions = useMemo(() => {
		return [...(allTransactionsData?.data || historyData?.data || [])]
			.map((item) => ({
				...item,
				display_id: item.id,
				order_id: item.order_id || "N/A",
				purchase_order_id: item.purchase_order_id || "N/A",
				expense_request_id: item.expense_request_id || "N/A",
				handled_by_id: item.handled_by_id,
				created_at: item.created_at || item.date,
				updated_at: item.updated_at || "N/A",
				is_archived: item.is_archived,
				is_deleted: item.status === "voided",
			}))
			.sort(
				(a, b) =>
					new Date(b.created_at || "").getTime() -
					new Date(a.created_at || "").getTime(),
			);
	}, [allTransactionsData, historyData]);

	const matchesPeriodFilter = (
		dateValue: string | undefined,
		filter: "all" | "daily" | "monthly" | "yearly",
	) => {
		if (filter === "all") return true;
		if (!dateValue) return false;

		const targetDate = new Date(dateValue);
		if (Number.isNaN(targetDate.getTime())) return false;

		const now = new Date();

		if (filter === "daily") {
			return targetDate.toDateString() === now.toDateString();
		}

		if (filter === "monthly") {
			return (
				targetDate.getFullYear() === now.getFullYear() &&
				targetDate.getMonth() === now.getMonth()
			);
		}

		if (filter === "yearly") {
			return targetDate.getFullYear() === now.getFullYear();
		}

		return true;
	};

	const selectedTransaction = useMemo(
		() =>
			transactions.find((item) => item.id === selectedTransactionId) ?? null,
		[transactions, selectedTransactionId],
	);

	const filteredTransactions = useMemo(
		() =>
			transactions.filter((txn) => {
				const normalizedQuery = searchQuery.toLowerCase();
				const transactionDate = new Date(txn.created_at || txn.date || "");
				const matchesSearch =
					txn.id.toLowerCase().includes(normalizedQuery) ||
					String(txn.order_id || "")
						.toLowerCase()
						.includes(normalizedQuery) ||
					String(txn.handled_by_id || "")
						.toLowerCase()
						.includes(normalizedQuery) ||
					String(txn.type || "")
						.toLowerCase()
						.includes(normalizedQuery) ||
					String(txn.status || "")
						.toLowerCase()
						.includes(normalizedQuery);
				const matchesPeriod = matchesPeriodFilter(
					txn.created_at || txn.date,
					periodFilter,
				);
				const matchesDateFrom =
					!dateFrom ||
					(!Number.isNaN(transactionDate.getTime()) &&
						transactionDate >= new Date(`${dateFrom}T00:00:00`));
				const matchesDateTo =
					!dateTo ||
					(!Number.isNaN(transactionDate.getTime()) &&
						transactionDate <= new Date(`${dateTo}T23:59:59.999`));
				return matchesSearch && matchesPeriod && matchesDateFrom && matchesDateTo;
			}),
		[dateFrom, dateTo, periodFilter, searchQuery, transactions],
	);

	useEffect(() => {
		setSalesPage(1);
	}, [searchQuery, periodFilter, dateFrom, dateTo]);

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
			await voidTransaction(selectedTransactionId).unwrap();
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
							header: "ID",
							accessorKey: "display_id",
							cell: ({ row }: any) => (
								<span className="font-mono text-[10px] font-black text-foreground">
									{row.display_id}
								</span>
							),
						},
						{
							header: "ORDER ID",
							accessorKey: "order_id",
							cell: ({ row }: any) => (
								<span className="font-mono text-[9px] font-bold text-mutedForeground">
									{row.order_id}
								</span>
							),
						},
						{
							header: "PURCHASE ORDER ID",
							accessorKey: "purchase_order_id",
							cell: ({ row }: any) => (
								<span className="font-mono text-[9px] font-bold text-mutedForeground">
									{row.purchase_order_id}
								</span>
							),
						},
						{
							header: "EXPENSE REQUEST ID",
							accessorKey: "expense_request_id",
							cell: ({ row }: any) => (
								<span className="font-mono text-[9px] font-bold text-mutedForeground">
									{row.expense_request_id}
								</span>
							),
						},
						{
							header: "AMOUNT",
							accessorKey: "amount",
							cell: ({ row }: any) => (
								<span className="text-[10px] font-black text-primary">
									₱{(row.amount ?? 0).toLocaleString()}
								</span>
							),
						},
						{
							header: "TYPE",
							accessorKey: "type",
							cell: ({ row }: any) => (
								<Badge
									variant={
										row.type === "expense" ? "danger" : 
										row.type === "refund" ? "warning" : "success"
									}
									className="text-[9px] uppercase tracking-widest font-black"
								>
									{row.type}
								</Badge>
							),
						},
						{
							header: "STATUS",
							accessorKey: "status",
							cell: ({ row }: any) => (
								<Badge
									variant={row.status === "voided" ? "secondary" : "success"}
									className="text-[9px] uppercase tracking-widest font-black"
								>
									{row.status}
								</Badge>
							),
						},
						{
							header: "HANDLED BY ID",
							accessorKey: "handled_by_id",
							cell: ({ row }: any) => (
								<span className="font-mono text-[9px] font-bold text-mutedForeground">
									{row.handled_by_id}
								</span>
							),
						},
						{
							header: "CREATED AT",
							accessorKey: "created_at",
							cell: ({ row }: any) => (
								<span className="text-[9px] font-bold text-mutedForeground uppercase">
									{row.created_at ? new Date(row.created_at).toLocaleString() : "N/A"}
								</span>
							),
						},
						{
							header: "UPDATED AT",
							accessorKey: "updated_at",
							cell: ({ row }: any) => (
								<span className="text-[9px] font-bold text-mutedForeground uppercase">
									{row.updated_at && row.updated_at !== "N/A" ? new Date(row.updated_at).toLocaleString() : "N/A"}
								</span>
							),
						},
						{
							header: "ARCHIVED",
							accessorKey: "is_archived",
							cell: ({ row }: any) => (
								<Badge variant={row.is_archived ? "warning" : "default"} className="text-[8px] uppercase">
									{row.is_archived ? "YES" : "NO"}
								</Badge>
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
								value={periodFilter}
								onChange={(e) =>
									setPeriodFilter(
										e.target.value as "all" | "daily" | "monthly" | "yearly",
									)
								}
								className="h-12 rounded-xl border border-slate-200 bg-white px-4 text-[11px] font-black uppercase tracking-widest text-slate-600 outline-none focus:border-blue-400"
							>
								<option value="all">All</option>
								<option value="daily">Daily</option>
								<option value="monthly">Monthly</option>
								<option value="yearly">Yearly</option>
							</select>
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
							<Button
								variant="outline"
								size="sm"
								className="h-12 gap-2"
								onClick={() => {
									setPeriodFilter("all");
									setDateFrom("");
									setDateTo("");
								}}
							>
								Reset
							</Button>
						</div>
					}
					// Pagination Props
					currentPage={salesPage}
					totalPages={Math.max(1, Math.ceil(filteredTransactions.length / pageSize))}
					pageSize={pageSize}
					onPageChange={setSalesPage}
					onPageSizeChange={setPageSize}
					isLoading={salesLoading || allTransactionsLoading}
					dense={true}
					className="border-none shadow-none rounded-none"
					rightActions={
						<Button
							variant="outline"
							size="sm"
							className="h-9 gap-2"
							onClick={async () => {
								await exportService.exportTransactionsToPDF(
									filteredTransactions,
									periodFilter === "all"
										? "all-transactions"
										: `${periodFilter}-transactions`,
									exportTotals,
								);
								toast.success("Ledger exported");
							}}
							disabled={filteredTransactions.length === 0}
						>
							<Printer size={14} />
							Export
						</Button>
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
							<Printer size={16} />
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
									<Ban size={16} />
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
		</div>
	);
}
