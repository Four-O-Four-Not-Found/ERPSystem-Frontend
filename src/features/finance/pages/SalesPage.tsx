import { useState, useMemo } from "react";
import { 
  DollarSign, 
  Receipt, 
  TrendingUp, 
  Search, 
  Filter, 
  Download 
} from "lucide-react";
import { useAppSelector, useAppDispatch } from "../../../app/store";
import { useAuth } from "../../../app/auth";
import { toast } from "sonner";

// Components
import TransactionTable from "../../../app/components/transactions/TransactionTable";
import TransactionDetailView from "../../../app/components/transactions/TransactionDetailView";
import TaxModal from "../../../app/components/transactions/TaxModal";
import ReportModal from "../../../app/components/transactions/ReportModal";
import RightDrawer from "../../../app/components/ui/RightDrawer";
import * as B from "../../../core/styles/BaseComponents.styles";

// Hooks & API
import { useGetTransactionHistoryQuery } from "../../pos/api/posApi";
import { useGetProductsQuery } from "../../inventory/api/inventoryApi";
import { setTaxConfiguration, setTaxHistory } from "../redux/financeSlice";
import { exportService } from "../../../core/services/exportService";

// Types
import { ReportPeriod } from "../../../core/types/pos";

export default function SalesPage() {
  const { user } = useAuth();
  const dispatch = useAppDispatch();
  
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

    <div className="h-full w-full p-8 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
        <div className="flex flex-col lg:flex-row h-full gap-8">
            {/* LEFT COLUMN: TABLE (70%) */}
            <div className="flex-[0_0_100%] lg:flex-[0_0_70%] flex flex-col min-h-0 bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-sm transition-all duration-500 hover:shadow-md">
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

            {/* RIGHT COLUMN: CARDS (30%) - HIDDEN ON MOBILE */}
            <div className="hidden lg:flex lg:flex-[0_0_30%] flex-col gap-6 overflow-y-auto pr-2 custom-scrollbar">
                <B.StatCard className="animate-in slide-in-from-right-8 duration-500 delay-100">
                    <div className="flex-1">
                        <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">Total Sales</p>
                        <p className="text-2xl font-black text-slate-900">₱ 2.4M</p>
                    </div>
                    <div className="h-12 w-12 rounded-2xl bg-emerald-50 text-emerald-500 flex items-center justify-center"><DollarSign size={20} /></div>
                </B.StatCard>
                
                <B.StatCard className="animate-in slide-in-from-right-8 duration-500 delay-200">
                    <div className="flex-1">
                        <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">Orders Count</p>
                        <p className="text-2xl font-black text-slate-900">{transactions.length}</p>
                    </div>
                    <div className="h-12 w-12 rounded-2xl bg-blue-50 text-blue-500 flex items-center justify-center"><Receipt size={20} /></div>
                </B.StatCard>
                
                <B.StatCard className="animate-in slide-in-from-right-8 duration-500 delay-300">
                    <div className="flex-1">
                        <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">Avg Order</p>
                        <p className="text-2xl font-black text-slate-900">₱ 1,420</p>
                    </div>
                    <div className="h-12 w-12 rounded-2xl bg-purple-50 text-purple-500 flex items-center justify-center"><TrendingUp size={20} /></div>
                </B.StatCard>

                <div className="p-8 bg-blue-900 rounded-[2.5rem] text-white shadow-xl mt-auto animate-in zoom-in-95 duration-700 delay-500">
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-400">Sales Velocity</span>
                    <h3 className="text-4xl font-black mt-2">HIGH</h3>
                    <p className="text-[10px] text-blue-200 mt-4 leading-relaxed font-bold uppercase tracking-widest">Growth trending above quarterly average by 12.4%</p>
                </div>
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
    </div>
  );
}
