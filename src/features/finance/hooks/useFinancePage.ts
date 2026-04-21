import { DollarSign, CreditCard, TrendingUp, Wallet } from "lucide-react";
import { 
  useGetFinanceSummaryQuery, 
  useGetRevenueExpenseReportQuery, 
  useGetTransactionsQuery,
  useGetExpensesQuery,
  useCreateExpenseMutation,
  useUpdateExpenseStatusMutation,
  useGetAccountsReceivableQuery,
  useGetAccountsPayableQuery
} from "../api/financeApi";
import { sanitizeObject, sanitizeString } from "../../../core/utils/sanitization";

export function useFinancePage(page: number = 1, pageSize: number = 20) {
  const { data: summary, isLoading: summaryLoading } = useGetFinanceSummaryQuery();
  const { data: revenueExpense, isLoading: chartLoading } = useGetRevenueExpenseReportQuery();
  const { data: transactionsData, isLoading: transactionsLoading } = useGetTransactionsQuery({ pageNumber: page, pageSize: pageSize });
  const { data: expensesData, isLoading: expensesLoading } = useGetExpensesQuery();
  const { data: accountsReceivableData, isLoading: arLoading } = useGetAccountsReceivableQuery();
  const { data: accountsPayableData, isLoading: apLoading } = useGetAccountsPayableQuery();

  const [createExpense] = useCreateExpenseMutation();
  const [updateStatus] = useUpdateExpenseStatusMutation();

  const handleUpdateStatus = async (id: string | number, status: string) => {
    try {
      const sanitizedStatus = sanitizeString(status);
      await updateStatus({ id, status: sanitizedStatus }).unwrap();
    } catch (err) {
      console.error("Failed to update status", err);
    }
  };

  const handleCreateExpense = async (expense: any) => {
    try {
      const sanitizedExpense = sanitizeObject(expense);
      await createExpense(sanitizedExpense).unwrap();
    } catch (err) {
      console.error("Failed to create expense", err);
    }
  };

  const accountsReceivable = accountsReceivableData || [];
  const accountsPayable = accountsPayableData || [];

  const totalAR = summary?.accounts_receivable || 0;
  const totalAP = summary?.accounts_payable || 0;
  const cashOnHand = summary?.cash_balance || 0;
  const netLiquidity = cashOnHand + totalAR - totalAP;

  const summaryData = [
    { 
      label: "Total Revenue", 
      value: summary ? `₱${(summary.total_revenue || 0).toLocaleString()}` : "₱0", 
      change: "0%", 
      trend: "up" as const, 
      icon: DollarSign,
      description: "Aggregated historical sales volume representing all non-voided transactions over the system's life cycle."
    },
    { 
      label: "Total Expenses", 
      value: summary ? `₱${(summary.total_expenses || 0).toLocaleString()}` : "₱0", 
      change: "0%", 
      trend: "up" as const, 
      icon: CreditCard,
      description: "Cumulative outflow representing all finalized and completed expense claims across the enterprise."
    },
    { 
      label: "Net Profit", 
      value: summary ? `₱${(summary.net_profit || 0).toLocaleString()}` : "₱0", 
      change: "0%", 
      trend: "up" as const, 
      icon: TrendingUp,
      description: "Institutional performance metric: Historical Total Revenue minus Total Completed Expenses."
    },
    { 
      label: "Cash Balance", 
      value: summary ? `₱${(summary.cash_balance || 0).toLocaleString()}` : "₱0", 
      change: "0%", 
      trend: "down" as const, 
      icon: Wallet,
      description: "Net operational liquidity currently held in the master ledger (Revenue - Expenses)."
    },
  ];

  return {
    summaryData,
    revenueExpenseData: revenueExpense || [],
    transactions: transactionsData?.data || [],
    expenses: expensesData || [],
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
    loading: summaryLoading || chartLoading || transactionsLoading || expensesLoading || arLoading || apLoading
  };
}
