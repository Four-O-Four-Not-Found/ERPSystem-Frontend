import { useState } from "react";
import { 
  TrendingDown, 
  Receipt, 
  Wallet 
} from "lucide-react";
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

export default function ExpensesPage() {
  // -- DATA --
  const {
    transactions: expenseTransactions,
    loading: financeLoading,
  } = useFinancePage();

  const { purchaseOrders } = useSuppliersPage();
  const [updatePOStatus] = useUpdatePurchaseOrderStatusMutation();

  // -- STATE --
  const [selectedPOId, setSelectedPOId] = useState<string | null>(null);
  const [selectedExpense, setSelectedExpense] = useState<FinanceTransaction | null>(null);

  const selectedPO = (purchaseOrders as any[]).find(po => po.po_id === selectedPOId || po.id === selectedPOId) || null;

  const expenseStats = [
    { label: "Monthly Burn", value: "₱ 425,100", icon: TrendingDown, color: "text-rose-500", bg: "bg-rose-50" },
    { label: "Active Vouchers", value: purchaseOrders.length.toString(), icon: Receipt, color: "text-amber-500", bg: "bg-amber-50" },
    { label: "Pending Payouts", value: "₱ 12,400", icon: Wallet, color: "text-slate-500", bg: "bg-slate-50" },
  ];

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
    <div className="flex flex-col h-full gap-6">
        <div className="grid grid-cols-3 gap-6">
            {expenseStats.map((stat, i) => (
                <B.StatCard key={i}>
                    <div className="flex-1">
                        <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">{stat.label}</p>
                        <p className="text-2xl font-black text-slate-900">{stat.value}</p>
                    </div>
                    <div className={`h-12 w-12 rounded-2xl ${stat.bg} ${stat.color} flex items-center justify-center`}><stat.icon size={20} /></div>
                </B.StatCard>
            ))}
        </div>

        <div className="flex-1 flex flex-col min-h-0 bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-sm">
            <div className="p-8 border-b border-slate-50 flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">Expense Register</h2>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1">Operational Outcome & Procurement Log</p>
                </div>
            </div>
            
            <Tabs.Root defaultValue="ledger" className="flex-1 flex flex-col min-h-0">
                <Tabs.List className="px-8 border-b border-slate-50 flex gap-8">
                    {["ledger", "vouchers"].map(tab => (
                        <Tabs.Trigger 
                            key={tab}
                            value={tab} 
                            className="py-4 text-[10px] font-black uppercase tracking-widest transition-all data-[state=active]:text-blue-600 data-[state=active]:border-b-2 data-[state=active]:border-blue-600 text-slate-400"
                        >
                            {tab === 'ledger' ? 'Operating Ledger' : 'Voucher History'}
                        </Tabs.Trigger>
                    ))}
                </Tabs.List>

                <Tabs.Content value="ledger" className="flex-1 min-h-0 outline-none">
                    <ExpenseLedger expenses={expenseTransactions} loading={financeLoading} onSelect={(exp) => setSelectedExpense(exp)} />
                </Tabs.Content>
                <Tabs.Content value="vouchers" className="flex-1 min-h-0 outline-none p-4">
                    <SupplierPurchaseOrders orders={purchaseOrders} onSelect={setSelectedPOId} />
                </Tabs.Content>
            </Tabs.Root>
        </div>

        <PODetailDrawer 
            isOpen={!!selectedPOId} 
            onClose={() => setSelectedPOId(null)} 
            order={selectedPO}
            onStatusChange={handleStatusChange}
        />
        
        <RightDrawer isOpen={!!selectedExpense} onClose={() => setSelectedExpense(null)} title="Expense Verification" description="Operational outcome analysis">
            {selectedExpense && (
                <div className="space-y-8">
                    <div className="flex flex-col items-center text-center p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100">
                        <div className="h-20 w-20 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-rose-500 mb-6"><Receipt size={32} /></div>
                        <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">{selectedExpense.description}</h3>
                    </div>
                    <div className="p-6 bg-white border border-slate-100 rounded-3xl space-y-4">
                        <div className="flex items-center justify-between">
                            <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Outcome Value</span>
                            <span className="text-lg font-black text-rose-600">₱{parseFloat(selectedExpense.amount).toLocaleString()}</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Timestamp</span>
                            <span className="text-[10px] font-bold text-slate-900">{new Date(selectedExpense.date).toLocaleString()}</span>
                        </div>
                    </div>
                </div>
            )}
        </RightDrawer>
    </div>
  );
}
