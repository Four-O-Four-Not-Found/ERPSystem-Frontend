import { useMemo, useState } from "react";
import { Calendar, DollarSign, Download, FileText, Filter, Receipt, Search, Store, Truck, User, X, File, Percent } from "lucide-react";
import { useOrdersDeliveryData, useOrdersDeliveryInformationsData, useOrdersDeliveryItemsData, useOrdersInstoreData, useOrdersInstoreItemsData, useProductsData, useStaffInformationData, useTaxConfigurationData, useTaxHistoryData } from "../data/erpStore";
import { useAuth } from "../auth";
import { toast } from "sonner";

type ReportPeriod = "daily" | "weekly" | "monthly" | "yearly";

const TransactionHistory = () => {
  const { user } = useAuth();
  const [ordersInstore] = useOrdersInstoreData();
  const [ordersInstoreItems] = useOrdersInstoreItemsData();
  const [ordersDelivery] = useOrdersDeliveryData();
  const [ordersDeliveryInformations] = useOrdersDeliveryInformationsData();
  const [ordersDeliveryItems] = useOrdersDeliveryItemsData();
  const [products] = useProductsData();
  const [staffInformation] = useStaffInformationData();
  const [taxConfiguration, setTaxConfiguration] = useTaxConfigurationData();
  const [taxHistory, setTaxHistory] = useTaxHistoryData();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<"all" | "delivery" | "in-store">("all");
  const [showReportModal, setShowReportModal] = useState(false);
  const [showTaxModal, setShowTaxModal] = useState(false);
  const [taxInput, setTaxInput] = useState(String(taxConfiguration.percentage));
  const [reportFilterVoided, setReportFilterVoided] = useState<"all" | "voided" | "active">("all");
  const [reportFilterDelivery, setReportFilterDelivery] = useState(true);
  const [reportFilterInStore, setReportFilterInStore] = useState(true);
  const [reportDateFrom, setReportDateFrom] = useState("");
  const [reportDateTo, setReportDateTo] = useState("");

  const transactions = useMemo(() => {
    const instoreRows = ordersInstore.map((order) => ({
      id: order.order_instore_id,
      type: "in-store" as const,
      date_time: order.date_time,
      cashier_id: order.cashier_id,
      total: order.total,
      is_void: order.is_void,
      items: ordersInstoreItems.filter((item) => item.order_id === order.order_instore_id),
      delivery_information: null,
    }));
    const deliveryRows = ordersDelivery.map((order) => ({
      id: order.order_delivery_id,
      type: "delivery" as const,
      date_time: order.date_time,
      cashier_id: order.cashier_id,
      total: order.total,
      is_void: order.is_void,
      items: ordersDeliveryItems.filter((item) => item.order_id === order.order_delivery_id),
      delivery_information: ordersDeliveryInformations.find((info) => info.order_delivery_id === order.order_delivery_id) ?? null,
    }));
    return [...instoreRows, ...deliveryRows].sort((a, b) => new Date(b.date_time).getTime() - new Date(a.date_time).getTime());
  }, [ordersDelivery, ordersDeliveryInformations, ordersDeliveryItems, ordersInstore, ordersInstoreItems]);

  const [selectedTransactionId, setSelectedTransactionId] = useState<string | null>(transactions[0]?.id ?? null);
  const selectedTransaction = transactions.find((item) => item.id === selectedTransactionId) ?? null;

  const filteredTransactions = useMemo(() => transactions.filter((txn) => {
    const cashier = staffInformation.find((info) => info.staff_id === txn.cashier_id);
    const matchesSearch = txn.id.toLowerCase().includes(searchQuery.toLowerCase()) || txn.cashier_id.toLowerCase().includes(searchQuery.toLowerCase()) || `${cashier?.firstname ?? ""} ${cashier?.lastname ?? ""}`.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterType === "all" || txn.type === filterType;
    return matchesSearch && matchesFilter;
  }), [filterType, searchQuery, staffInformation, transactions]);

  const completedTransactions = transactions.filter((txn) => !txn.is_void);
  const totalRevenue = completedTransactions.reduce((sum, txn) => sum + txn.total, 0);
  const totalOrders = completedTransactions.length;
  const deliveryOrders = completedTransactions.filter((txn) => txn.type === "delivery").length;

  const getFilteredTransactions = () => {
    let filtered = transactions;

    // Apply void filter
    if (reportFilterVoided === "voided") {
      filtered = filtered.filter((txn) => txn.is_void);
    } else if (reportFilterVoided === "active") {
      filtered = filtered.filter((txn) => !txn.is_void);
    }

    // Apply order type filter
    const typeFilters: ("delivery" | "in-store")[] = [];
    if (reportFilterDelivery) typeFilters.push("delivery");
    if (reportFilterInStore) typeFilters.push("in-store");
    filtered = filtered.filter((txn) => typeFilters.includes(txn.type));

    // Apply date range filter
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
    transactions,
    reportFilterVoided,
    reportFilterDelivery,
    reportFilterInStore,
    reportDateFrom,
    reportDateTo,
  ]);

  const reportTotals = useMemo(() => {
    const total = filteredReportData.reduce((sum, txn) => sum + txn.total, 0);
    const nonVoided = filteredReportData.filter((txn) => !txn.is_void).length;
    return { total, count: filteredReportData.length, nonVoided };
  }, [filteredReportData]);

  const taxHistoryWithNames = useMemo(() => taxHistory.map((entry) => {
    const staff = staffInformation.find((info) => info.staff_id === entry.updated_by);
    return {
      ...entry,
      updatedByName: staff ? `${staff.firstname} ${staff.lastname}` : entry.updated_by,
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
    setTaxHistory((current) => [{
      id: `TAXH-${Date.now().toString().slice(-6)}`,
      previous_percentage: taxConfiguration.percentage,
      next_percentage: nextPercentage,
      updated_at: timestamp,
      updated_by: user?.staff_id ?? "STF-ADMIN-001",
    }, ...current]);
    setTaxConfiguration({
      tax_configuration_id: taxConfiguration.tax_configuration_id,
      percentage: nextPercentage,
      updated_at: timestamp,
      updated_by: user?.staff_id ?? "STF-ADMIN-001",
    });
    setShowTaxModal(false);
    toast.success(`Tax percentage updated to ${nextPercentage}%.`);
  };

  const exportAsPDF = (period: ReportPeriod) => {
    const buckets = new Map<string, { label: string; total: number; orders: number }>();
    const formatLabel = (value: string) => {
      const date = new Date(value);
      if (period === "daily") return date.toISOString().slice(0, 10);
      if (period === "weekly") return `Week of ${new Date(date.setDate(date.getDate() - date.getDay())).toISOString().slice(0, 10)}`;
      if (period === "monthly") return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      return String(date.getFullYear());
    };
    filteredReportData.forEach((transaction) => {
      const label = formatLabel(transaction.date_time);
      const current = buckets.get(label) ?? { label, total: 0, orders: 0 };
      current.total += transaction.total;
      current.orders += 1;
      buckets.set(label, current);
    });

    const rows = Array.from(buckets.values())
      .sort((a, b) => a.label.localeCompare(b.label))
      .map((row) => [
        row.label,
        (row.total / 100).toFixed(2),
        String(row.orders),
        ((row.total / row.orders) / 100).toFixed(2),
      ]);

    const pdfContent = `
TRANSACTIONS REPORT - ${period.toUpperCase()}
Generated: ${new Date().toLocaleString()}

FILTERS APPLIED:
- Void Status: ${reportFilterVoided}
- Order Types: ${[reportFilterDelivery && "Delivery", reportFilterInStore && "In-Store"].filter(Boolean).join(", ")}
- Date Range: ${reportDateFrom || "Any"} to ${reportDateTo || "Any"}

SUMMARY:
- Total Transactions: ${filteredReportData.length}
- Non-Voided Orders: ${reportTotals.nonVoided}
- Total Amount: ${(reportTotals.total / 100).toFixed(2)}

${period.toUpperCase()} BREAKDOWN:
Period,Total,Orders,Average Order
${rows.map((row) => row.join(",")).join("\n")}
    `;

    const element = document.createElement("iframe");
    element.setAttribute("srcdoc", `<pre>${pdfContent}</pre>`);
    element.setAttribute("style", "display:none");
    document.body.appendChild(element);
    setTimeout(() => {
      element.contentWindow?.print();
    }, 250);
  };

  return (
    <div className="px-3 py-6 space-y-6 sm:px-4 lg:px-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="bg-white rounded-lg p-5 border border-gray-200"><div className="flex items-start justify-between"><div><p className="text-sm text-gray-600">orders total</p><p className="text-2xl font-semibold text-gray-900 mt-2">{(totalRevenue / 100).toFixed(2)}</p></div><div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center"><DollarSign size={20} className="text-green-600" /></div></div></div>
        <div className="bg-white rounded-lg p-5 border border-gray-200"><div className="flex items-start justify-between"><div><p className="text-sm text-gray-600">non-void orders</p><p className="text-2xl font-semibold text-gray-900 mt-2">{totalOrders}</p></div><div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center"><Receipt size={20} className="text-blue-600" /></div></div></div>
        <div className="bg-white rounded-lg p-5 border border-gray-200"><div className="flex items-start justify-between"><div><p className="text-sm text-gray-600">delivery orders</p><p className="text-2xl font-semibold text-gray-900 mt-2">{deliveryOrders}</p></div><div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center"><Truck size={20} className="text-indigo-600" /></div></div></div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-4"><div className="flex items-center gap-4"><div className="flex-1 relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} /><input type="text" placeholder="Search by order id or cashier_id..." value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" /></div><div className="flex items-center gap-2"><Filter size={18} className="text-gray-500" /><select value={filterType} onChange={(event) => setFilterType(event.target.value as typeof filterType)} className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"><option value="all">All Orders</option><option value="in-store">orders_instore</option><option value="delivery">orders_delivery</option></select><button onClick={() => { setTaxInput(String(taxConfiguration.percentage)); setShowTaxModal(true); }} className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-100"><Percent size={16} />Tax Percentage</button></div></div></div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">{filteredTransactions.map((transaction) => { const cashier = staffInformation.find((info) => info.staff_id === transaction.cashier_id); return <button key={transaction.id} onClick={() => setSelectedTransactionId(transaction.id)} className={`w-full text-left bg-white rounded-lg p-5 border transition-all ${selectedTransactionId === transaction.id ? "border-blue-500 shadow-md" : "border-gray-200 hover:border-gray-300"}`}><div className="flex items-start justify-between mb-3"><div><div className="flex items-center gap-3"><span className="font-mono font-semibold text-gray-900">{transaction.id}</span><span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded ${transaction.type === "delivery" ? "bg-blue-50 text-blue-700" : "bg-green-50 text-green-700"}`}>{transaction.type === "delivery" ? <Truck size={12} /> : <Store size={12} />}{transaction.type}</span><span className={`inline-flex rounded px-2 py-1 text-xs font-medium ${transaction.is_void ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"}`}>{transaction.is_void ? "void" : "active"}</span></div><div className="flex items-center gap-1 text-sm text-gray-500 mt-2"><Calendar size={12} /><span>{new Date(transaction.date_time).toLocaleString()}</span></div><div className="flex items-center gap-1 text-sm text-gray-600 mt-1"><User size={12} /><span>{cashier ? `${cashier.firstname} ${cashier.lastname}` : transaction.cashier_id}</span></div></div><div className="text-right"><div className="text-xl font-bold text-gray-900">{(transaction.total / 100).toFixed(2)}</div><div className="text-xs text-gray-500 mt-1">{transaction.items.length} rows</div></div></div></button>; })}</div>
        <div className="lg:sticky lg:top-6">{selectedTransaction ? <div className="bg-white rounded-lg border border-gray-200 p-6"><div className="flex items-center justify-between gap-3 mb-4"><h3 className="font-semibold text-gray-900">Transaction Details</h3></div><div className="space-y-4"><div className="pb-4 border-b border-gray-200 grid grid-cols-2 gap-3 text-sm"><div className="text-gray-600">{selectedTransaction.type === "delivery" ? "order_delivery_id" : "order_instore_id"}:</div><div className="font-mono font-medium text-gray-900">{selectedTransaction.id}</div><div className="text-gray-600">date_time:</div><div className="font-medium text-gray-900">{new Date(selectedTransaction.date_time).toLocaleString()}</div><div className="text-gray-600">cashier_id:</div><div className="font-medium text-gray-900">{selectedTransaction.cashier_id}</div><div className="text-gray-600">is_void:</div><div className={selectedTransaction.is_void ? "font-medium text-red-700" : "font-medium text-emerald-700"}>{String(selectedTransaction.is_void)}</div></div>{selectedTransaction.delivery_information && <div className="rounded-lg bg-blue-50 p-4 text-sm"><div className="font-medium text-gray-900 mb-3">orders_delivery_informations</div><div className="grid grid-cols-2 gap-2"><div className="text-gray-600">recipient:</div><div className="font-medium text-gray-900">{selectedTransaction.delivery_information.recipient}</div><div className="text-gray-600">phone:</div><div className="font-medium text-gray-900">{selectedTransaction.delivery_information.phone}</div><div className="text-gray-600">location:</div><div className="font-medium text-gray-900">{selectedTransaction.delivery_information.location}</div><div className="text-gray-600">distance:</div><div className="font-medium text-gray-900">{selectedTransaction.delivery_information.distance}</div><div className="text-gray-600">delivery_fee:</div><div className="font-medium text-gray-900">{(selectedTransaction.delivery_information.delivery_fee / 100).toFixed(2)}</div><div className="text-gray-600">driver:</div><div className="font-medium text-gray-900">{selectedTransaction.delivery_information.driver}</div></div></div>}<div><h4 className="font-medium text-gray-900 mb-3">Items</h4><div className="space-y-3">{selectedTransaction.items.map((item) => { const product = products.find((productRow) => productRow.product_id === item.product_id); return <div key={`${item.item_id}-${item.product_id}`} className="flex justify-between text-sm"><div className="flex-1"><div className="font-medium text-gray-900">{product?.product_name ?? "Unknown product"}</div><div className="text-xs text-gray-500">item_id {item.item_id} • product_id {item.product_id}</div></div><div className="font-medium text-gray-900">{product ? (product.price / 100).toFixed(2) : "-"}</div></div>; })}</div></div><div className="pt-4 border-t border-gray-200 space-y-2 text-sm"><div className="flex justify-between pt-2 border-t border-gray-200"><span className="font-semibold text-gray-900">total</span><span className="text-xl font-bold text-gray-900">{(selectedTransaction.total / 100).toFixed(2)}</span></div></div></div></div> : <div className="bg-white rounded-lg border border-gray-200 p-12 text-center text-gray-500">Select a transaction to view details</div>}</div>
      </div>

      <button onClick={() => setShowReportModal(true)} className="fixed bottom-8 right-8 flex items-center gap-2 px-5 py-3 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 hover:shadow-xl transition-all"><FileText size={20} /><span className="font-medium">Create Report</span></button>

      {showTaxModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Tax Percentage</h3>
                <p className="mt-1 text-sm text-gray-500">Updating this percentage changes the sales tax used on the cashier side.</p>
              </div>
              <button onClick={() => setShowTaxModal(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-[20rem_minmax(0,1fr)] gap-6 flex-1 overflow-hidden">
              <div className="space-y-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
                  <div className="text-xs uppercase tracking-[0.18em] text-emerald-700">Current Tax</div>
                  <div className="mt-2 text-3xl font-bold text-gray-900">{taxConfiguration.percentage}%</div>
                  <div className="mt-2 text-xs text-gray-600">Updated {new Date(taxConfiguration.updated_at).toLocaleString()}</div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">New Tax Percentage</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={taxInput}
                    onChange={(event) => setTaxInput(event.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter tax percentage"
                  />
                </div>

                <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
                  Cashier sales tax preview: {Number(taxInput || "0") || 0}%
                </div>

                <div className="flex gap-3 pt-2">
                  <button onClick={() => setShowTaxModal(false)} className="flex-1 rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200">Cancel</button>
                  <button onClick={handleSaveTaxPercentage} className="flex-1 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700">Save Tax</button>
                </div>
              </div>

              <div className="overflow-y-auto rounded-lg border border-gray-200">
                <div className="border-b border-gray-200 p-4">
                  <h4 className="font-medium text-gray-900">Tax Change History</h4>
                  <p className="mt-1 text-sm text-gray-500">Every tax update is saved here.</p>
                </div>
                <div className="p-4 space-y-3">
                  {taxHistoryWithNames.map((entry) => (
                    <div key={entry.id} className="rounded-lg border border-gray-200 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{entry.previous_percentage}% to {entry.next_percentage}%</div>
                          <div className="text-xs text-gray-500 mt-1">{new Date(entry.updated_at).toLocaleString()}</div>
                        </div>
                        <span className="rounded-full bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700">Tax Update</span>
                      </div>
                      <div className="mt-3 text-sm text-gray-600">Updated by {entry.updatedByName}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {showReportModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Export Transactions Report</h3>
              <button onClick={() => setShowReportModal(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1 overflow-hidden">
              {/* LEFT: Filters */}
              <div className="space-y-5 overflow-y-auto pb-4">
                <h4 className="font-medium text-gray-900 mb-4">Filter Options</h4>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Void Status</label>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2">
                      <input type="radio" name="voided" value="all" checked={reportFilterVoided === "all"} onChange={(e) => setReportFilterVoided(e.target.value as typeof reportFilterVoided)} className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                      <span className="text-sm text-gray-700">All Orders</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input type="radio" name="voided" value="active" checked={reportFilterVoided === "active"} onChange={(e) => setReportFilterVoided(e.target.value as typeof reportFilterVoided)} className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                      <span className="text-sm text-gray-700">Active Only</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input type="radio" name="voided" value="voided" checked={reportFilterVoided === "voided"} onChange={(e) => setReportFilterVoided(e.target.value as typeof reportFilterVoided)} className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                      <span className="text-sm text-gray-700">Voided Only</span>
                    </label>
                  </div>
                </div>

                <div className="border-t border-gray-200 pt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-3">Order Type</label>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2">
                      <input type="checkbox" checked={reportFilterDelivery} onChange={(e) => setReportFilterDelivery(e.target.checked)} className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 h-4 w-4" />
                      <span className="text-sm text-gray-700">Delivery Orders</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input type="checkbox" checked={reportFilterInStore} onChange={(e) => setReportFilterInStore(e.target.checked)} className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 h-4 w-4" />
                      <span className="text-sm text-gray-700">In-Store Orders</span>
                    </label>
                  </div>
                </div>

                <div className="border-t border-gray-200 pt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-3">Date Range</label>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">From Date</label>
                      <input type="date" value={reportDateFrom} onChange={(e) => setReportDateFrom(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">To Date</label>
                      <input type="date" value={reportDateTo} onChange={(e) => setReportDateTo(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm" />
                    </div>
                  </div>
                </div>
              </div>

              {/* RIGHT: Preview & Export */}
              <div className="overflow-y-auto">
                <h4 className="font-medium text-gray-900 mb-3">Preview & Export</h4>

                <div className="bg-gray-50 rounded-lg p-4 mb-4">
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="bg-white rounded p-3 text-center border border-gray-200">
                      <div className="text-xs text-gray-600">Total Transactions</div>
                      <div className="text-xl font-bold text-gray-900 mt-1">{reportTotals.count}</div>
                    </div>
                    <div className="bg-white rounded p-3 text-center border border-gray-200">
                      <div className="text-xs text-gray-600">Active Orders</div>
                      <div className="text-xl font-bold text-gray-900 mt-1">{reportTotals.nonVoided}</div>
                    </div>
                    <div className="bg-white rounded p-3 text-center border border-gray-200">
                      <div className="text-xs text-gray-600">Total Amount</div>
                      <div className="text-xl font-bold text-gray-900 mt-1">{(reportTotals.total / 100).toFixed(2)}</div>
                    </div>
                  </div>

                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    <div className="text-xs text-gray-600 font-medium mb-2">Recent Transactions</div>
                    {filteredReportData.slice(0, 8).map((txn) => (
                      <div key={txn.id} className="bg-white p-2 rounded border border-gray-200 text-xs flex justify-between items-center">
                        <div>
                          <span className="font-mono font-semibold text-gray-900">{txn.id}</span>
                          <span className={`ml-2 px-2 py-0.5 rounded text-xs ${txn.type === "delivery" ? "bg-blue-50 text-blue-700" : "bg-green-50 text-green-700"}`}>{txn.type}</span>
                          {txn.is_void && <span className="ml-1 px-2 py-0.5 rounded text-xs bg-red-50 text-red-700">void</span>}
                        </div>
                        <div className="font-semibold text-gray-900">{(txn.total / 100).toFixed(2)}</div>
                      </div>
                    ))}
                    {filteredReportData.length === 0 && (
                      <div className="text-center text-gray-500 py-4">No transactions match your filters</div>
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  <button onClick={() => exportAsPDF("daily")} className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all group text-sm font-medium">
                    <File size={16} />
                    <span>Export PDF</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TransactionHistory;
