import { TrendingUp, TrendingDown } from "lucide-react";
import * as S from "../Dashboard.styles";
import * as B from "../../../core/styles/BaseComponents.styles";
import { SkeletonBase } from "../ui/skeleton";
import { KPIItem } from "../../../core/types/dashboard";

interface KPISectionProps {
  data: KPIItem[];
  loading?: boolean;
}

const KPISection = ({ data, loading }: KPISectionProps) => {
  if (loading) {
    return (
      <B.Grid columns={{ default: 1, md: 3 }} gap="1rem">
        {[1, 2, 3].map((i) => (
          <S.KPICard key={i}>
            <div className="flex-1">
              <SkeletonBase width="40%" height="12px" />
              <SkeletonBase width="70%" height="32px" className="mt-4" />
              <SkeletonBase width="30%" height="10px" className="mt-4" />
            </div>
            <S.KPIIconWrapper>
              <SkeletonBase width="100%" height="100%" borderRadius="1rem" />
            </S.KPIIconWrapper>
          </S.KPICard>
        ))}
      </B.Grid>
    );
  }

  return (
    <B.Grid columns={{ default: 1, md: 3 }} gap="1rem">
      {data.map((kpi) => {
        const Icon = kpi.icon;
        return (
          <S.KPICard key={kpi.id}>
            <div className="flex-1">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1">{kpi.label}</p>
              <p className="text-2xl font-black text-slate-900 tracking-tighter">{kpi.value}</p>
              <div className="flex items-center gap-2 mt-2">
                 <div className={`flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-tight ${
                    kpi.trend === "up" ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
                 }`}>
                    {kpi.change}
                 </div>
                 <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Growth vs Prev</span>
              </div>
            </div>
            <S.KPIIconWrapper className="kpi-icon-row">
              <Icon size={24} />
            </S.KPIIconWrapper>
          </S.KPICard>
        );
      })}
    </B.Grid>
  );
};

export default KPISection;
