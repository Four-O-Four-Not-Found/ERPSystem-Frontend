import { useEffect, useState } from "react";
import { TrendingDown, Receipt, Wallet } from "lucide-react";
import * as Tabs from "@radix-ui/react-tabs";
import { toast } from "sonner";

// Components
import ExpenseLedger from "../components/ExpenseLedger";
import SupplierPurchaseOrders from "../../suppliers/components/SupplierPurchaseOrders";
import PODetailDrawer from "../../suppliers/components/PODetailDrawer";
import RightDrawer from "../../../app/components/ui/RightDrawer";
import * as B from "../../../core/styles/BaseComponents.styles";
import { Button, Input } from "../../../core/styles/Controls.styles";
import { GlassPanel, UnifiedCard, StandardDetailRow } from "../../../core/styles/Surfaces.styles";
import { exportService } from "../../../core/services/exportService";
import { formatCurrencyValue } from "../../../app/components/ui/utils";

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
	const [searchQuery, setSearchQuery] = useState("");
	const [dateFilterMode, setDateFilterMode] = useState<"all" | "custom">("all");
	const [dateFrom, setDateFrom] = useState("");
	const [dateTo, setDateTo] = useState("");
	const [selectedPOId, setSelectedPOId] = useState<string | null>(null);
	const [selectedExpense, setSelectedExpense] =
		useState<FinanceTransaction | null>(null);
    const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
    const [expenseForm, setExpenseForm] = useState({ description: "", amount: "", type: "expense", status: "pending" });

	// -- DATA --
	const { 
        expenses: expenseTransactions, 
        loading: financeLoading 
    } = useFinancePage(ledgerPage, ledgerSize);

	const { purchaseOrders } = useSuppliersPage();
	const [updatePOStatus] = useUpdatePurchaseOrderStatusMutation();

	const selectedPO =
		(purchaseOrders as any[]).find(
			(po) => po.po_id === selectedPOId || po.id === selectedPOId,
		) || null;

	const filteredExpenseTransactions = expenseTransactions.filter((expense) => {
		const normalizedQuery = searchQuery.toLowerCase();
		const expenseDate = new Date(expense.date || expense.created_at || "");
		const matchesSearch =
			String(expense.id || "").toLowerCase().includes(normalizedQuery) ||
			String(expense.description || "").toLowerCase().includes(normalizedQuery) ||
			String(expense.type || "").toLowerCase().includes(normalizedQuery) ||
			String(expense.status || "").toLowerCase().includes(normalizedQuery);

		if (dateFilterMode === "all") {
			return matchesSearch;
		}

		if (Number.isNaN(expenseDate.getTime())) {
			return false;
		}

		const matchesDateFrom =
			!dateFrom || expenseDate >= new Date(`${dateFrom}T00:00:00`);
		const matchesDateTo =
			!dateTo || expenseDate <= new Date(`${dateTo}T23:59:59.999`);

		return matchesSearch && matchesDateFrom && matchesDateTo;
	});

	useEffect(() => {
		setLedgerPage(1);
	}, [searchQuery, dateFilterMode, dateFrom, dateTo]);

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
		<div className="flex-1 flex flex-col min-h-0 bg-background/5">
			<Tabs.Root
				defaultValue="ledger"
				className="flex-1 flex flex-col min-h-0"
			>
				<Tabs.List className="px-8 border-b border-border flex gap-8 bg-glassBackground backdrop-blur-md">
					{["ledger", "vouchers"].map((tab) => (
						<Tabs.Trigger
							key={tab}
							value={tab}
							className="py-6 text-[10px] font-black uppercase tracking-[0.2em] transition-all data-[state=active]:text-primary data-[state=active]:border-b-2 data-[state=active]:border-primary text-mutedForeground"
						>
							{tab === "ledger" ? "Operating Ledger" : "Voucher History"}
						</Tabs.Trigger>
					))}
				</Tabs.List>

				<Tabs.Content value="ledger" className="flex-1 min-h-0 outline-none">
					<ExpenseLedger
						expenses={filteredExpenseTransactions}
						loading={financeLoading}
						isAdmin={isAdmin}
						searchQuery={searchQuery}
						onSearchChange={setSearchQuery}
						filterActions={
							<div className="flex flex-wrap items-center gap-3">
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
											aria-label="Expense date from"
										/>
										<input
											type="date"
											value={dateTo}
											onChange={(e) => setDateTo(e.target.value)}
											className="h-12 rounded-xl border border-slate-200 bg-white px-4 text-[11px] font-black uppercase tracking-widest text-slate-600 outline-none focus:border-blue-400"
											aria-label="Expense date to"
										/>
									</>
								)}
								<Button
									variant="outline"
									size="sm"
									className="h-12 gap-2"
									onClick={() => {
										setDateFilterMode("all");
										setDateFrom("");
										setDateTo("");
									}}
								>
									Reset
								</Button>
							</div>
						}
						onUpdateStatus={onUpdateStatus}
						onSelect={(exp) => setSelectedExpense(exp)}
                        onCreateClick={() => setIsExpenseModalOpen(true)}
                        onExportClick={async () => {
                            await exportService.exportTransactionsToPDF(
                                filteredExpenseTransactions,
                                dateFilterMode === "all" ? "Expenses" : "Expenses-Custom-Range",
                                {
                                    count: filteredExpenseTransactions.length,
                                    total: filteredExpenseTransactions.reduce((acc: any, t: any) => acc + Number(t.amount || 0), 0),
                                },
                            );
                            toast.success("Ledger exported");
                        }}
                        // Pagination
                        currentPage={ledgerPage}
                        pageSize={ledgerSize}
                        onPageChange={setLedgerPage}
                        onPageSizeChange={setLedgerSize}
                        totalItems={filteredExpenseTransactions.length}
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
					<>
						<div className="flex flex-col items-center text-center p-8 bg-background/20 rounded-2xl border border-border">
							<GlassPanel className="h-24 w-24 rounded-3xl flex items-center justify-center text-rose-500 mb-6">
								<Receipt size={40} />
							</GlassPanel>
							<h3 className="text-xl font-black text-foreground uppercase tracking-tight leading-tight">
								{selectedExpense.description}
							</h3>
						</div>
						<UnifiedCard className="p-6 space-y-0">
							<StandardDetailRow>
								<span className="label">Outcome Value</span>
								<span className="value text-lg text-rose-500">
									₱{selectedExpense.amount.toLocaleString()}
								</span>
							</StandardDetailRow>
							<StandardDetailRow>
								<span className="label">Timestamp</span>
								<span className="value">
									{new Date(selectedExpense.date).toLocaleString()}
								</span>
							</StandardDetailRow>
						</UnifiedCard>
					</>
				)}
			</RightDrawer>

            <RightDrawer
                isOpen={isExpenseModalOpen}
                onClose={() => setIsExpenseModalOpen(false)}
                title="Log Operational Expense"
                description="Declare an outgoing liability to the audit ledger."
                footer={
                    <div className="flex gap-3">
                        <Button variant="secondary" onClick={() => setIsExpenseModalOpen(false)} className="flex-1">Cancel</Button>
                        <Button variant="primary" onClick={() => {
                            if (!expenseForm.description || !expenseForm.amount) {
                                toast.error("Description and amount are required");
                                return;
                            }
                            const rawNumber = Number(expenseForm.amount.replace(/[^0-9.]/g, ""));
                            onCreateExpense({ ...expenseForm, amount: rawNumber });
                            setIsExpenseModalOpen(false);
                            setExpenseForm({ description: "", amount: "", type: "expense", status: "pending" });
                        }} className="flex-1">Submit Liability</Button>
                    </div>
                }
            >
                <div className="space-y-6">
                    <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-mutedForeground">Expense Declaration</label>
                        <Input 
                            placeholder="e.g. Utility Bills - Oct 2023" 
                            value={expenseForm.description}
                            onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })}
                        />
                    </div>
                    <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-mutedForeground">Declared Value (PHP)</label>
                        <Input 
                            type="text"
                            placeholder="₱0.00" 
                            value={expenseForm.amount}
                            onChange={(e) => setExpenseForm({ ...expenseForm, amount: formatCurrencyValue(e.target.value) })}
                        />
                    </div>
                    <GlassPanel className="p-5 border-amber-500/20 bg-amber-500/5 text-amber-500 text-xs font-bold flex gap-3">
                        <Wallet size={16} className="shrink-0" />
                        <span className="uppercase tracking-wider leading-relaxed">
                            Expense will be initially pending until authorized by administrative personnel.
                        </span>
                    </GlassPanel>
                </div>
            </RightDrawer>
		</div>
	);
}
