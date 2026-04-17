import FinanceSummaryCards from "../components/FinanceSummaryCards";
import FinanceCharts from "../components/FinanceCharts";
import TransactionsTable from "../components/TransactionsTable";
import AccountsTable from "../components/AccountsTable";
import { useFinancePage } from "../hooks/useFinancePage";
import * as S from "./FinancePage.styles";

export default function FinancePage() {
  const {
    summaryData,
    revenueExpenseData,
    profitData,
    transactions,
    accountsPayable,
    accountsReceivable,
    loading,
  } = useFinancePage();

  return (
    <S.FinanceContainer>
      <S.PageHeader>
        <h1>Financial Overview</h1>
        <p>Real-time monitoring of revenue, expenses, and liquidity.</p>
      </S.PageHeader>

      <FinanceSummaryCards data={summaryData} />

      <FinanceCharts 
        revenueExpenseData={revenueExpenseData}
        profitData={profitData}
      />

      <S.AccountsGrid>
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
      </S.AccountsGrid>

      <TransactionsTable transactions={transactions} />
    </S.FinanceContainer>
  );
}
