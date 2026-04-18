import { useState, useMemo } from "react";
import { DollarSign, FileText, Receipt, Truck } from "lucide-react";
import { useAppSelector, useAppDispatch } from "../store";
import { useGetTransactionHistoryQuery } from "../../features/pos/api/posApi";
import { useGetProductsQuery } from "../../features/inventory/api/inventoryApi";
import { setTaxConfiguration, setTaxHistory } from "../../features/finance/redux/financeSlice";
import { useAuth } from "../auth";
import { toast } from "sonner";
import { exportService } from "../../core/services/exportService";
import * as S from "./TransactionHistory.styles";
import * as B from "../../core/styles/BaseComponents.styles";
import TransactionFilters from "./transactions/TransactionFilters";
import TransactionTable from "./transactions/TransactionTable";
import TransactionDetailView from "./transactions/TransactionDetailView";
import TaxModal from "./transactions/TaxModal";
import ReportModal from "./transactions/ReportModal";

import { ReportPeriod } from "../../core/types/pos";

const TransactionHistory = () => {
  const { user } = useAuth();
  const dispatch = useAppDispatch();
  
  const [currentPage, setCurrentPage] = useState(1);
  const { data: historyData, isLoading } = useGetTransactionHistoryQuery({ pageNumber: currentPage, pageSize: 50 });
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

  const [selectedTransactionId, setSelectedTransactionId] = useState<string | null>(transactions[0]?.id || null);

  const selectedTransaction = useMemo(() => {
    return transactions.find((item) => item.id === selectedTransactionId) ?? null;
  }, [transactions, selectedTransactionId]);

  const filteredTransactions = useMemo(() => transactions.filter((txn) => {
    const cashier = staffInformation.find((info) => info.staff_id === txn.cashier_id);
    const firstName = cashier?.information?.firstname ?? "";
    const lastName = cashier?.information?.lastname ?? "";
    const fullName = `${firstName} ${lastName}`.trim() || txn.cashier_id;

    const matchesSearch = 
      (txn.id ?? "").toLowerCase().includes(searchQuery.toLowerCase()) || 
      txn.cashier_id.toLowerCase().includes(searchQuery.toLowerCase()) || 
      fullName.toLowerCase().includes(searchQuery.toLowerCase());
      
    const matchesFilter = filterType === "all" || txn.type === filterType;
    return matchesSearch && matchesFilter;
  }), [filterType, searchQuery, staffInformation, transactions]);

  const completedTransactions = transactions.filter((txn) => !txn.is_void);
  const totalRevenue = completedTransactions.reduce((sum, txn) => sum + txn.total, 0);
  const totalOrders = completedTransactions.length;
  const deliveryOrders = completedTransactions.filter((txn) => txn.type === "delivery").length;

  const getFilteredTransactions = () => {
    let filtered = transactions;
    if (reportFilterVoided === "voided") filtered = filtered.filter((txn) => txn.is_void);
    else if (reportFilterVoided === "active") filtered = filtered.filter((txn) => !txn.is_void);

    const typeFilters: string[] = [];
    if (reportFilterDelivery) typeFilters.push("delivery");
    if (reportFilterInStore) typeFilters.push("instore");
    filtered = filtered.filter((txn) => typeFilters.includes(txn.type));

    if (reportDateFrom) {
      const fromDate = new Date(reportDateFrom).getTime();
      filtered = filtered.filter((txn) => new Date(txn.date_time).getTime() >= fromDate);
    }
    if (reportDateTo) {
      const toDate = new Date(reportDateTo);
      toDate.setHours(23, 59, 59, 999);
      filtered = filtered.filter((txn) => new Date(txn.date_time).getTime() <= toDate.getTime());
    }
    return filtered;
  };

  const filteredReportData = useMemo(() => getFilteredTransactions(), [
    transactions, reportFilterVoided, reportFilterDelivery, reportFilterInStore, reportDateFrom, reportDateTo
  ]);

  const reportTotals = useMemo(() => {
    const total = filteredReportData.reduce((sum, txn) => sum + txn.total, 0);
    const nonVoided = filteredReportData.filter((txn) => !txn.is_void).length;
    return { total, count: filteredReportData.length, nonVoided };
  }, [filteredReportData]);

  const taxHistoryWithNames = useMemo(() => taxHistory.map((entry) => {
    const staff = staffInformation.find((info) => info.staff_id === entry.updated_by);
    const firstName = staff?.information?.firstname ?? "";
    const lastName = staff?.information?.lastname ?? "";
    const fullName = `${firstName} ${lastName}`.trim() || entry.updated_by;

    return {
      ...entry,
      updatedByName: fullName,
    };
  }).sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()), [staffInformation, taxHistory]);

  const handleSaveTaxPercentage = () => {
    const nextPercentage = Number(taxInput);
    if (!Number.isFinite(nextPercentage) || nextPercentage < 0) {
      toast.error("Enter a valid tax percentage.");
      return;
    }
    if (nextPercentage === taxConfiguration.percentage) {
      setShowTaxModal(false);
      return;
    }
    const timestamp = new Date().toISOString();
    const historyEntry = {
      id: `TAXH-${Date.now().toString().slice(-6)}`,
      previous_percentage: taxConfiguration.percentage,
      next_percentage: nextPercentage,
      updated_at: timestamp,
      updated_by: user?.staff_id ?? "STF-ADMIN-001",
    };
    dispatch(setTaxHistory([historyEntry, ...taxHistory]));
    dispatch(setTaxConfiguration({
      tax_configuration_id: taxConfiguration.tax_configuration_id,
      percentage: nextPercentage,
      updated_at: timestamp,
      updated_by: user?.staff_id ?? "STF-ADMIN-001",
    }));
    setShowTaxModal(false);
    toast.success(`Tax percentage updated to ${nextPercentage}%.`);
  };

  const exportAsPDF = async (period: ReportPeriod) => {
    try {
      await exportService.exportTransactionsToPDF(filteredReportData, period, reportTotals);
      toast.success(`${period} report exported successfully`);
    } catch (err) {
      toast.error("Failed to generate report");
    }
  };

  return (
    <B.PageContainer>
      <B.PageHeader>
        <h1>Records Ledger</h1>
      </B.PageHeader>

      <B.Grid columns={{ default: 1, md: 3 }} gap="1rem">
        <B.StatCard>
          <div className="flex-1">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">orders total</p>
            <p className="text-xl font-black text-slate-900">₱ {(totalRevenue / 100).toFixed(2)}</p>
          </div>
          <div className="icon-wrapper bg-green-50 h-10 w-10">
            <DollarSign size={18} className="text-green-600" />
          </div>
        </B.StatCard>
        <B.StatCard>
          <div className="flex-1">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">non-void orders</p>
            <p className="text-xl font-black text-slate-900">{totalOrders}</p>
          </div>
          <div className="icon-wrapper bg-blue-50 h-10 w-10">
            <Receipt size={18} className="text-blue-600" />
          </div>
        </B.StatCard>
        <B.StatCard>
          <div className="flex-1">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">delivery orders</p>
            <p className="text-xl font-black text-slate-900">{deliveryOrders}</p>
          </div>
          <div className="icon-wrapper bg-indigo-50 h-10 w-10">
            <Truck size={18} className="text-indigo-600" />
          </div>
        </B.StatCard>
      </B.Grid>

      <S.HistoryGrid>
        <TransactionTable 
          transactions={filteredTransactions}
          selectedId={selectedTransactionId}
          onSelect={setSelectedTransactionId}
          staffInformation={staffInformation}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          filterType={filterType}
          setFilterType={setFilterType as any}
          onOpenTaxModal={() => { setTaxInput(String(taxConfiguration.percentage)); setShowTaxModal(true); }}
        />
        <S.StickySidebar>
          <TransactionDetailView 
            transaction={selectedTransaction}
            products={products}
          />
        </S.StickySidebar>
      </S.HistoryGrid>

      <S.FloatingButton onClick={() => setShowReportModal(true)}>
        <FileText size={20} />
        <span>Create Report</span>
      </S.FloatingButton>

      <TaxModal 
        isOpen={showTaxModal}
        onClose={() => setShowTaxModal(false)}
        taxConfiguration={taxConfiguration}
        taxInput={taxInput}
        setTaxInput={setTaxInput}
        handleSave={handleSaveTaxPercentage}
        taxHistory={taxHistoryWithNames}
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
        reportTotals={reportTotals}
        filteredReportData={filteredReportData}
        onExport={exportAsPDF}
      />
    </B.PageContainer>
  );
};

export default TransactionHistory;
