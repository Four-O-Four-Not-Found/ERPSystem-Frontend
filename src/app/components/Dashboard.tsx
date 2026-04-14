import { useState } from "react";
import { TrendingUp, TrendingDown, Package, AlertTriangle, DollarSign, ShoppingBag, FileText, Download, ChevronDown, ChevronUp } from "lucide-react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const Dashboard = () => {
  const [expandedReports, setExpandedReports] = useState<string[]>(["sales"]);
  const handleGenerateReport = (reportType: string) => {
    let csvContent = "";
    let filename = "";

    switch (reportType) {
      case "Sales Summary":
        filename = "sales_summary_report.csv";
        csvContent = "data:text/csv;charset=utf-8,";
        csvContent += "Month,Revenue,Orders\n";
        csvContent += "January,$85000,120\n";
        csvContent += "February,$92000,145\n";
        csvContent += "March,$78000,132\n";
        csvContent += "April,$105000,168\n";
        csvContent += "May,$88000,151\n";
        csvContent += "June,$97000,189\n";
        break;

      case "Inventory Report":
        filename = "inventory_report.csv";
        csvContent = "data:text/csv;charset=utf-8,";
        csvContent += "SKU,Product Name,Stock Level,Warehouse,Status\n";
        csvContent += "HW-1001,Cordless Drill Professional,145,WH-A,In Stock\n";
        csvContent += "HW-1002,Hammer Set 5-Piece,45,WH-B,Low Stock\n";
        csvContent += "HW-1003,Screwdriver Kit Precision,234,WH-A,In Stock\n";
        csvContent += "HW-1004,Safety Goggles UV Protection,12,WH-C,Low Stock\n";
        csvContent += "HW-1005,Industrial Bolts M12 (500pk),0,WH-A,Out of Stock\n";
        csvContent += "HW-1006,Wire Stripper Multi-gauge,178,WH-B,In Stock\n";
        csvContent += "HW-1007,Pipe Wrench Heavy Duty 18in,89,WH-A,In Stock\n";
        csvContent += "HW-1008,Circular Saw 1500W,8,WH-C,Low Stock\n";
        break;

      case "Financial Report":
        filename = "financial_report.csv";
        csvContent = "data:text/csv;charset=utf-8,";
        csvContent += "Month,Revenue,Expenses,Profit\n";
        csvContent += "January,$85000,$52000,$33000\n";
        csvContent += "February,$92000,$55000,$37000\n";
        csvContent += "March,$78000,$48000,$30000\n";
        csvContent += "April,$105000,$62000,$43000\n";
        csvContent += "May,$88000,$51000,$37000\n";
        csvContent += "June,$97000,$54000,$43000\n";
        break;

      case "Supplier Performance":
        filename = "supplier_performance_report.csv";
        csvContent = "data:text/csv;charset=utf-8,";
        csvContent += "Supplier ID,Supplier Name,Rating,Lead Time,Total Orders,On-Time Delivery %\n";
        csvContent += "SUP-001,Global Hardware Distributors,4.8,5-7 days,245,96%\n";
        csvContent += "SUP-002,ProTools Supply Co,4.6,3-5 days,189,94%\n";
        csvContent += "SUP-003,Industrial Fasteners Ltd,4.9,7-10 days,412,98%\n";
        csvContent += "SUP-004,ElectroPro Wholesale,4.4,4-6 days,156,91%\n";
        csvContent += "SUP-005,Safety First Equipment,4.2,10-14 days,78,88%\n";
        break;

      default:
        return;
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  const kpiData = [
    { id: "revenue", label: "Total Revenue", value: "$124,580", change: "+12.5%", trend: "up", icon: DollarSign },
    { id: "orders", label: "Orders Today", value: "142", change: "+8.2%", trend: "up", icon: ShoppingBag },
    { id: "stock", label: "Low Stock Items", value: "23", change: "-5", trend: "down", icon: AlertTriangle },
    { id: "profit", label: "Net Profit", value: "$42,180", change: "+15.3%", trend: "up", icon: TrendingUp },
  ];

  const salesData = [
    { id: "jan", month: "Jan", revenue: 45000, orders: 120 },
    { id: "feb", month: "Feb", revenue: 52000, orders: 145 },
    { id: "mar", month: "Mar", revenue: 48000, orders: 132 },
    { id: "apr", month: "Apr", revenue: 61000, orders: 168 },
    { id: "may", month: "May", revenue: 55000, orders: 151 },
    { id: "jun", month: "Jun", revenue: 68000, orders: 189 },
  ];

  const recentTransactions = [
    { id: "TXN-001", customer: "ABC Hardware Ltd", amount: "$1,245.00", status: "completed", time: "10:32 AM" },
    { id: "TXN-002", customer: "BuildPro Supplies", amount: "$3,890.50", status: "completed", time: "10:18 AM" },
    { id: "TXN-003", customer: "Home Depot Center", amount: "$856.00", status: "pending", time: "09:45 AM" },
    { id: "TXN-004", customer: "Tech Tools Inc", amount: "$2,120.75", status: "completed", time: "09:22 AM" },
    { id: "TXN-005", customer: "Construction Co", amount: "$4,567.20", status: "completed", time: "08:55 AM" },
  ];

  const lowStockItems = [
    { sku: "HW-1245", name: "Stainless Steel Screws 2\"", stock: 45, min: 100, warehouse: "WH-A" },
    { sku: "HW-2891", name: "Power Drill Bits Set", stock: 12, min: 50, warehouse: "WH-B" },
    { sku: "HW-3456", name: "Industrial Bolts M12", stock: 28, min: 150, warehouse: "WH-A" },
    { sku: "HW-4782", name: "Safety Goggles", stock: 67, min: 200, warehouse: "WH-C" },
    { sku: "HW-5123", name: "Hammer Professional", stock: 8, min: 30, warehouse: "WH-B" },
  ];

  const inventoryReportData = [
    { sku: "HW-1001", name: "Cordless Drill Professional", stock: 145, warehouse: "WH-A", status: "In Stock" },
    { sku: "HW-1002", name: "Hammer Set 5-Piece", stock: 45, warehouse: "WH-B", status: "Low Stock" },
    { sku: "HW-1003", name: "Screwdriver Kit Precision", stock: 234, warehouse: "WH-A", status: "In Stock" },
    { sku: "HW-1004", name: "Safety Goggles UV Protection", stock: 12, warehouse: "WH-C", status: "Low Stock" },
    { sku: "HW-1005", name: "Industrial Bolts M12 (500pk)", stock: 0, warehouse: "WH-A", status: "Out of Stock" },
    { sku: "HW-1006", name: "Wire Stripper Multi-gauge", stock: 178, warehouse: "WH-B", status: "In Stock" },
    { sku: "HW-1007", name: "Pipe Wrench Heavy Duty 18\"", stock: 89, warehouse: "WH-A", status: "In Stock" },
    { sku: "HW-1008", name: "Circular Saw 1500W", stock: 8, warehouse: "WH-C", status: "Low Stock" },
  ];

  const financialReportData = [
    { id: "jan", month: "January", revenue: 85000, expenses: 52000, profit: 33000 },
    { id: "feb", month: "February", revenue: 92000, expenses: 55000, profit: 37000 },
    { id: "mar", month: "March", revenue: 78000, expenses: 48000, profit: 30000 },
    { id: "apr", month: "April", revenue: 105000, expenses: 62000, profit: 43000 },
    { id: "may", month: "May", revenue: 88000, expenses: 51000, profit: 37000 },
    { id: "jun", month: "June", revenue: 97000, expenses: 54000, profit: 43000 },
  ];

  const supplierReportData = [
    { id: "SUP-001", name: "Global Hardware Distributors", rating: 4.8, leadTime: "5-7 days", orders: 245, onTime: 96 },
    { id: "SUP-002", name: "ProTools Supply Co", rating: 4.6, leadTime: "3-5 days", orders: 189, onTime: 94 },
    { id: "SUP-003", name: "Industrial Fasteners Ltd", rating: 4.9, leadTime: "7-10 days", orders: 412, onTime: 98 },
    { id: "SUP-004", name: "ElectroPro Wholesale", rating: 4.4, leadTime: "4-6 days", orders: 156, onTime: 91 },
    { id: "SUP-005", name: "Safety First Equipment", rating: 4.2, leadTime: "10-14 days", orders: 78, onTime: 88 },
  ];

  const toggleReport = (reportId: string) => {
    setExpandedReports(prev =>
      prev.includes(reportId)
        ? prev.filter(id => id !== reportId)
        : [...prev, reportId]
    );
  };

  return (
    <div className="p-6 space-y-6">
      {/* Page title */}
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Dashboard Overview</h1>
        <p className="text-sm text-gray-500 mt-1">Real-time metrics and system status</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiData.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.id} className="bg-white rounded-lg p-5 border border-gray-200">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-sm text-gray-600">{kpi.label}</p>
                  <p className="text-2xl font-semibold text-gray-900 mt-2">{kpi.value}</p>
                  <div className="flex items-center gap-1 mt-2">
                    {kpi.trend === "up" ? (
                      <TrendingUp size={14} className="text-green-600" />
                    ) : (
                      <TrendingDown size={14} className="text-red-600" />
                    )}
                    <span
                      className={`text-xs font-medium ${
                        kpi.trend === "up" ? "text-green-600" : "text-red-600"
                      }`}
                    >
                      {kpi.change}
                    </span>
                    <span className="text-xs text-gray-500">vs last month</span>
                  </div>
                </div>
                <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                  <Icon size={20} className="text-blue-600" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue chart */}
        <div className="bg-white rounded-lg p-5 border border-gray-200">
          <h3 className="font-medium text-gray-900 mb-4">Revenue Trend</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={salesData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fill: "#6b7280", fontSize: 12 }} />
              <YAxis tick={{ fill: "#6b7280", fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "white",
                  border: "1px solid #e5e7eb",
                  borderRadius: "8px",
                }}
              />
              <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2} dot={{ fill: "#3b82f6" }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Orders chart */}
        <div className="bg-white rounded-lg p-5 border border-gray-200">
          <h3 className="font-medium text-gray-900 mb-4">Orders per Month</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={salesData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fill: "#6b7280", fontSize: 12 }} />
              <YAxis tick={{ fill: "#6b7280", fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "white",
                  border: "1px solid #e5e7eb",
                  borderRadius: "8px",
                }}
              />
              <Bar dataKey="orders" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Reports Section */}
      <div className="space-y-4">
        {/* Sales Summary Report */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                <ShoppingBag size={20} className="text-blue-600" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900">Sales Summary Report</h3>
                <p className="text-xs text-gray-500 mt-0.5">Monthly revenue and order statistics</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleGenerateReport("Sales Summary")}
                className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
              >
                <Download size={16} />
                Export CSV
              </button>
              <button
                onClick={() => toggleReport("sales")}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                {expandedReports.includes("sales") ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
              </button>
            </div>
          </div>
          {expandedReports.includes("sales") && (
            <div className="p-5">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-600">Month</th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-600">Revenue</th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-600">Orders</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {salesData.map((item) => (
                      <tr key={item.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm text-gray-900">{item.month}</td>
                        <td className="px-4 py-3 text-sm font-medium text-gray-900 text-right">
                          ${item.revenue.toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900 text-right">{item.orders}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Inventory Report */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center">
                <Package size={20} className="text-purple-600" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900">Inventory Report</h3>
                <p className="text-xs text-gray-500 mt-0.5">Current stock levels and warehouse locations</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleGenerateReport("Inventory Report")}
                className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
              >
                <Download size={16} />
                Export CSV
              </button>
              <button
                onClick={() => toggleReport("inventory")}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                {expandedReports.includes("inventory") ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
              </button>
            </div>
          </div>
          {expandedReports.includes("inventory") && (
            <div className="p-5">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-600">SKU</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-600">Product Name</th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-600">Stock</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-600">Warehouse</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-600">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {inventoryReportData.map((item) => (
                      <tr key={item.sku} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm font-mono text-gray-900">{item.sku}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{item.name}</td>
                        <td className="px-4 py-3 text-sm font-medium text-gray-900 text-right">{item.stock}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{item.warehouse}</td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex px-2 py-1 text-xs font-medium rounded ${
                              item.status === "In Stock"
                                ? "bg-green-50 text-green-700"
                                : item.status === "Low Stock"
                                ? "bg-orange-50 text-orange-700"
                                : "bg-red-50 text-red-700"
                            }`}
                          >
                            {item.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Financial Report */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
                <DollarSign size={20} className="text-green-600" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900">Financial Report</h3>
                <p className="text-xs text-gray-500 mt-0.5">Revenue, expenses, and profit breakdown</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleGenerateReport("Financial Report")}
                className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
              >
                <Download size={16} />
                Export CSV
              </button>
              <button
                onClick={() => toggleReport("financial")}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                {expandedReports.includes("financial") ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
              </button>
            </div>
          </div>
          {expandedReports.includes("financial") && (
            <div className="p-5">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-600">Month</th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-600">Revenue</th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-600">Expenses</th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-600">Profit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {financialReportData.map((item) => (
                      <tr key={item.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm text-gray-900">{item.month}</td>
                        <td className="px-4 py-3 text-sm font-medium text-green-600 text-right">
                          ${item.revenue.toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-sm font-medium text-red-600 text-right">
                          ${item.expenses.toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-sm font-semibold text-gray-900 text-right">
                          ${item.profit.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Supplier Performance Report */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-orange-50 flex items-center justify-center">
                <TrendingUp size={20} className="text-orange-600" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900">Supplier Performance Report</h3>
                <p className="text-xs text-gray-500 mt-0.5">Ratings, lead times, and delivery metrics</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleGenerateReport("Supplier Performance")}
                className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
              >
                <Download size={16} />
                Export CSV
              </button>
              <button
                onClick={() => toggleReport("supplier")}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                {expandedReports.includes("supplier") ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
              </button>
            </div>
          </div>
          {expandedReports.includes("supplier") && (
            <div className="p-5">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-600">Supplier ID</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-600">Supplier Name</th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-600">Rating</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-600">Lead Time</th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-600">Total Orders</th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-600">On-Time %</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {supplierReportData.map((supplier) => (
                      <tr key={supplier.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm font-mono text-gray-900">{supplier.id}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{supplier.name}</td>
                        <td className="px-4 py-3 text-sm font-medium text-gray-900 text-right">{supplier.rating}/5.0</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{supplier.leadTime}</td>
                        <td className="px-4 py-3 text-sm text-gray-900 text-right">{supplier.orders}</td>
                        <td className="px-4 py-3 text-sm font-medium text-gray-900 text-right">{supplier.onTime}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Tables row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent transactions */}
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-5 border-b border-gray-200">
            <h3 className="font-medium text-gray-900">Recent Transactions</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-600">Transaction ID</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-600">Customer</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-600">Amount</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-600">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {recentTransactions.map((txn) => (
                  <tr key={txn.id} className="hover:bg-gray-50">
                    <td className="px-5 py-3 text-sm text-gray-900">{txn.id}</td>
                    <td className="px-5 py-3 text-sm text-gray-900">{txn.customer}</td>
                    <td className="px-5 py-3 text-sm font-medium text-gray-900">{txn.amount}</td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-medium rounded ${
                          txn.status === "completed"
                            ? "bg-green-50 text-green-700"
                            : "bg-yellow-50 text-yellow-700"
                        }`}
                      >
                        {txn.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low stock alerts */}
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-5 border-b border-gray-200 flex items-center gap-2">
            <AlertTriangle size={18} className="text-orange-500" />
            <h3 className="font-medium text-gray-900">Low Stock Alerts</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-600">SKU</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-600">Product</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-600">Stock</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-600">Warehouse</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {lowStockItems.map((item) => (
                  <tr key={item.sku} className="hover:bg-gray-50">
                    <td className="px-5 py-3 text-sm font-mono text-gray-900">{item.sku}</td>
                    <td className="px-5 py-3 text-sm text-gray-900">{item.name}</td>
                    <td className="px-5 py-3">
                      <span className="text-sm font-medium text-orange-600">
                        {item.stock}/{item.min}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-sm text-gray-600">{item.warehouse}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
