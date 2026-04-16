import FinanceSummaryCards from "../components/FinanceSummaryCards";
import FinanceCharts from "../components/FinanceCharts";
import TransactionsTable from "../components/TransactionsTable";
import AccountsTable from "../components/AccountsTable";
import { useFinancePage } from "../hooks/useFinancePage";

export default function FinancePage() {
  const {
    summaryData,
    revenueExpenseData,
    profitData,
    transactions,
    accountsPayable,
    accountsReceivable,
  } = useFinancePage();

  return (
    <div className="px-6 py-8 space-y-8 bg-slate-50 min-h-full">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Financial Overview</h1>
        <p className="text-sm font-medium text-slate-500">Real-time monitoring of revenue, expenses, and liquidity.</p>
      </div>

      <FinanceSummaryCards data={summaryData} />

      <FinanceCharts 
        revenueExpenseData={revenueExpenseData}
        profitData={profitData}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <AccountsTable 
          title="Accounts Payable"
          subtitle="Outbound payments to vendors and suppliers."
          data={accountsPayable}
          type="payable"
        />
        <AccountsTable 
          title="Accounts Receivable"
          subtitle="Pending invoices and customer payments."
          data={accountsReceivable}
          type="receivable"
        />
      </div>

      <TransactionsTable transactions={transactions} />
    </div>
  );
}
