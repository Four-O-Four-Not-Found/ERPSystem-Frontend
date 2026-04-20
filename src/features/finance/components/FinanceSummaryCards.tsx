import { TrendingUp, TrendingDown, LucideIcon, Info } from "lucide-react";
import { SkeletonBase } from "../../../app/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "../../../app/components/ui/tooltip";
import { StatCard } from "../../../core/styles/Surfaces.styles";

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
      {data.slice(0, 3).map((item, index) => (
        <StatCard
          key={index}
          title={item.label}
          value={item.value}
          icon={item.icon}
          trend={{
            value: parseFloat(item.change.replace(/[^0-9.]/g, "")),
            isUp: item.trend === "up",
            label: "vs prev"
          }}
          className="flex-1"
        />
      ))}
    </div>
  );
}
