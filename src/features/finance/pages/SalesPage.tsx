import { useState, useMemo } from "react";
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
import * as B from "../../../core/styles/BaseComponents.styles";
import { exportService } from "../../../core/services/exportService";

// Hooks & API
import { useGetTransactionHistoryQuery } from "../../pos/api/posApi";
import {
	useGetProductsQuery,
	useGetInventoryHistoryQuery,
} from "../../inventory/api/inventoryApi";
import { useVoidTransactionMutation } from "../../pos/api/posApi";
import { setTaxConfiguration, setTaxHistory } from "../redux/financeSlice";

export default function SalesPage() {
	const { user } = useAuth();
	const dispatch = useAppDispatch();

	// -- SALES LEDGER DATA --
	const [salesPage, setSalesPage] = useState(1);
	const [pageSize, setPageSize] = useState(20);
	const { data: historyData, isLoading: salesLoading } =
		useGetTransactionHistoryQuery({
			pageNumber: salesPage,
			pageSize: pageSize,
		});
	const orders = historyData?.data || [];
	const { data: productsData } = useGetProductsQuery({
		pageNumber: 1,
		pageSize: 200,
	});
	const products = productsData?.data || [];
	const { data: inventoryHistoryPaged, isLoading: inventoryLoading } =
		useGetInventoryHistoryQuery({ pageNumber: 1, pageSize: 100 });
	const inventoryHistory = inventoryHistoryPaged?.data || [];
	const { users: staffInformation } = useAppSelector((state) => state.users);
	const { taxConfiguration, taxHistory } = useAppSelector(
		(state) => state.finance,
	);

	const [searchQuery, setSearchQuery] = useState("");
	const [selectedTransactionId, setSelectedTransactionId] = useState<
		string | null
	>(null);
	const [voidTransaction, { isLoading: isVoidingTxn }] =
		useVoidTransactionMutation();
	const [isVoiding, setIsVoiding] = useState(false);
	const [voidReason, setVoidReason] = useState("");

	const transactions = useMemo(() => {
		// Map POS Orders
		const posTransactions = orders.map((order) => ({
			id: order.order_id || "",
			type: order.order_type,
			date_time: order.date_time,
			cashier_id: order.cashier_id,
			total: order.total_amount,
			is_void: order.is_void,
			items: order.order_items,
			delivery_information: order.delivery_information,
		}));

		// Map Inventory "SALE" Transactions
		const inventorySales = inventoryHistory
			.filter((item) => {
				// Only show "sale" types from inventory
				if (item.transaction_type !== "sale") return false;

				// Deduplicate: If this inventory sale is linked to a POS order already in our list, skip it
				// item.reference_id typically contains the POS order ID if linked
				return !orders.some((o) => o.order_id === item.reference_id);
			})
			.map((item) => {
				const product = products.find((p) => p.product_id === item.product_id);
				const unitPrice = product?.price || 0;
				return {
					...item, // Add raw inventory data first
					id: `INV-${item.transaction_id}`,
					type: "inventory_sale",
					date_time: item.transaction_date,
					cashier_id: "SYSTEM_INV",
					total: Math.abs(item.quantity_change) * unitPrice,
					is_void: false,
					items: [], // Inventory items are single-product records
				};
			});

		return [...posTransactions, ...inventorySales].sort(
			(a, b) =>
				new Date(b.date_time).getTime() - new Date(a.date_time).getTime(),
		);
	}, [orders, inventoryHistory, products]);

	const selectedTransaction = useMemo(
		() =>
			transactions.find((item) => item.id === selectedTransactionId) ?? null,
		[transactions, selectedTransactionId],
	);

	const filteredTransactions = useMemo(
		() =>
			transactions.filter((txn) => {
				const cashier = staffInformation.find(
					(info) => info.staff_id === txn.cashier_id,
				);
				const fullName =
					`${cashier?.information?.firstname ?? ""} ${cashier?.information?.lastname ?? ""}`.trim() ||
					txn.cashier_id;
				const matchesSearch =
					txn.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
					txn.cashier_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
					fullName.toLowerCase().includes(searchQuery.toLowerCase());
				return matchesSearch;
			}),
		[searchQuery, staffInformation, transactions],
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
			<div className="flex-1 flex flex-col min-h-0 bg-white">
				<DataTable
					data={filteredTransactions}
					columns={[
						{
							header: "Transaction ID",
							accessorKey: "id",
							cell: ({ row }: any) => (
								<span className="font-mono text-xs font-black text-slate-900">
									{row.id}
								</span>
							),
						},
						{
							header: "Type",
							accessorKey: "type",
							cell: ({ row }: any) => (
								<B.Badge
									variant={
										row.type === "inventory_sale"
											? "info"
											: row.type === "delivery"
												? "info"
												: "success"
									}
								>
									{row.type === "inventory_sale" ? "Direct Sale" : row.type}
								</B.Badge>
							),
						},
						{
							header: "Date & Time",
							accessorKey: "date_time",
							cell: ({ row }: any) => (
								<span className="text-xs font-bold text-slate-500">
									{new Date(row.date_time).toLocaleString()}
								</span>
							),
						},
						{
							header: "Cashier",
							accessorKey: "cashier_id",
							cell: ({ row }: any) => {
								if (row.cashier_id === "SYSTEM_INV")
									return (
										<span className="text-[10px] font-black italic text-slate-400">
											#STOCK_ADJ
										</span>
									);
								const cashier = staffInformation.find(
									(info) => info.staff_id === row.cashier_id,
								);
								return (
									<span className="text-xs font-black text-slate-700">
										{cashier
											? `${cashier.information?.firstname} ${cashier.information?.lastname}`
											: row.cashier_id}
									</span>
								);
							},
						},
						{
							header: "Amount",
							accessorKey: "total",
							cell: ({ row }: any) => (
								<span className="text-xs font-black text-slate-900">
									₱{(row.total ?? 0).toLocaleString()}
								</span>
							),
						},
					]}
					selectedId={selectedTransactionId ?? undefined}
					onRowClick={(row: any) => setSelectedTransactionId(row.id)}
					// Integrated Header Props
					searchQuery={searchQuery}
					onSearchChange={setSearchQuery}
					searchPlaceholder="Search Node ID, Cashier name..."
					// Pagination Props
					currentPage={salesPage}
					totalPages={Math.ceil((historyData?.count || 0) / pageSize)}
					pageSize={pageSize}
					onPageChange={setSalesPage}
					onPageSizeChange={setPageSize}
					isLoading={salesLoading || inventoryLoading}
					className="border-none shadow-none rounded-none"
					rightActions={
						<B.Button
							variant="outline"
							size="sm"
							className="h-9 gap-2 bg-white text-[10px] font-black uppercase tracking-widest"
							onClick={async () => {
								await exportService.exportTransactionsToPDF(
									filteredTransactions,
									"Sales Ledger",
									{
										count: filteredTransactions.length,
										total: filteredTransactions.reduce(
											(acc: any, t: any) => acc + Number(t.total || 0),
											0,
										),
									},
								);
								toast.success("Ledger exported");
							}}
						>
							<Printer size={14} />
							Export Ledger
						</B.Button>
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
						<B.Button
							variant="outline"
							size="md"
							className="flex-1"
							onClick={() => toast.info("Printing receipt...")}
						>
							<Printer size={16} />
							Print Receipt
						</B.Button>
						{user?.staff_type === "admin" && !selectedTransaction?.is_void && (
							<B.Button
								variant="danger"
								size="md"
								className="flex-1"
								onClick={() => setIsVoiding(true)}
								disabled={isVoidingTxn}
							>
								<Ban size={16} />
								{isVoidingTxn ? "Voiding..." : "Void"}
							</B.Button>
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
						<B.Button variant="ghost" onClick={() => setIsVoiding(false)}>
							Cancel
						</B.Button>
						<B.Button
							variant="danger"
							onClick={handleVoidTransaction}
							disabled={!voidReason}
						>
							Confirm Void
						</B.Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	);
}
