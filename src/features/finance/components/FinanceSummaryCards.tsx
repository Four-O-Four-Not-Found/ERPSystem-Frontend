import { TrendingUp, TrendingDown, LucideIcon } from "lucide-react";
import { SkeletonBase } from "../../../app/components/ui/skeleton";

interface SummaryItem {
  label: string;
  value: string;
  change: string;
  trend: "up" | "down";
  icon: LucideIcon;
}

interface FinanceSummaryCardsProps {
  data: SummaryItem[];
  loading?: boolean;
}

export default function FinanceSummaryCards({ data, loading }: FinanceSummaryCardsProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
            <SkeletonBase width="40%" height="12px" />
            <SkeletonBase width="80%" height="32px" className="mt-4" />
            <SkeletonBase width="60%" height="16px" className="mt-4" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {data.map((item, index) => {
        const Icon = item.icon;
        const isExpense = item.label.toLowerCase().includes("expense");
        const isPositiveTrend = item.trend === "up";
        const trendColor = isExpense 
          ? (isPositiveTrend ? "text-red-500 bg-red-50" : "text-emerald-500 bg-emerald-50")
          : (isPositiveTrend ? "text-emerald-500 bg-emerald-50" : "text-red-500 bg-red-50");

        return (
          <div key={index} className="group relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm transition-all hover:border-blue-400 hover:shadow-xl hover:shadow-blue-900/5">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">{item.label}</p>
                <p className="mt-3 text-3xl font-black text-slate-900">{item.value}</p>
                <div className="mt-4 flex items-center gap-2">
                  <div className={`flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-black uppercase tracking-wider ${trendColor}`}>
                    {isPositiveTrend ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                    {item.change}
                  </div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">vs prev period</span>
                </div>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-50 text-slate-400 transition-colors group-hover:bg-blue-600 group-hover:text-white">
                <Icon size={24} />
              </div>
            </div>
            <div className="absolute -bottom-1 -right-1 opacity-5 transition-transform group-hover:scale-110">
                <Icon size={100} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
