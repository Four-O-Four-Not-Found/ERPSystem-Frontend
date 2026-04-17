import { TrendingUp, TrendingDown } from "lucide-react";
import * as S from "../Dashboard.styles";
import * as B from "../../../core/styles/BaseComponents.styles";
import { SkeletonBase } from "../ui/skeleton";
interface KPIItem {
  id: string;
  label: string;
  value: string;
  change: string;
  trend: string;
  icon: any;
}

interface KPISectionProps {
  data: KPIItem[];
  loading?: boolean;
}

const KPISection = ({ data, loading }: KPISectionProps) => {
  if (loading) {
    return (
      <B.Grid columns={{ default: 1, md: 2, lg: 4 }} gap="1.5rem">
        {[1, 2, 3, 4].map((i) => (
          <S.KPICard key={i}>
            <div className="flex-1">
              <SkeletonBase width="60%" height="14px" />
              <SkeletonBase width="80%" height="28px" className="mt-2" />
              <SkeletonBase width="40%" height="12px" className="mt-2" />
            </div>
            <S.KPIIconWrapper>
              <SkeletonBase width="100%" height="100%" borderRadius="50%" />
            </S.KPIIconWrapper>
          </S.KPICard>
        ))}
      </B.Grid>
    );
  }

  return (
    <B.Grid columns={{ default: 1, md: 2, lg: 4 }} gap="1.5rem">
      {data.map((kpi) => {
        const Icon = kpi.icon;
        return (
          <S.KPICard key={kpi.id}>
            <div className="flex-1">
              <p className="text-sm text-gray-600 font-medium">{kpi.label}</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">{kpi.value}</p>
              <div className="flex items-center gap-1 mt-2">
                {kpi.trend === "up" ? (
                  <TrendingUp size={14} className="text-emerald-600" />
                ) : (
                  <TrendingDown size={14} className="text-rose-600" />
                )}
                <span className={`text-xs font-bold ${kpi.trend === "up" ? "text-emerald-600" : "text-rose-600"}`}>
                  {kpi.change}
                </span>
                <span className="text-xs text-slate-400 ml-1">vs last month</span>
              </div>
            </div>
            <S.KPIIconWrapper>
              <Icon size={20} />
            </S.KPIIconWrapper>
          </S.KPICard>
        );
      })}
    </B.Grid>
  );
};

export default KPISection;
