import { useState } from "react";
import { TrendingDown, Receipt, Wallet } from "lucide-react";
import * as Tabs from "@radix-ui/react-tabs";
import { toast } from "sonner";

// Components
import ExpenseLedger from "../components/ExpenseLedger";
import SupplierPurchaseOrders from "../../suppliers/components/SupplierPurchaseOrders";
import PODetailDrawer from "../../suppliers/components/PODetailDrawer";
import RightDrawer from "../../../app/components/ui/RightDrawer";
import * as B from "../../../core/styles/BaseComponents.styles";

// Hooks & API
import { useFinancePage } from "../hooks/useFinancePage";
import { useSuppliersPage } from "../../suppliers/hooks/useSuppliersPage";
import { useUpdatePurchaseOrderStatusMutation } from "../../suppliers/api/supplierApi";
import { Transaction as FinanceTransaction } from "../api/financeApi";

interface ExpensesPageProps {
	isAdmin: boolean;
	onUpdateStatus: (id: string | number, status: string) => void;
	onCreateExpense: (expense: any) => void;
}

export default function ExpensesPage({
	isAdmin,
	onUpdateStatus,
	onCreateExpense,
}: ExpensesPageProps) {
	// -- STATE --
    const [ledgerPage, setLedgerPage] = useState(1);
    const [ledgerSize, setLedgerSize] = useState(20);
	const [selectedPOId, setSelectedPOId] = useState<string | null>(null);
	const [selectedExpense, setSelectedExpense] =
		useState<FinanceTransaction | null>(null);

	// -- DATA --
	const { 
        transactions: expenseTransactions, 
        loading: financeLoading 
    } = useFinancePage(ledgerPage, ledgerSize);

	const { purchaseOrders } = useSuppliersPage();
	const [updatePOStatus] = useUpdatePurchaseOrderStatusMutation();

	const selectedPO =
		(purchaseOrders as any[]).find(
			(po) => po.po_id === selectedPOId || po.id === selectedPOId,
		) || null;

	// -- HANDLERS --
	const handleStatusChange = async (id: string, status: string) => {
		try {
			await updatePOStatus({ id, status }).unwrap();
			toast.success(`Purchase Order ${id} updated to ${status}`);
		} catch (err) {
			toast.error("Failed to update status");
		}
	};

	return (
		<div className="flex-1 flex flex-col min-h-0 bg-white">
			<Tabs.Root
				defaultValue="ledger"
				className="flex-1 flex flex-col min-h-0"
			>
				<Tabs.List className="px-8 border-b border-slate-50 flex gap-8 bg-slate-50/30">
					{["ledger", "vouchers"].map((tab) => (
						<Tabs.Trigger
							key={tab}
							value={tab}
							className="py-4 text-[10px] font-black uppercase tracking-widest transition-all data-[state=active]:text-blue-600 data-[state=active]:border-b-2 data-[state=active]:border-blue-600 text-slate-400"
						>
							{tab === "ledger" ? "Operating Ledger" : "Voucher History"}
						</Tabs.Trigger>
					))}
				</Tabs.List>

				<Tabs.Content value="ledger" className="flex-1 min-h-0 outline-none">
					<ExpenseLedger
						expenses={expenseTransactions}
						loading={financeLoading}
						isAdmin={isAdmin}
						onUpdateStatus={onUpdateStatus}
						onSelect={(exp) => setSelectedExpense(exp)}
                        // Pagination
                        currentPage={ledgerPage}
                        pageSize={ledgerSize}
                        onPageChange={setLedgerPage}
                        onPageSizeChange={setLedgerSize}
					/>
				</Tabs.Content>
				<Tabs.Content
					value="vouchers"
					className="flex-1 min-h-0 outline-none p-4"
				>
					<SupplierPurchaseOrders
						orders={purchaseOrders}
						onSelect={setSelectedPOId}
					/>
				</Tabs.Content>
			</Tabs.Root>

			<PODetailDrawer
				isOpen={!!selectedPOId}
				onClose={() => setSelectedPOId(null)}
				order={selectedPO}
				onStatusChange={handleStatusChange}
			/>

			<RightDrawer
				isOpen={!!selectedExpense}
				onClose={() => setSelectedExpense(null)}
				title="Expense Verification"
				description="Operational outcome analysis"
			>
				{selectedExpense && (
					<div className="space-y-8">
						<div className="flex flex-col items-center text-center p-8 bg-slate-50 rounded-xl border border-slate-100">
							<div className="h-20 w-20 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-rose-500 mb-6">
								<Receipt size={32} />
							</div>
							<h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">
								{selectedExpense.description}
							</h3>
						</div>
						<div className="p-6 bg-white border border-slate-100 rounded-xl space-y-4">
							<div className="flex items-center justify-between">
								<span className="text-[9px] font-black uppercase tracking-widest text-slate-400">
									Outcome Value
								</span>
								<span className="text-lg font-black text-rose-600">
									₱{parseFloat(selectedExpense.amount).toLocaleString()}
								</span>
							</div>
							<div className="flex items-center justify-between">
								<span className="text-[9px] font-black uppercase tracking-widest text-slate-400">
									Timestamp
								</span>
								<span className="text-[10px] font-bold text-slate-900">
									{new Date(selectedExpense.date).toLocaleString()}
								</span>
							</div>
						</div>
					</div>
				)}
			</RightDrawer>
		</div>
	);
}
