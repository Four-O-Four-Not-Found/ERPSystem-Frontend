import { DollarSign, CreditCard, TrendingUp, Wallet } from "lucide-react";

export function useFinancePage() {
  const summaryData = [
    { label: "Total Revenue", value: "$524,680", change: "+18.2%", trend: "up" as const, icon: DollarSign },
    { label: "Total Expenses", value: "$312,450", change: "+12.1%", trend: "up" as const, icon: CreditCard },
    { label: "Net Profit", value: "$212,230", change: "+24.5%", trend: "up" as const, icon: TrendingUp },
    { label: "Cash Balance", value: "$145,890", change: "-5.2%", trend: "down" as const, icon: Wallet },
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
    { name: "Global Hardware Distributors", amount: "$18,920", dueDate: "2026-04-15", status: "pending" },
    { name: "ProTools Supply Co", amount: "$12,400", dueDate: "2026-04-12", status: "overdue" },
    { name: "Industrial Fasteners Ltd", amount: "$8,560", dueDate: "2026-04-20", status: "pending" },
  ];

  const accountsReceivable = [
    { name: "ABC Hardware Ltd", amount: "$4,250", dueDate: "2026-04-13", status: "pending" },
    { name: "BuildPro Supplies", amount: "$7,890", dueDate: "2026-04-18", status: "pending" },
    { name: "Home Depot Center", amount: "$2,150", dueDate: "2026-04-10", status: "overdue" },
  ];

  return {
    summaryData,
    revenueExpenseData,
    profitData,
    transactions,
    accountsPayable,
    accountsReceivable,
  };
}
