import { DollarSign, CreditCard, TrendingUp, Wallet } from "lucide-react";
import { 
  useGetFinanceSummaryQuery, 
  useGetRevenueExpenseReportQuery, 
  useGetTransactionsQuery 
} from "../api/financeApi";

export function useFinancePage() {
  const { data: summary, isLoading: summaryLoading } = useGetFinanceSummaryQuery();
  const { data: revenueExpense, isLoading: chartLoading } = useGetRevenueExpenseReportQuery();
  const { data: transactionsData, isLoading: transactionsLoading } = useGetTransactionsQuery({ pageNumber: 1, pageSize: 10 });

  const summaryData = [
    { label: "Total Revenue", value: summary ? `₱${(summary.total_revenue || 0).toLocaleString()}` : "₱0", change: "+18.2%", trend: "up" as const, icon: DollarSign },
    { label: "Total Expenses", value: summary ? `₱${(summary.total_expenses || 0).toLocaleString()}` : "₱0", change: "+12.1%", trend: "up" as const, icon: CreditCard },
    { label: "Net Profit", value: summary ? `₱${(summary.net_profit || 0).toLocaleString()}` : "₱0", change: "+24.5%", trend: "up" as const, icon: TrendingUp },
    { label: "Cash Balance", value: summary ? `₱${(summary.cash_balance || 0).toLocaleString()}` : "₱0", change: "-5.2%", trend: "down" as const, icon: Wallet },
  ];

  return {
    summaryData,
    revenueExpenseData: revenueExpense || [],
    profitData: revenueExpense?.map((r: any) => ({ month: r.month, profit: r.revenue * 0.4 })) || [], // Mock profit split for chart
    transactions: transactionsData?.data || [],
    accountsPayable: [], // Will be connected later
    accountsReceivable: [], // Will be connected later
    loading: summaryLoading || chartLoading || transactionsLoading
  };
}
