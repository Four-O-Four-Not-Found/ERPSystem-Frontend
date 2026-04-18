import { useState, useMemo } from "react";
import * as Tabs from "@radix-ui/react-tabs";
import { 
  DollarSign, 
  CreditCard, 
  TrendingUp, 
  Wallet,
  Receipt,
  ArrowRightLeft
} from "lucide-react";

import FinanceSummaryCards from "../components/FinanceSummaryCards";
import FinanceCharts from "../components/FinanceCharts";
import TransactionTable from "../../../app/components/transactions/TransactionTable";
import SalesDetailDrawer from "../components/SalesDetailDrawer";
import ExpenseLedger from "../components/ExpenseLedger";

import { useFinancePage } from "../hooks/useFinancePage";
import { useGetTransactionHistoryQuery } from "../../pos/api/posApi";
import { useAppSelector } from "../../../app/store";
import * as S from "./FinancePage.styles";
import * as B from "../../../core/styles/BaseComponents.styles";

export default function SalesFinancialsPage() {
  const [activeTab, setActiveTab] = useState("sales");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const {
    summaryData,
    revenueExpenseData,
    profitData,
    transactions: expenseTransactions,
    loading: financeLoading,
  } = useFinancePage();

  const { data: salesHistory, isLoading: salesLoading } = useGetTransactionHistoryQuery({ pageNumber: 1, pageSize: 50 });
  const { users: staffInformation } = useAppSelector(state => state.users);

  const salesTransactions = useMemo(() => 
    (salesHistory?.data || []).map(order => ({
      id: order.order_id || "",
      type: order.order_type,
      date_time: order.date_time,
      cashier_id: order.cashier_id,
      total: order.total_amount,
      is_void: order.is_void,
      items: order.order_items,
      delivery_information: order.delivery_information,
    }))
  , [salesHistory]);

  const selectedOrder = useMemo(() => 
    salesTransactions.find(t => t.id === selectedOrderId) || null
  , [salesTransactions, selectedOrderId]);

  return (
    <B.PageContainer>
      {/* Module Hub Header */}
      <div className="flex items-center justify-between mb-8">
        <S.PageHeader>
          <h1>Sales & Financials</h1>
          <p>Institutional oversight of revenue streams and operational burn.</p>
        </S.PageHeader>
      </div>

      {/* KPI Stats Strip */}
      <div className="mb-8">
        <FinanceSummaryCards data={summaryData} />
      </div>

      <Tabs.Root value={activeTab} onValueChange={setActiveTab} className="flex flex-col h-[650px]">
        <Tabs.List className="flex border-b border-slate-200 gap-8 mb-6">
          <Tabs.Trigger 
            value="sales" 
            className={`pb-4 text-xs font-black uppercase tracking-widest transition-all ${
              activeTab === 'sales' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            Sales Register
          </Tabs.Trigger>
          <Tabs.Trigger 
            value="expenses" 
            className={`pb-4 text-xs font-black uppercase tracking-widest transition-all ${
              activeTab === 'expenses' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            Operating Expenses
          </Tabs.Trigger>
        </Tabs.List>

        <Tabs.Content value="sales" className="flex-1 min-h-0 flex flex-col gap-6">
          <B.Grid columns={{ default: 1, lg: 3 }} gap="1.5rem" className="h-full">
            <div className="lg:col-span-2 h-full flex flex-col min-h-0">
               <TransactionTable 
                  transactions={salesTransactions}
                  selectedId={selectedOrderId}
                  onSelect={setSelectedOrderId}
                  staffInformation={staffInformation}
                  headerAction={
                    <B.Button variant="outline" size="sm" className="gap-2 bg-white">
                        <ArrowRightLeft size={16} />
                        Transfer Funds
                    </B.Button>
                  }
               />
            </div>
            <div className="lg:col-span-1 h-full">
               <FinanceCharts 
                  revenueExpenseData={revenueExpenseData}
                  profitData={profitData}
               />
            </div>
          </B.Grid>
        </Tabs.Content>

        <Tabs.Content value="expenses" className="flex-1 min-h-0">
          <ExpenseLedger 
            expenses={expenseTransactions} 
            loading={financeLoading} 
          />
        </Tabs.Content>
      </Tabs.Root>

      {/* Sales Detail Side Panel */}
      <SalesDetailDrawer 
        isOpen={!!selectedOrderId}
        onClose={() => setSelectedOrderId(null)}
        order={selectedOrder}
        products={[]} // Will be fetched via hook in real usage or passed down
        onVoid={(id) => console.log("Voiding order:", id)}
      />
    </B.PageContainer>
  );
}
