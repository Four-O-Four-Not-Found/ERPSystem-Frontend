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
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("all");

  const salesTransactions = useMemo(() => {
    let filtered = (salesHistory?.data || []).map(order => ({
      id: order.order_id || "",
      type: order.order_type,
      date_time: order.date_time,
      cashier_id: order.cashier_id,
      total: order.total_amount,
      is_void: order.is_void,
      items: order.order_items,
      delivery_information: order.delivery_information,
    }));

    if (searchQuery) {
      filtered = filtered.filter(t => 
        t.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.cashier_id.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (filterType !== "all") {
      filtered = filtered.filter(t => t.type === filterType);
    }

    return filtered;
  }, [salesHistory, searchQuery, filterType]);

  const selectedOrder = useMemo(() => 
    salesTransactions.find(t => t.id === selectedOrderId) || null
  , [salesTransactions, selectedOrderId]);

  return (
    <S.FinanceContainer>
      {/* Module Hub Header */}
      <div className="flex items-center justify-between shrink-0">
        <S.PageHeader>
          <h1>Financial Ledger</h1>
        </S.PageHeader>
      </div>

      {/* KPI Stats Strip */}
      <div className="h-[25%] min-h-[140px] shrink-0">
        <FinanceSummaryCards data={summaryData} />
      </div>

      <Tabs.Root value={activeTab} onValueChange={setActiveTab} className="flex-1 min-h-0 flex flex-col mt-4">
        <Tabs.List className="flex border-b border-slate-200 gap-8 mb-4 shrink-0">
          <Tabs.Trigger 
            value="sales" 
            className={`pb-3 text-[11px] font-black uppercase tracking-widest transition-all ${
              activeTab === 'sales' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            Sales Register
          </Tabs.Trigger>
          <Tabs.Trigger 
            value="expenses" 
            className={`pb-3 text-[11px] font-black uppercase tracking-widest transition-all ${
              activeTab === 'expenses' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            Operating Expenses
          </Tabs.Trigger>
        </Tabs.List>

        <Tabs.Content value="sales" className="flex-1 min-h-0 flex flex-col gap-6 outline-none">
          <div className="flex-1 min-h-0 overflow-hidden">
             <TransactionTable 
                transactions={salesTransactions}
                selectedId={selectedOrderId}
                onSelect={setSelectedOrderId}
                staffInformation={staffInformation}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                filterType={filterType}
                setFilterType={setFilterType}
             />
          </div>
        </Tabs.Content>

        <Tabs.Content value="expenses" className="flex-1 min-h-0 outline-none">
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
        products={[]} 
        onVoid={(id) => console.log("Voiding order:", id)}
      />
    </S.FinanceContainer>
  );
}
