import { TrendingUp, TrendingDown, LucideIcon, Info } from "lucide-react";
import { SkeletonBase } from "../../../app/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "../../../app/components/ui/tooltip";

interface SummaryItem {
  label: string;
  value: string;
  change: string;
  trend: "up" | "down";
  icon: LucideIcon;
  description?: string;
}

interface FinanceSummaryCardsProps {
  data: SummaryItem[];
  loading?: boolean;
}

export default function FinanceSummaryCards({ data, loading }: FinanceSummaryCardsProps) {
  if (loading) {
    return (
      <div className="flex flex-col gap-4">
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
    <div className="flex gap-4 h-full">
      {data.slice(0, 3).map((item, index) => {
        const Icon = item.icon;
        const isExpense = item.label.toLowerCase().includes("expense");
        const isPositiveTrend = item.trend === "up";
        const trendColor = isExpense 
          ? (isPositiveTrend ? "text-red-500 bg-red-50" : "text-emerald-500 bg-emerald-50")
          : (isPositiveTrend ? "text-emerald-500 bg-emerald-50" : "text-red-500 bg-red-50");

        return (
          <div key={index} className="flex-1 group relative overflow-hidden rounded-[1.5rem] border border-slate-200 bg-white p-4 shadow-sm transition-all hover:border-blue-400 hover:shadow-xl hover:shadow-blue-900/5">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 font-mono">{item.label}</p>
                  {item.description && (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button className="text-slate-300 hover:text-slate-500 transition-colors">
                          <Info size={10} />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="top" className="max-w-[200px] text-[10px] font-medium leading-relaxed">
                        {item.description}
                      </TooltipContent>
                    </Tooltip>
                  )}
                </div>
                <p className="mt-1 text-2xl font-black text-slate-900">{item.value}</p>
                <div className="mt-2 flex items-center gap-2">
                  <div className={`flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider ${trendColor}`}>
                    {isPositiveTrend ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                    {item.change}
                  </div>
                </div>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 text-slate-400 transition-colors group-hover:bg-blue-600 group-hover:text-white">
                <Icon size={18} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
