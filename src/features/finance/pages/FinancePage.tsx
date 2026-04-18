import { useState } from "react";
import { 
  PieChart, 
  TrendingUp, 
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  BarChart3
} from "lucide-react";
import * as Tabs from "@radix-ui/react-tabs";

// Components
import PageLayout7030 from "../../../app/components/layout/PageLayout7030";
import FinanceCharts from "../components/FinanceCharts";
import SalesPage from "./SalesPage";
import ExpensesPage from "./ExpensesPage";

// Hooks & API
import { useFinancePage } from "../hooks/useFinancePage";

// Styles
import * as B from "../../../core/styles/BaseComponents.styles";

export default function FinancePage() {
  const [activeTab, setActiveTab] = useState("overview");
  
  // -- OVERVIEW DATA --
  const {
    revenueExpenseData,
    profitData,
  } = useFinancePage();

  const financeStats = [
    { label: "Net Profitability", value: "₱ 1.2M", change: "+14%", trend: "up" },
    { label: "Operating Ratio", value: "62%", change: "-2%", trend: "down" },
    { label: "Cash on Hand", value: "₱ 4.8M", change: "+5%", trend: "up" },
  ];

  // -- RENDER HELPERS --
  const renderOverview = () => (
    <PageLayout7030 
      tableContent={
        <div className="flex-1 flex flex-col min-h-0 bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-sm">
          <div className="p-8 border-b border-slate-50 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">Financial Pulse</h2>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1">Holistic Institutional Analytics</p>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-slate-50 rounded-xl">
                <div className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-600">LIVE FEED</span>
            </div>
          </div>
          <div className="flex-1 overflow-auto p-8 space-y-8">
            <section className="h-[400px]">
               <FinanceCharts revenueExpenseData={revenueExpenseData} profitData={profitData} />
            </section>
            <div className="grid grid-cols-2 gap-8">
                <div className="p-8 bg-slate-50 rounded-[2rem] border border-slate-100">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">Revenue Distribution</h3>
                      <PieChart size={18} className="text-slate-300" />
                    </div>
                    <div className="h-40 flex items-center justify-center text-slate-300 italic text-xs">Analysis in progress...</div>
                </div>
                <div className="p-8 bg-slate-50 rounded-[2rem] border border-slate-100">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">Monthly Growth</h3>
                      <BarChart3 size={18} className="text-slate-300" />
                    </div>
                    <div className="h-40 flex items-center justify-center text-slate-300 italic text-xs">Synthesizing data...</div>
                </div>
            </div>
          </div>
        </div>
      }
      cardContent={
        <div className="space-y-6">
           <div className="p-8 bg-emerald-900 rounded-[2.5rem] text-white shadow-xl">
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-400">Institutional Net Profit</span>
              <h3 className="text-4xl font-black mt-2">₱ 1.2M</h3>
              <div className="mt-8 p-4 bg-white/5 border border-white/10 rounded-2xl">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-black uppercase text-emerald-400">Runway</span>
                    <span className="text-[9px] font-black uppercase text-white">18 MONTHS</span>
                  </div>
                  <div className="mt-2 h-1 w-full bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-400 w-[85%]" />
                  </div>
              </div>
          </div>
          <div className="grid gap-4">
            {financeStats.map((stat, i) => (
              <div key={i} className="p-6 bg-white border border-slate-100 rounded-[2rem] group hover:border-emerald-200 transition-all">
                <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">{stat.label}</span>
                <div className="flex items-end justify-between mt-1">
                  <p className="text-2xl font-black text-slate-900">{stat.value}</p>
                  <div className={`flex items-center gap-1 text-[10px] font-black ${stat.trend === 'up' ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {stat.trend === 'up' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}{stat.change}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      }
    />
  );

  return (
    <B.PageContainer className="p-0 flex flex-col bg-slate-50/50" style={{ height: '100vh', maxHeight: '100vh', gap: 0 }}>
      <div className="flex items-center justify-center" style={{ height: '10vh' }}>
        <Tabs.Root value={activeTab} onValueChange={setActiveTab}>
            <Tabs.List className="bg-white p-1.5 rounded-2xl border border-slate-100 flex gap-1 shadow-sm transition-all duration-500 ease-in-out">
                {[
                  { id: 'overview', label: 'Overview', icon: PieChart },
                  { id: 'sales', label: 'Sales Ledger', icon: TrendingUp },
                  { id: 'expenses', label: 'Expenses', icon: TrendingDown },
                ].map(tab => (
                    <Tabs.Trigger 
                        key={tab.id}
                        value={tab.id}
                        className="px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 data-[state=active]:bg-slate-900 data-[state=active]:text-white text-slate-400 hover:text-slate-600"
                    >
                        <tab.icon size={14} />
                        {tab.label}
                    </Tabs.Trigger>
                ))}
            </Tabs.List>
        </Tabs.Root>
      </div>

      <div className="flex-1 min-h-0 overflow-hidden" style={{ height: '90vh' }}>
        <div className="h-full w-full transition-opacity duration-500 ease-in-out">
          {activeTab === 'overview' && renderOverview()}
          {activeTab === 'sales' && <SalesPage />}
          {activeTab === 'expenses' && <ExpensesPage />}
        </div>
      </div>
    </B.PageContainer>
  );
}
