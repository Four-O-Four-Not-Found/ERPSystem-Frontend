import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import * as S from "../Dashboard.styles";
import * as B from "../../../core/styles/BaseComponents.styles";
import { SkeletonBase } from "../ui/skeleton";

interface ChartData {
  month: string;
  revenue: number;
  orders: number;
}

interface DashboardChartsProps {
  data: ChartData[];
  loading?: boolean;
}

const DashboardCharts = ({ data, loading }: DashboardChartsProps) => {
  if (loading) {
    return (
      <B.Grid columns={{ default: 1, lg: 2 }} gap="1.5rem">
        {[1, 2].map((i) => (
          <S.ChartCard key={i}>
            <SkeletonBase width="40%" height="20px" />
            <SkeletonBase width="100%" height="250px" className="mt-4" />
          </S.ChartCard>
        ))}
      </B.Grid>
    );
  }

  return (
    <B.Grid columns={{ default: 1, lg: 2 }} gap="1.5rem">
      <S.ChartCard>
        <h3>Revenue Trend</h3>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="month" tick={{ fill: "#6b7280", fontSize: 12 }} />
            <YAxis tick={{ fill: "#6b7280", fontSize: 12 }} />
            <Tooltip
              contentStyle={{
                backgroundColor: "white",
                border: "1px solid #e5e7eb",
                borderRadius: "8px",
              }}
            />
            <Line
              type="monotone"
              dataKey="revenue"
              stroke="#3b82f6"
              strokeWidth={2}
              dot={{ fill: "#3b82f6" }}
            />
          </LineChart>
        </ResponsiveContainer>
      </S.ChartCard>

      <S.ChartCard>
        <h3>Orders per Month</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="month" tick={{ fill: "#6b7280", fontSize: 12 }} />
            <YAxis tick={{ fill: "#6b7280", fontSize: 12 }} />
            <Tooltip
              contentStyle={{
                backgroundColor: "white",
                border: "1px solid #e5e7eb",
                borderRadius: "8px",
              }}
            />
            <Bar dataKey="orders" fill="#3b82f6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </S.ChartCard>
    </B.Grid>
  );
};

export default DashboardCharts;
