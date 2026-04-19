import { DollarSign, CreditCard, TrendingUp, Wallet } from "lucide-react";
import { 
  useGetFinanceSummaryQuery, 
  useGetRevenueExpenseReportQuery, 
  useGetTransactionsQuery,
  useCreateExpenseMutation,
  useUpdateExpenseStatusMutation
} from "../api/financeApi";

export function useFinancePage() {
  const { data: summary, isLoading: summaryLoading } = useGetFinanceSummaryQuery();
  const { data: revenueExpense, isLoading: chartLoading } = useGetRevenueExpenseReportQuery();
  const { data: transactionsData, isLoading: transactionsLoading } = useGetTransactionsQuery({ pageNumber: 1, pageSize: 10 });

  const [createExpense] = useCreateExpenseMutation();
  const [updateStatus] = useUpdateExpenseStatusMutation();

  const handleUpdateStatus = async (id: string | number, status: string) => {
    try {
      await updateStatus({ id, status }).unwrap();
    } catch (err) {
      console.error("Failed to update status", err);
    }
  };

  const handleCreateExpense = async (expense: any) => {
    try {
      await createExpense(expense).unwrap();
    } catch (err) {
      console.error("Failed to create expense", err);
    }
  };

  const accountsReceivable = [
    { customer: "Luxe Retail Group", amount: 145000, due_date: "2024-04-25", status: "pending" as const },
    { customer: "Tech Horizon Co", amount: 28000, due_date: "2024-04-20", status: "overdue" as const },
    { customer: "Urban Markets", amount: 62000, due_date: "2024-05-02", status: "pending" as const },
  ];

  const accountsPayable = [
    { vendor: "Global Logistics", amount: 52000, due_date: "2024-04-22", status: "pending" as const },
    { vendor: "Prime Supplies", amount: 15400, due_date: "2024-04-18", status: "overdue" as const },
    { vendor: "Mega Power Corp", amount: 89000, due_date: "2024-05-10", status: "pending" as const },
  ];

  const totalAR = accountsReceivable.reduce((acc, curr) => acc + curr.amount, 0);
  const totalAP = accountsPayable.reduce((acc, curr) => acc + curr.amount, 0);
  const cashOnHand = summary?.cash_balance || 4800000;
  const netLiquidity = cashOnHand + totalAR - totalAP;

  const summaryData = [
    { label: "Total Revenue", value: summary ? `₱${(summary.total_revenue || 0).toLocaleString()}` : "₱0", change: "+18.2%", trend: "up" as const, icon: DollarSign },
    { label: "Total Expenses", value: summary ? `₱${(summary.total_expenses || 0).toLocaleString()}` : "₱0", change: "+12.1%", trend: "up" as const, icon: CreditCard },
    { label: "Net Profit", value: summary ? `₱${(summary.net_profit || 0).toLocaleString()}` : "₱0", change: "+24.5%", trend: "up" as const, icon: TrendingUp },
    { label: "Cash Balance", value: summary ? `₱${(summary.cash_balance || 0).toLocaleString()}` : "₱0", change: "-5.2%", trend: "down" as const, icon: Wallet },
  ];

  return {
    summaryData,
    revenueExpenseData: revenueExpense || [],
    transactions: transactionsData?.data || [],
    accountsPayable,
    accountsReceivable,
    liquidityForecast: {
        current_cash: cashOnHand,
        receivables: totalAR,
        payables: totalAP,
        net_forecast: netLiquidity
    },
    handleUpdateStatus,
    handleCreateExpense,
    loading: summaryLoading || chartLoading || transactionsLoading
  };
}
