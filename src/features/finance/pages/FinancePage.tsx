import { useState, useMemo } from "react";
import { 
  TrendingUp, 
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  PieChart,
  BarChart3,
  Receipt,
  Truck,
  Wallet,
  TrendingDown,
  Download,
  Search,
  Filter
} from "lucide-react";
import * as Tabs from "@radix-ui/react-tabs";
import { useAppSelector, useAppDispatch } from "../../../app/store";
import { useAuth } from "../../../app/auth";
import { toast } from "sonner";

// Components
import FinanceCharts from "../components/FinanceCharts";
import PageLayout7030 from "../../../app/components/layout/PageLayout7030";
import TransactionTable from "../../../app/components/transactions/TransactionTable";
import TransactionDetailView from "../../../app/components/transactions/TransactionDetailView";
import TaxModal from "../../../app/components/transactions/TaxModal";
import ReportModal from "../../../app/components/transactions/ReportModal";
import ExpenseLedger from "../components/ExpenseLedger";
import SupplierPurchaseOrders from "../../suppliers/components/SupplierPurchaseOrders";
import PODetailDrawer from "../../suppliers/components/PODetailDrawer";
import RightDrawer from "../../../app/components/ui/RightDrawer";

// Hooks & API
import { useFinancePage } from "../hooks/useFinancePage";
import { useSuppliersPage } from "../../suppliers/hooks/useSuppliersPage";
import { useUpdatePurchaseOrderStatusMutation } from "../../suppliers/api/supplierApi";
import { useGetFinanceSummaryQuery, useGetRevenueExpenseReportQuery, useGetTransactionsQuery, Transaction as FinanceTransaction } from "../api/financeApi";
import { useGetTransactionHistoryQuery } from "../../pos/api/posApi";
import { useGetProductsQuery } from "../../inventory/api/inventoryApi";
import { setTaxConfiguration, setTaxHistory } from "../redux/financeSlice";
import { exportService } from "../../../core/services/exportService";

// Styles
import * as B from "../../../core/styles/BaseComponents.styles";
import * as S from "../../../app/components/TransactionHistory.styles"; // Reusing styles for now

// Types
import { ReportPeriod } from "../../../core/types/pos";

export default function FinancePage() {
  const [activeTab, setActiveTab] = useState("overview");
  const { user } = useAuth();
  const dispatch = useAppDispatch();
  
  // -- OVERVIEW DATA --
  const {
    revenueExpenseData,
    profitData,
    transactions: expenseTransactions,
    loading: financeLoading,
  } = useFinancePage();

  const financeStats = [
    { label: "Net Profitability", value: "₱ 1.2M", change: "+14%", trend: "up" },
    { label: "Operating Ratio", value: "62%", change: "-2%", trend: "down" },
    { label: "Cash on Hand", value: "₱ 4.8M", change: "+5%", trend: "up" },
  ];

  // -- SALES LEDGER DATA --
  const [salesPage, setSalesPage] = useState(1);
  const { data: historyData, isLoading: salesLoading } = useGetTransactionHistoryQuery({ pageNumber: salesPage, pageSize: 50 });
  const orders = historyData?.data || [];
  const { data: productsData } = useGetProductsQuery({ pageNumber: 1, pageSize: 200 });
  const products = productsData?.data || [];
  const { users: staffInformation } = useAppSelector(state => state.users);
  const { taxConfiguration, taxHistory } = useAppSelector(state => state.finance);

  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<"all" | "delivery" | "instore">("all");
  const [showReportModal, setShowReportModal] = useState(false);
  const [showTaxModal, setShowTaxModal] = useState(false);
  const [taxInput, setTaxInput] = useState(String(taxConfiguration.percentage));
  const [selectedTransactionId, setSelectedTransactionId] = useState<string | null>(null);

  // Report State
  const [reportFilterVoided, setReportFilterVoided] = useState<"all" | "voided" | "active">("all");
  const [reportFilterDelivery, setReportFilterDelivery] = useState(true);
  const [reportFilterInStore, setReportFilterInStore] = useState(true);
  const [reportDateFrom, setReportDateFrom] = useState("");
  const [reportDateTo, setReportDateTo] = useState("");

  const transactions = useMemo(() => {
    return orders.map((order) => ({
      id: order.order_id || "",
      type: order.order_type,
      date_time: order.date_time,
      cashier_id: order.cashier_id,
      total: order.total_amount,
      is_void: order.is_void,
      items: order.order_items,
      delivery_information: order.delivery_information,
    })).sort((a, b) => new Date(b.date_time).getTime() - new Date(a.date_time).getTime());
  }, [orders]);

  const selectedTransaction = useMemo(() => 
    transactions.find((item) => item.id === selectedTransactionId) ?? null
  , [transactions, selectedTransactionId]);

  const filteredTransactions = useMemo(() => transactions.filter((txn) => {
    const cashier = staffInformation.find((info) => info.staff_id === txn.cashier_id);
    const fullName = `${cashier?.information?.firstname ?? ""} ${cashier?.information?.lastname ?? ""}`.trim() || txn.cashier_id;
    const matchesSearch = txn.id.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          txn.cashier_id.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          fullName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterType === "all" || txn.type === filterType;
    return matchesSearch && matchesFilter;
  }), [filterType, searchQuery, staffInformation, transactions]);

  // -- EXPENSES DATA --
  const [selectedPOId, setSelectedPOId] = useState<string | null>(null);
  const [selectedExpense, setSelectedExpense] = useState<FinanceTransaction | null>(null);
  const { purchaseOrders } = useSuppliersPage();
  const [updatePOStatus] = useUpdatePurchaseOrderStatusMutation();
  const selectedPO = (purchaseOrders as any[]).find(po => po.po_id === selectedPOId || po.id === selectedPOId) || null;

  const expenseStats = [
    { label: "Monthly Burn", value: "₱ 425,100", icon: TrendingDown, color: "text-rose-500", bg: "bg-rose-50" },
    { label: "Active Vouchers", value: purchaseOrders.length.toString(), icon: Receipt, color: "text-amber-500", bg: "bg-amber-50" },
    { label: "Pending Payouts", value: "₱ 12,400", icon: Wallet, color: "text-slate-500", bg: "bg-slate-50" },
  ];

  // -- HANDLERS --
  const handleSaveTaxPercentage = () => {
    const nextPercentage = Number(taxInput);
    if (!Number.isFinite(nextPercentage) || nextPercentage < 0) {
      toast.error("Enter a valid tax percentage.");
      return;
    }
    const timestamp = new Date().toISOString();
    dispatch(setTaxHistory([{
      id: `TAXH-${Date.now().toString().slice(-6)}`,
      previous_percentage: taxConfiguration.percentage,
      next_percentage: nextPercentage,
      updated_at: timestamp,
      updated_by: user?.staff_id ?? "SYSTEM",
    }, ...taxHistory]));
    dispatch(setTaxConfiguration({ ...taxConfiguration, percentage: nextPercentage, updated_at: timestamp, updated_by: user?.staff_id ?? "SYSTEM" }));
    setShowTaxModal(false);
    toast.success(`Tax percentage updated to ${nextPercentage}%.`);
  };

  const exportAsPDF = async (period: ReportPeriod) => {
    try {
        const reportData = transactions; // Simplified for now
        await exportService.exportTransactionsToPDF(reportData, period, { total: 0, count: 0, nonVoided: 0 });
        toast.success(`${period} report exported successfully`);
    } catch (err) {
        toast.error("Failed to generate report");
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    try {
        await updatePOStatus({ id, status }).unwrap();
        toast.success(`Purchase Order ${id} updated to ${status}`);
    } catch (err) {
        toast.error("Failed to update status");
    }
  };

  // -- RENDER HELPERS --
  const renderOverview = () => (
    <PageLayout7030 
      tableContent={
        <div className="flex-1 flex flex-col min-h-0 bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-sm">
          <div className="p-8 border-b border-slate-50 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">Financial Pulse</h2>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1">Holistic Institutional Analytics</p>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-slate-50 rounded-xl">
                <div className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-600">LIVE FEED</span>
            </div>
          </div>
          <div className="flex-1 overflow-auto p-8 space-y-8">
            <section className="h-[400px]">
               <FinanceCharts revenueExpenseData={revenueExpenseData} profitData={profitData} />
            </section>
            <div className="grid grid-cols-2 gap-8">
                <div className="p-8 bg-slate-50 rounded-[2rem] border border-slate-100">
                    <div className="flex items-center justify-between mb-6"><h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">Revenue Distribution</h3><PieChart size={18} className="text-slate-300" /></div>
                    <div className="h-40 flex items-center justify-center text-slate-300 italic text-xs">Analysis in progress...</div>
                </div>
                <div className="p-8 bg-slate-50 rounded-[2rem] border border-slate-100">
                    <div className="flex items-center justify-between mb-6"><h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">Monthly Growth</h3><BarChart3 size={18} className="text-slate-300" /></div>
                    <div className="h-40 flex items-center justify-center text-slate-300 italic text-xs">Synthesizing data...</div>
                </div>
            </div>
          </div>
        </div>
      }
      cardContent={
        <div className="space-y-6">
           <div className="p-8 bg-emerald-900 rounded-[2.5rem] text-white shadow-xl">
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-400">Institutional Net Profit</span>
              <h3 className="text-4xl font-black mt-2">₱ 1.2M</h3>
              <div className="mt-8 p-4 bg-white/5 border border-white/10 rounded-2xl">
                  <div className="flex items-center justify-between"><span className="text-[9px] font-black uppercase text-emerald-400">Runway</span><span className="text-[9px] font-black uppercase text-white">18 MONTHS</span></div>
                  <div className="mt-2 h-1 w-full bg-white/10 rounded-full overflow-hidden"><div className="h-full bg-emerald-400 w-[85%]" /></div>
              </div>
          </div>
          <div className="grid gap-4">
            {financeStats.map((stat, i) => (
              <div key={i} className="p-6 bg-white border border-slate-100 rounded-[2rem] group hover:border-emerald-200 transition-all">
                <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">{stat.label}</span>
                <div className="flex items-end justify-between mt-1">
                  <p className="text-2xl font-black text-slate-900">{stat.value}</p>
                  <div className={`flex items-center gap-1 text-[10px] font-black ${stat.trend === 'up' ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {stat.trend === 'up' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}{stat.change}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      }
    />
  );

  const renderSalesLedger = () => (
    <div className="flex flex-col h-full gap-6">
        <div className="grid grid-cols-3 gap-6">
            <B.StatCard>
                <div className="flex-1">
                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">Total Sales</p>
                    <p className="text-2xl font-black text-slate-900">₱ 2.4M</p>
                </div>
                <div className="h-12 w-12 rounded-2xl bg-emerald-50 text-emerald-500 flex items-center justify-center"><DollarSign size={20} /></div>
            </B.StatCard>
            <B.StatCard>
                <div className="flex-1">
                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">Orders Count</p>
                    <p className="text-2xl font-black text-slate-900">{transactions.length}</p>
                </div>
                <div className="h-12 w-12 rounded-2xl bg-blue-50 text-blue-500 flex items-center justify-center"><Receipt size={20} /></div>
            </B.StatCard>
            <B.StatCard>
                <div className="flex-1">
                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">Avg Order</p>
                    <p className="text-2xl font-black text-slate-900">₱ 1,420</p>
                </div>
                <div className="h-12 w-12 rounded-2xl bg-purple-50 text-purple-500 flex items-center justify-center"><TrendingUp size={20} /></div>
            </B.StatCard>
        </div>

        <div className="flex-1 flex flex-col min-h-0 bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-sm">
            <div className="p-8 border-b border-slate-50 flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">Sales Ledger</h2>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1">Transaction Node Analysis</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="relative group/search">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within/search:text-blue-500 transition-colors" size={16} />
                        <input 
                            type="text" 
                            placeholder="Search Node ID/Cashier..." 
                            className="h-11 pl-12 pr-6 bg-slate-50 border-none rounded-2xl text-sm font-bold placeholder:text-slate-400 focus:ring-2 focus:ring-blue-100 w-64 transition-all"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <B.Button variant="outline" className="h-11 px-6 rounded-2xl" onClick={() => setShowTaxModal(true)}>
                        <Filter size={14} className="mr-2" /> Tax: {taxConfiguration.percentage}%
                    </B.Button>
                    <B.Button variant="primary" className="h-11 px-6 rounded-2xl" onClick={() => setShowReportModal(true)}>
                        <Download size={14} className="mr-2" /> Generate Report
                    </B.Button>
                </div>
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

        <RightDrawer
            isOpen={!!selectedTransactionId}
            onClose={() => setSelectedTransactionId(null)}
            title="Transaction Node Detail"
            description="Complete audit trail and itemization"
        >
            <TransactionDetailView transaction={selectedTransaction} products={products} />
        </RightDrawer>
    </div>
  );

  const renderExpenses = () => (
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

                <Tabs.Content value="ledger" className="flex-1 min-h-0 outline-none"><ExpenseLedger expenses={expenseTransactions} loading={financeLoading} onSelect={(exp) => setSelectedExpense(exp)} /></Tabs.Content>
                <Tabs.Content value="vouchers" className="flex-1 min-h-0 outline-none p-4"><SupplierPurchaseOrders orders={purchaseOrders} onSelect={setSelectedPOId} /></Tabs.Content>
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
                        <div className="flex items-center justify-between"><span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Outcome Value</span><span className="text-lg font-black text-rose-600">₱{parseFloat(selectedExpense.amount).toLocaleString()}</span></div>
                        <div className="flex items-center justify-between"><span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Timestamp</span><span className="text-[10px] font-bold text-slate-900">{new Date(selectedExpense.date).toLocaleString()}</span></div>
                    </div>
                </div>
            )}
        </RightDrawer>
    </div>
  );

  return (
    <B.PageContainer className="p-8 flex flex-col gap-8 bg-slate-50/50">
      <div className="flex items-center justify-end mb-4">
        <Tabs.Root value={activeTab} onValueChange={setActiveTab}>
            <Tabs.List className="bg-white p-1.5 rounded-2xl border border-slate-100 flex gap-1 shadow-sm">
                {[
                  { id: 'overview', label: 'Overview', icon: PieChart },
                  { id: 'sales', label: 'Sales Ledger', icon: TrendingUp },
                  { id: 'expenses', label: 'Expenses', icon: TrendingDown },
                ].map(tab => (
                    <Tabs.Trigger 
                        key={tab.id}
                        value={tab.id}
                        className="px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 data-[state=active]:bg-slate-900 data-[state=active]:text-white text-slate-400 hover:text-slate-600"
                    >
                        <tab.icon size={14} />
                        {tab.label}
                    </Tabs.Trigger>
                ))}
            </Tabs.List>
        </Tabs.Root>
      </div>

      <div className="flex-1 min-h-0">
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'sales' && renderSalesLedger()}
        {activeTab === 'expenses' && renderExpenses()}
      </div>

      <TaxModal 
        isOpen={showTaxModal}
        onClose={() => setShowTaxModal(false)}
        taxConfiguration={taxConfiguration}
        taxInput={taxInput}
        setTaxInput={setTaxInput}
        handleSave={handleSaveTaxPercentage}
        taxHistory={taxHistory}
      />

      <ReportModal 
        isOpen={showReportModal} 
        onClose={() => setShowReportModal(false)}
        reportFilterVoided={reportFilterVoided}
        setReportFilterVoided={setReportFilterVoided}
        reportFilterDelivery={reportFilterDelivery}
        setReportFilterDelivery={setReportFilterDelivery}
        reportFilterInStore={reportFilterInStore}
        setReportFilterInStore={setReportFilterInStore}
        reportDateFrom={reportDateFrom}
        setReportDateFrom={setReportDateFrom}
        reportDateTo={reportDateTo}
        setReportDateTo={setReportDateTo}
        reportTotals={{ total: 0, count: 0, nonVoided: 0 }}
        filteredReportData={transactions}
        onExport={exportAsPDF}
      />
    </B.PageContainer>
  );
}
