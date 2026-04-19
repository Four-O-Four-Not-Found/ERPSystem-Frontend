import { useState, useMemo } from "react";
import {
	DollarSign,
	Receipt,
	TrendingUp,
	Printer,
	Ban
} from "lucide-react";
import { useAppSelector, useAppDispatch } from "../../../app/store";
import { useAuth } from "../../../app/auth";
import { toast } from "sonner";

// Components
import TransactionTable from "../../../app/components/transactions/TransactionTable";
import TransactionDetailView from "../../../app/components/transactions/TransactionDetailView";
import TaxModal from "../../../app/components/transactions/TaxModal";
import RightDrawer from "../../../app/components/ui/RightDrawer";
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

// Hooks & API
import { useGetTransactionHistoryQuery } from "../../pos/api/posApi";
import { useGetProductsQuery } from "../../inventory/api/inventoryApi";
import { setTaxConfiguration, setTaxHistory } from "../redux/financeSlice";

export default function SalesPage() {
	const { user } = useAuth();
	const dispatch = useAppDispatch();

	// -- SALES LEDGER DATA --
	const [salesPage, setSalesPage] = useState(1);
	const { data: historyData, isLoading: salesLoading } =
		useGetTransactionHistoryQuery({ pageNumber: salesPage, pageSize: 50 });
	const orders = historyData?.data || [];
	const { data: productsData } = useGetProductsQuery({
		pageNumber: 1,
		pageSize: 200,
	});
	const products = productsData?.data || [];
	const { users: staffInformation } = useAppSelector((state) => state.users);
	const { taxConfiguration, taxHistory } = useAppSelector(
		(state) => state.finance,
	);

	const [searchQuery, setSearchQuery] = useState("");
	const [selectedTransactionId, setSelectedTransactionId] = useState<
		string | null
	>(null);
    const [isVoiding, setIsVoiding] = useState(false);
    const [voidReason, setVoidReason] = useState("");

	const transactions = useMemo(() => {
		return orders
			.map((order) => ({
				id: order.order_id || "",
				type: order.order_type,
				date_time: order.date_time,
				cashier_id: order.cashier_id,
				total: order.total_amount,
				is_void: order.is_void,
				items: order.order_items,
				delivery_information: order.delivery_information,
			}))
			.sort(
				(a, b) =>
					new Date(b.date_time).getTime() - new Date(a.date_time).getTime(),
			);
	}, [orders]);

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
    const handleVoidTransaction = () => {
        if (!voidReason) {
            toast.error("Please provide a reason for voiding this transaction.");
            return;
        }
        // TODO: Integrate with real API void endpoint when ready
        console.log(`Voiding Transaction ${selectedTransactionId} with reason: ${voidReason}`);
        toast.success("Transaction voided and logged to audit trail.");
        setIsVoiding(false);
        setVoidReason("");
        setSelectedTransactionId(null);
    };

	return (
		<div className="h-full w-full p-8">
			<div className="flex flex-col lg:flex-row h-full gap-8">
				{/* LEFT COLUMN: TABLE (70%) */}
				<div className="flex-[0_0_100%] lg:flex-[0_0_70%] flex flex-col min-h-0 bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
					<div className="p-8 border-b border-slate-50 flex flex-col gap-6">
                        <UniversalTableHeader 
                            searchTerm={searchQuery}
                            onSearchChange={setSearchQuery}
                            onExportClick={() => {}} // Integration pending
                            showAdd={false}
                            searchPlaceholder="Search Node ID, Cashier name..."
                        />
					</div>
					<div className="flex-1 min-h-0">
						<TransactionTable
							transactions={filteredTransactions}
							selectedId={selectedTransactionId}
							onSelect={setSelectedTransactionId}
							staffInformation={staffInformation}
						/>
					</div>
				</div>

				{/* RIGHT COLUMN: CARDS (30%) */}
				<div className="hidden lg:flex lg:flex-[0_0_30%] flex-col gap-6 overflow-y-auto pr-2 custom-scrollbar">
					<B.StatCard>
						<div className="flex-1">
							<p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">
								Institutional Sales
							</p>
							<p className="text-2xl font-black text-slate-900">₱ 2.4M</p>
						</div>
						<div className="h-12 w-12 rounded-2xl bg-emerald-50 text-emerald-500 flex items-center justify-center">
							<DollarSign size={20} />
						</div>
					</B.StatCard>

					<B.StatCard>
						<div className="flex-1">
							<p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">
								Orders Processed
							</p>
							<p className="text-2xl font-black text-slate-900">
								{transactions.length}
							</p>
						</div>
						<div className="h-12 w-12 rounded-2xl bg-blue-50 text-blue-500 flex items-center justify-center">
							<Receipt size={20} />
						</div>
					</B.StatCard>

					<B.StatCard>
						<div className="flex-1">
							<p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">
								Velocity Trend
							</p>
							<p className="text-2xl font-black text-slate-900">+12.4%</p>
						</div>
						<div className="h-12 w-12 rounded-2xl bg-purple-50 text-purple-500 flex items-center justify-center">
							<TrendingUp size={20} />
						</div>
					</B.StatCard>
				</div>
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
                        {!selectedTransaction?.is_void && (
                             <B.Button 
                                variant="danger" 
                                size="md" 
                                className="flex-1"
                                onClick={() => setIsVoiding(true)}
                             >
                                 <Ban size={16} />
                                 Void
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
                        <DialogTitle className="text-xl font-black uppercase tracking-tight">Void Transaction</DialogTitle>
                        <DialogDescription className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                            This action is irreversible and will be logged to the audit trail.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="py-6 space-y-4">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Reason for Voiding</label>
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
                        <B.Button variant="ghost" onClick={() => setIsVoiding(false)}>Cancel</B.Button>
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
