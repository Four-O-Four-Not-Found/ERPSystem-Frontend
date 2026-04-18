import { ArrowUpRight, ArrowDownRight, Clock, Building2, User } from "lucide-react";

interface ARItem {
  customer: string;
  amount: number;
  due_date: string;
  status: "pending" | "overdue";
}

interface APItem {
  vendor: string;
  amount: number;
  due_date: string;
  status: "pending" | "overdue";
}

interface CashFlowGridProps {
  receivables: ARItem[];
  payables: APItem[];
  liquidity: {
    current_cash: number;
    receivables: number;
    payables: number;
    net_forecast: number;
  };
}

export default function CashFlowGrid({ receivables, payables, liquidity }: CashFlowGridProps) {
  return (
    <div className="flex flex-col gap-8 h-full">
      {/* Liquidity Forecast Banner */}
      <div className="relative overflow-hidden bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-2xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-400 mb-2">Net Liquidity Forecast</p>
            <h3 className="text-5xl font-black tracking-tighter">
              ₱ {liquidity.net_forecast.toLocaleString()}
            </h3>
            <p className="text-xs text-slate-400 mt-4 max-w-sm font-medium leading-relaxed">
              Consolidated position accounting for current cash on hand plus expected inflows minus upcoming obligations.
            </p>
          </div>
          
          <div className="flex gap-4">
               <div className="p-6 bg-white/5 border border-white/10 rounded-3xl backdrop-blur-sm">
                  <p className="text-[9px] font-black uppercase tracking-widest text-slate-500 mb-1">Current Cash</p>
                  <p className="text-xl font-black">₱ {liquidity.current_cash.toLocaleString()}</p>
               </div>
               <div className="p-6 bg-emerald-500/10 border border-emerald-500/20 rounded-3xl backdrop-blur-sm">
                  <p className="text-[9px] font-black uppercase tracking-widest text-emerald-500 mb-1">Inflow (AR)</p>
                  <p className="text-xl font-black text-emerald-400">+₱ {liquidity.receivables.toLocaleString()}</p>
               </div>
               <div className="p-6 bg-rose-500/10 border border-rose-500/20 rounded-3xl backdrop-blur-sm">
                  <p className="text-[9px] font-black uppercase tracking-widest text-rose-500 mb-1">Outflow (AP)</p>
                  <p className="text-xl font-black text-rose-400">-₱ {liquidity.payables.toLocaleString()}</p>
               </div>
          </div>
        </div>
        
        {/* Subtle background decoration */}
        <div className="absolute -right-24 -top-24 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute -left-24 -bottom-24 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 flex-1 min-h-0">
        {/* Accounts Receivable Section */}
        <div className="flex flex-col bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-8 border-b border-slate-50 flex items-center justify-between">
            <div>
              <h4 className="text-sm font-black uppercase tracking-widest text-slate-900">Accounts Receivable</h4>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Expected Sales Inflows</p>
            </div>
            <div className="h-10 w-10 bg-emerald-50 text-emerald-500 rounded-xl flex items-center justify-center">
              <ArrowUpRight size={20} />
            </div>
          </div>
          <div className="flex-1 overflow-auto p-4 space-y-3">
            {receivables.map((item, i) => (
              <div key={i} className="group p-5 bg-slate-50/50 hover:bg-white hover:shadow-xl hover:shadow-emerald-900/5 border border-transparent hover:border-emerald-100 rounded-3xl transition-all">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 bg-white rounded-2xl border border-slate-100 flex items-center justify-center text-slate-400 group-hover:text-emerald-500 transition-colors">
                      <User size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-black text-slate-900">{item.customer}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Clock size={12} className="text-slate-400" />
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Due {new Date(item.due_date).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-black text-slate-900">₱ {item.amount.toLocaleString()}</p>
                    <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest ${
                      item.status === 'overdue' ? 'bg-rose-50 text-rose-500' : 'bg-emerald-50 text-emerald-500'
                    }`}>
                      {item.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Accounts Payable Section */}
        <div className="flex flex-col bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-8 border-b border-slate-50 flex items-center justify-between">
            <div>
              <h4 className="text-sm font-black uppercase tracking-widest text-slate-900">Accounts Payable</h4>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Vendor & Project Obligations</p>
            </div>
            <div className="h-10 w-10 bg-rose-50 text-rose-500 rounded-xl flex items-center justify-center">
              <ArrowDownRight size={20} />
            </div>
          </div>
          <div className="flex-1 overflow-auto p-4 space-y-3">
            {payables.map((item, i) => (
              <div key={i} className="group p-5 bg-slate-50/50 hover:bg-white hover:shadow-xl hover:shadow-rose-900/5 border border-transparent hover:border-rose-100 rounded-3xl transition-all">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 bg-white rounded-2xl border border-slate-100 flex items-center justify-center text-slate-400 group-hover:text-rose-500 transition-colors">
                      <Building2 size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-black text-slate-900">{item.vendor}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Clock size={12} className="text-slate-400" />
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Due {new Date(item.due_date).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-black text-slate-900">₱ {item.amount.toLocaleString()}</p>
                    <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest ${
                      item.status === 'overdue' ? 'bg-rose-50 text-rose-500' : 'bg-blue-50 text-blue-500'
                    }`}>
                      {item.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
