import { TrendingUp, TrendingDown } from "lucide-react";
import * as S from "../Dashboard.styles";
import * as B from "../../../core/styles/BaseComponents.styles";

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
}

const KPISection = ({ data }: KPISectionProps) => {
  return (
    <B.Grid columns={{ default: 1, md: 2, lg: 4 }} gap="1.5rem">
      {data.map((kpi) => {
        const Icon = kpi.icon;
        return (
          <S.KPICard key={kpi.id}>
            <div className="flex-1">
              <p className="text-sm text-gray-600">{kpi.label}</p>
              <p className="text-2xl font-semibold text-gray-900 mt-2">{kpi.value}</p>
              <div className="flex items-center gap-1 mt-2">
                {kpi.trend === "up" ? (
                  <TrendingUp size={14} className="text-green-600" />
                ) : (
                  <TrendingDown size={14} className="text-red-600" />
                )}
                <span className={`text-xs font-medium ${kpi.trend === "up" ? "text-green-600" : "text-red-600"}`}>
                  {kpi.change}
                </span>
                <span className="text-xs text-gray-500 ml-1">vs last month</span>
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
