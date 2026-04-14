import { DollarSign, TrendingUp, TrendingDown, CreditCard, Wallet } from "lucide-react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

const FinanceScreen = () => {
  const summaryData = [
    { label: "Total Revenue", value: "$524,680", change: "+18.2%", trend: "up", icon: DollarSign },
    { label: "Total Expenses", value: "$312,450", change: "+12.1%", trend: "up", icon: CreditCard },
    { label: "Net Profit", value: "$212,230", change: "+24.5%", trend: "up", icon: TrendingUp },
    { label: "Cash Balance", value: "$145,890", change: "-5.2%", trend: "down", icon: Wallet },
  ];

  const revenueExpenseData = [
    { month: "Jan", revenue: 85000, expenses: 52000 },
    { month: "Feb", revenue: 92000, expenses: 55000 },
    { month: "Mar", revenue: 78000, expenses: 48000 },
    { month: "Apr", revenue: 105000, expenses: 62000 },
    { month: "May", revenue: 88000, expenses: 51000 },
    { month: "Jun", revenue: 97000, expenses: 54000 },
  ];

  const profitData = [
    { month: "Jan", profit: 33000 },
    { month: "Feb", profit: 37000 },
    { month: "Mar", profit: 30000 },
    { month: "Apr", profit: 43000 },
    { month: "May", profit: 37000 },
    { month: "Jun", profit: 43000 },
  ];

  const transactions = [
    { id: "FIN-1001", type: "revenue", description: "Sales - ABC Hardware Ltd", amount: "$12,450", date: "2026-04-11", status: "completed" },
    { id: "FIN-1002", type: "expense", description: "Supplier Payment - Global HD", amount: "$8,920", date: "2026-04-10", status: "completed" },
    { id: "FIN-1003", type: "revenue", description: "Sales - BuildPro Supplies", amount: "$15,680", date: "2026-04-10", status: "completed" },
    { id: "FIN-1004", type: "expense", description: "Warehouse Rent - April", amount: "$4,500", date: "2026-04-09", status: "completed" },
    { id: "FIN-1005", type: "revenue", description: "Sales - Tech Tools Inc", amount: "$6,340", date: "2026-04-09", status: "completed" },
    { id: "FIN-1006", type: "expense", description: "Utilities - WH-A, WH-B, WH-C", amount: "$1,250", date: "2026-04-08", status: "pending" },
    { id: "FIN-1007", type: "revenue", description: "Sales - Construction Co", amount: "$22,100", date: "2026-04-08", status: "completed" },
    { id: "FIN-1008", type: "expense", description: "Supplier Payment - ProTools", amount: "$12,400", date: "2026-04-07", status: "completed" },
  ];

  const accountsPayable = [
    { vendor: "Global Hardware Distributors", amount: "$18,920", dueDate: "2026-04-15", status: "pending" },
    { vendor: "ProTools Supply Co", amount: "$12,400", dueDate: "2026-04-12", status: "overdue" },
    { vendor: "Industrial Fasteners Ltd", amount: "$8,560", dueDate: "2026-04-20", status: "pending" },
  ];

  const accountsReceivable = [
    { customer: "ABC Hardware Ltd", amount: "$4,250", dueDate: "2026-04-13", status: "pending" },
    { customer: "BuildPro Supplies", amount: "$7,890", dueDate: "2026-04-18", status: "pending" },
    { customer: "Home Depot Center", amount: "$2,150", dueDate: "2026-04-10", status: "overdue" },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Finance Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Financial overview and accounting</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryData.map((item, index) => {
          const Icon = item.icon;
          return (
            <div key={index} className="bg-white rounded-lg p-5 border border-gray-200">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-sm text-gray-600">{item.label}</p>
                  <p className="text-2xl font-semibold text-gray-900 mt-2">{item.value}</p>
                  <div className="flex items-center gap-1 mt-2">
                    {item.trend === "up" ? (
                      <TrendingUp size={14} className={item.label.includes("Expense") ? "text-red-600" : "text-green-600"} />
                    ) : (
                      <TrendingDown size={14} className="text-red-600" />
                    )}
                    <span
                      className={`text-xs font-medium ${
                        item.trend === "up" && item.label.includes("Expense")
                          ? "text-red-600"
                          : item.trend === "up"
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {item.change}
                    </span>
                    <span className="text-xs text-gray-500">vs last period</span>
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

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue vs Expenses */}
        <div className="bg-white rounded-lg p-5 border border-gray-200">
          <h3 className="font-medium text-gray-900 mb-4">Revenue vs Expenses</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={revenueExpenseData}>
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
              <Legend />
              <Bar dataKey="revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Revenue" />
              <Bar dataKey="expenses" fill="#ef4444" radius={[4, 4, 0, 0]} name="Expenses" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Profit trend */}
        <div className="bg-white rounded-lg p-5 border border-gray-200">
          <h3 className="font-medium text-gray-900 mb-4">Profit Trend</h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={profitData}>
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
              <Line type="monotone" dataKey="profit" stroke="#10b981" strokeWidth={2} dot={{ fill: "#10b981" }} name="Profit" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Accounts payable/receivable */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-5 border-b border-gray-200">
            <h3 className="font-medium text-gray-900">Accounts Payable</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-600">Vendor</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-600">Amount</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-600">Due Date</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-600">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {accountsPayable.map((item, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-5 py-3 text-sm text-gray-900">{item.vendor}</td>
                    <td className="px-5 py-3 text-sm font-medium text-gray-900">{item.amount}</td>
                    <td className="px-5 py-3 text-sm text-gray-600">{item.dueDate}</td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-medium rounded ${
                          item.status === "overdue"
                            ? "bg-red-50 text-red-700"
                            : "bg-yellow-50 text-yellow-700"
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

        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-5 border-b border-gray-200">
            <h3 className="font-medium text-gray-900">Accounts Receivable</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-600">Customer</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-600">Amount</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-600">Due Date</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-600">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {accountsReceivable.map((item, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-5 py-3 text-sm text-gray-900">{item.customer}</td>
                    <td className="px-5 py-3 text-sm font-medium text-gray-900">{item.amount}</td>
                    <td className="px-5 py-3 text-sm text-gray-600">{item.dueDate}</td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-medium rounded ${
                          item.status === "overdue"
                            ? "bg-red-50 text-red-700"
                            : "bg-yellow-50 text-yellow-700"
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
      </div>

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
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-600">Type</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-600">Description</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-600">Date</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-600">Amount</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-600">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {transactions.map((txn) => (
                <tr key={txn.id} className="hover:bg-gray-50">
                  <td className="px-5 py-3 text-sm font-mono text-gray-900">{txn.id}</td>
                  <td className="px-5 py-3">
                    <span
                      className={`inline-flex px-2 py-1 text-xs font-medium rounded ${
                        txn.type === "revenue"
                          ? "bg-green-50 text-green-700"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      {txn.type}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-sm text-gray-900">{txn.description}</td>
                  <td className="px-5 py-3 text-sm text-gray-600">{txn.date}</td>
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
    </div>
  );
};

export default FinanceScreen;
