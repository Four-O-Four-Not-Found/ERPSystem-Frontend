import { useState } from "react";
import { Search, Truck, Store, User, Calendar, DollarSign, Filter, FileText, X } from "lucide-react";

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  sku: string;
}

interface DeliveryDetails {
  driverName: string;
  location: string;
  landmark: string;
  recipient: string;
  phone: string;
  preferredTime: string;
  distance: number;
  deliveryFee: number;
  coordinates?: { lat: number; lng: number };
}

interface CompletedOrder {
  orderId: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  total: number;
  orderType: "delivery" | "in-store";
  deliveryDetails?: DeliveryDetails;
  timestamp: string;
  cashierName: string;
}

const TransactionHistory = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<"all" | "delivery" | "in-store">("all");
  const [selectedTransaction, setSelectedTransaction] = useState<CompletedOrder | null>(null);
  const [showReportModal, setShowReportModal] = useState(false);

  const transactions: CompletedOrder[] = [
    {
      orderId: "ORD-000123",
      items: [
        { id: "1", name: "Cordless Drill", price: 89.99, quantity: 2, sku: "HW-1001" },
        { id: "4", name: "Safety Goggles", price: 12.99, quantity: 5, sku: "HW-1004" },
      ],
      subtotal: 244.93,
      tax: 19.59,
      total: 264.52,
      orderType: "in-store",
      timestamp: "4/11/2026, 9:45:23 AM",
      cashierName: "Maria Garcia",
    },
    {
      orderId: "ORD-000124",
      items: [
        { id: "8", name: "Circular Saw", price: 124.99, quantity: 1, sku: "HW-1008" },
        { id: "10", name: "Work Gloves", price: 8.99, quantity: 3, sku: "HW-1010" },
      ],
      subtotal: 151.96,
      tax: 12.16,
      total: 164.12,
      orderType: "delivery",
      deliveryDetails: {
        driverName: "John Doe",
        location: "123 Main St, Cityville",
        landmark: "Near Central Park",
        recipient: "Jane Smith",
        phone: "+1 (555) 987-6543",
        preferredTime: "2026-04-11T14:00",
        distance: 8.5,
        deliveryFee: 127.50,
      },
      timestamp: "4/11/2026, 10:22:15 AM",
      cashierName: "John Smith",
    },
    {
      orderId: "ORD-000125",
      items: [
        { id: "3", name: "Screwdriver Kit", price: 34.50, quantity: 1, sku: "HW-1003" },
      ],
      subtotal: 34.50,
      tax: 2.76,
      total: 37.26,
      orderType: "in-store",
      timestamp: "4/11/2026, 11:05:48 AM",
      cashierName: "Maria Garcia",
    },
    {
      orderId: "ORD-000126",
      items: [
        { id: "2", name: "Hammer Set", price: 24.99, quantity: 3, sku: "HW-1002" },
        { id: "9", name: "Measuring Tape", price: 15.50, quantity: 2, sku: "HW-1009" },
      ],
      subtotal: 105.97,
      tax: 8.48,
      total: 114.45,
      orderType: "in-store",
      timestamp: "4/11/2026, 11:30:12 AM",
      cashierName: "Maria Garcia",
    },
    {
      orderId: "ORD-000127",
      items: [
        { id: "7", name: "Pipe Wrench", price: 32.99, quantity: 1, sku: "HW-1007" },
        { id: "5", name: "Bolts M12 (100pk)", price: 45.00, quantity: 2, sku: "HW-1005" },
      ],
      subtotal: 122.99,
      tax: 9.84,
      total: 132.83,
      orderType: "delivery",
      deliveryDetails: {
        driverName: "Mike Johnson",
        location: "456 Oak Avenue, Springfield",
        landmark: "Next to Blue Cafe",
        recipient: "Robert Brown",
        phone: "+1 (555) 234-5678",
        preferredTime: "2026-04-11T16:30",
        distance: 5.2,
        deliveryFee: 78.00,
      },
      timestamp: "4/11/2026, 12:15:45 PM",
      cashierName: "John Smith",
    },
  ];

  const filteredTransactions = transactions.filter((txn) => {
    const matchesSearch =
      txn.orderId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      txn.cashierName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      txn.items.some((item) => item.name.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesFilter = filterType === "all" || txn.orderType === filterType;
    return matchesSearch && matchesFilter;
  });

  const totalRevenue = transactions.reduce((sum, txn) => sum + txn.total, 0);
  const totalOrders = transactions.length;
  const deliveryOrders = transactions.filter((txn) => txn.orderType === "delivery").length;

  // Sales report data based on period
  const dailySalesData = [
    { day: "Mon", sales: 1240.50, orders: 8 },
    { day: "Tue", sales: 1580.30, orders: 11 },
    { day: "Wed", sales: 890.75, orders: 6 },
    { day: "Thu", sales: 2100.20, orders: 14 },
    { day: "Fri", sales: 2450.80, orders: 16 },
    { day: "Sat", sales: 3120.40, orders: 22 },
    { day: "Sun", sales: 1680.90, orders: 12 },
  ];

  const weeklySalesData = [
    { week: "Week 1", sales: 8420.50, orders: 58 },
    { week: "Week 2", sales: 9150.30, orders: 64 },
    { week: "Week 3", sales: 7890.75, orders: 52 },
    { week: "Week 4", sales: 10200.20, orders: 71 },
  ];

  const monthlySalesData = [
    { month: "Jan", sales: 32400.50, orders: 220 },
    { month: "Feb", sales: 28900.30, orders: 198 },
    { month: "Mar", sales: 35200.75, orders: 245 },
    { month: "Apr", sales: 38500.20, orders: 267 },
    { month: "May", sales: 31800.80, orders: 215 },
    { month: "Jun", sales: 36700.40, orders: 252 },
  ];

  const yearlySalesData = [
    { year: "2022", sales: 285000, orders: 1950 },
    { year: "2023", sales: 342000, orders: 2340 },
    { year: "2024", sales: 398000, orders: 2710 },
    { year: "2025", sales: 425000, orders: 2890 },
    { year: "2026", sales: 156000, orders: 1089 },
  ];

  const getCurrentReportData = () => {
    switch (reportPeriod) {
      case "daily":
        return dailySalesData;
      case "weekly":
        return weeklySalesData;
      case "monthly":
        return monthlySalesData;
      case "yearly":
        return yearlySalesData;
      default:
        return dailySalesData;
    }
  };

  const getChartDataKey = () => {
    switch (reportPeriod) {
      case "daily":
        return "day";
      case "weekly":
        return "week";
      case "monthly":
        return "month";
      case "yearly":
        return "year";
      default:
        return "day";
    }
  };

  const handleExportReport = (period: "daily" | "weekly" | "monthly" | "yearly") => {
    let reportData;
    let dataKey;

    switch (period) {
      case "daily":
        reportData = dailySalesData;
        dataKey = "day";
        break;
      case "weekly":
        reportData = weeklySalesData;
        dataKey = "week";
        break;
      case "monthly":
        reportData = monthlySalesData;
        dataKey = "month";
        break;
      case "yearly":
        reportData = yearlySalesData;
        dataKey = "year";
        break;
    }

    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += `Period,Sales,Orders,Average Order\n`;

    reportData.forEach((item: any) => {
      const avgOrder = item.sales / item.orders;
      csvContent += `${item[dataKey]},$${item.sales.toFixed(2)},${item.orders},$${avgOrder.toFixed(2)}\n`;
    });

    // Add totals
    const totalSales = reportData.reduce((sum: number, item: any) => sum + item.sales, 0);
    const totalOrders = reportData.reduce((sum: number, item: any) => sum + item.orders, 0);
    const avgTotal = totalSales / totalOrders;
    csvContent += `Total,$${totalSales.toFixed(2)},${totalOrders},$${avgTotal.toFixed(2)}\n`;

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `sales_report_${period}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setShowReportModal(false);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Transaction History</h1>
        <p className="text-sm text-gray-500 mt-1">View and manage all sales transactions</p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg p-5 border border-gray-200">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Revenue</p>
              <p className="text-2xl font-semibold text-gray-900 mt-2">${totalRevenue.toFixed(2)}</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
              <DollarSign size={20} className="text-green-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg p-5 border border-gray-200">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Orders</p>
              <p className="text-2xl font-semibold text-gray-900 mt-2">{totalOrders}</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
              <Store size={20} className="text-blue-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg p-5 border border-gray-200">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-600">Delivery Orders</p>
              <p className="text-2xl font-semibold text-gray-900 mt-2">{deliveryOrders}</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center">
              <Truck size={20} className="text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex items-center gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search by order ID, cashier, or product..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter size={18} className="text-gray-500" />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as typeof filterType)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            >
              <option value="all">All Orders</option>
              <option value="in-store">In-Store Only</option>
              <option value="delivery">Delivery Only</option>
            </select>
          </div>
        </div>
      </div>

      {/* Transactions grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Transaction list */}
        <div className="space-y-4">
          {filteredTransactions.length === 0 ? (
            <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
              <p className="text-gray-500">No transactions found</p>
            </div>
          ) : (
            filteredTransactions.map((transaction) => (
              <button
                key={transaction.orderId}
                onClick={() => setSelectedTransaction(transaction)}
                className={`w-full text-left bg-white rounded-lg p-5 border transition-all ${
                  selectedTransaction?.orderId === transaction.orderId
                    ? "border-blue-500 shadow-md"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-semibold text-gray-900">
                        {transaction.orderId}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded ${
                          transaction.orderType === "delivery"
                            ? "bg-blue-50 text-blue-700"
                            : "bg-green-50 text-green-700"
                        }`}
                      >
                        {transaction.orderType === "delivery" ? (
                          <>
                            <Truck size={12} /> Delivery
                          </>
                        ) : (
                          <>
                            <Store size={12} /> In-Store
                          </>
                        )}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-gray-500 mt-2">
                      <Calendar size={12} />
                      <span>{transaction.timestamp}</span>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-gray-600 mt-1">
                      <User size={12} />
                      <span>{transaction.cashierName}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-bold text-gray-900">${transaction.total.toFixed(2)}</div>
                    <div className="text-xs text-gray-500 mt-1">
                      {transaction.items.reduce((sum, item) => sum + item.quantity, 0)} items
                    </div>
                  </div>
                </div>
              </button>
            ))
          )}
        </div>

        {/* Transaction details */}
        <div className="lg:sticky lg:top-6">
          {selectedTransaction ? (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Transaction Details</h3>

              <div className="space-y-4">
                {/* Order info */}
                <div className="pb-4 border-b border-gray-200">
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="text-gray-600">Order ID:</div>
                    <div className="font-mono font-medium text-gray-900">{selectedTransaction.orderId}</div>
                    <div className="text-gray-600">Date & Time:</div>
                    <div className="font-medium text-gray-900">{selectedTransaction.timestamp}</div>
                    <div className="text-gray-600">Cashier:</div>
                    <div className="font-medium text-gray-900">{selectedTransaction.cashierName}</div>
                    <div className="text-gray-600">Order Type:</div>
                    <div className="font-medium text-gray-900 capitalize flex items-center gap-1">
                      {selectedTransaction.orderType === "delivery" ? (
                        <>
                          <Truck size={14} /> Delivery
                        </>
                      ) : (
                        <>
                          <Store size={14} /> In-Store
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Delivery details if applicable */}
                {selectedTransaction.orderType === "delivery" && selectedTransaction.deliveryDetails && (
                  <div className="bg-blue-50 rounded-lg p-4">
                    <div className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                      <Truck size={16} className="text-blue-600" />
                      Delivery Information
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="text-gray-600">Recipient:</div>
                      <div className="font-medium text-gray-900">{selectedTransaction.deliveryDetails.recipient}</div>
                      <div className="text-gray-600">Phone:</div>
                      <div className="font-medium text-gray-900">{selectedTransaction.deliveryDetails.phone}</div>
                      <div className="text-gray-600">Location:</div>
                      <div className="font-medium text-gray-900 col-span-1">
                        {selectedTransaction.deliveryDetails.location}
                      </div>
                      <div className="text-gray-600">Distance:</div>
                      <div className="font-medium text-gray-900">
                        {selectedTransaction.deliveryDetails.distance.toFixed(2)} km
                      </div>
                      <div className="text-gray-600">Delivery Fee:</div>
                      <div className="font-medium text-gray-900">
                        ${selectedTransaction.deliveryDetails.deliveryFee.toFixed(2)}
                      </div>
                      <div className="text-gray-600">Driver:</div>
                      <div className="font-medium text-gray-900">{selectedTransaction.deliveryDetails.driverName}</div>
                      {selectedTransaction.deliveryDetails.preferredTime && (
                        <>
                          <div className="text-gray-600">Preferred Time:</div>
                          <div className="font-medium text-gray-900">
                            {new Date(selectedTransaction.deliveryDetails.preferredTime).toLocaleString()}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {/* Items */}
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Items</h4>
                  <div className="space-y-3">
                    {selectedTransaction.items.map((item) => (
                      <div key={item.id} className="flex justify-between text-sm">
                        <div className="flex-1">
                          <div className="font-medium text-gray-900">{item.name}</div>
                          <div className="text-xs text-gray-500">
                            {item.sku} × {item.quantity} @ ${item.price.toFixed(2)}
                          </div>
                        </div>
                        <div className="font-medium text-gray-900">${(item.price * item.quantity).toFixed(2)}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Totals */}
                <div className="pt-4 border-t border-gray-200 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal:</span>
                    <span className="font-medium text-gray-900">${selectedTransaction.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tax (8%):</span>
                    <span className="font-medium text-gray-900">${selectedTransaction.tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-gray-200">
                    <span className="font-semibold text-gray-900">Total:</span>
                    <span className="text-xl font-bold text-gray-900">${selectedTransaction.total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
              <p className="text-gray-500">Select a transaction to view details</p>
            </div>
          )}
        </div>
      </div>

      {/* Floating Create Report Button */}
      <button
        onClick={() => setShowReportModal(true)}
        className="fixed bottom-8 right-8 flex items-center gap-2 px-5 py-3 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 hover:shadow-xl transition-all"
      >
        <FileText size={20} />
        <span className="font-medium">Create Report</span>
      </button>

      {/* Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Export Sales Report</h3>
              <button
                onClick={() => setShowReportModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>
            <p className="text-sm text-gray-600 mb-6">Select a time period to export sales data as CSV</p>
            <div className="space-y-3">
              <button
                onClick={() => handleExportReport("daily")}
                className="w-full flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-50 group-hover:bg-blue-100 flex items-center justify-center">
                    <Calendar size={20} className="text-blue-600" />
                  </div>
                  <div className="text-left">
                    <div className="font-medium text-gray-900">Daily Report</div>
                    <div className="text-xs text-gray-500">Sales breakdown by day</div>
                  </div>
                </div>
                <FileText size={18} className="text-gray-400 group-hover:text-blue-600" />
              </button>

              <button
                onClick={() => handleExportReport("weekly")}
                className="w-full flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-purple-50 group-hover:bg-purple-100 flex items-center justify-center">
                    <Calendar size={20} className="text-purple-600" />
                  </div>
                  <div className="text-left">
                    <div className="font-medium text-gray-900">Weekly Report</div>
                    <div className="text-xs text-gray-500">Sales breakdown by week</div>
                  </div>
                </div>
                <FileText size={18} className="text-gray-400 group-hover:text-blue-600" />
              </button>

              <button
                onClick={() => handleExportReport("monthly")}
                className="w-full flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-green-50 group-hover:bg-green-100 flex items-center justify-center">
                    <Calendar size={20} className="text-green-600" />
                  </div>
                  <div className="text-left">
                    <div className="font-medium text-gray-900">Monthly Report</div>
                    <div className="text-xs text-gray-500">Sales breakdown by month</div>
                  </div>
                </div>
                <FileText size={18} className="text-gray-400 group-hover:text-blue-600" />
              </button>

              <button
                onClick={() => handleExportReport("yearly")}
                className="w-full flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-orange-50 group-hover:bg-orange-100 flex items-center justify-center">
                    <Calendar size={20} className="text-orange-600" />
                  </div>
                  <div className="text-left">
                    <div className="font-medium text-gray-900">Yearly Report</div>
                    <div className="text-xs text-gray-500">Sales breakdown by year</div>
                  </div>
                </div>
                <FileText size={18} className="text-gray-400 group-hover:text-blue-600" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TransactionHistory;
