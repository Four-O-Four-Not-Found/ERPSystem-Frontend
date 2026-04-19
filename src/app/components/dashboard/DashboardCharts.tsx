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
  layout?: "grid" | "stacked";
}

const DashboardCharts = ({ data, loading, layout = "grid" }: DashboardChartsProps) => {
  if (loading) {
    return (
      <B.Grid columns={{ default: 1, lg: layout === "grid" ? 2 : 1 }} gap="1.5rem">
        {[1, 2].map((i) => (
          <S.ChartCard key={i}>
            <SkeletonBase width="40%" height="20px" />
            <SkeletonBase width="100%" height="300px" className="mt-4" />
          </S.ChartCard>
        ))}
      </B.Grid>
    );
  }

  const chartContent = (
    <>
      <S.ChartCard className="border-none shadow-none p-0">
        <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400">Revenue Velocity // Monthly</h3>
            <div className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-[10px] font-black uppercase tracking-widest">Live Stream</div>
        </div>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
            <XAxis dataKey="month" tick={{ fill: "#94a3b8", fontSize: 10, fontWeight: 900 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#94a3b8", fontSize: 10, fontWeight: 900 }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: "white",
                border: "1px solid #e2e8f0",
                borderRadius: "12px",
                boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)",
              }}
            />
            <Line
              type="monotone"
              dataKey="revenue"
              stroke="#3b82f6"
              strokeWidth={4}
              dot={{ fill: "#3b82f6", r: 4, strokeWidth: 2, stroke: "#fff" }}
              activeDot={{ r: 6, strokeWidth: 0 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </S.ChartCard>

      <S.ChartCard className="border-none shadow-none p-0">
        <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400">Order Throughput // Performance</h3>
            <div className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-black uppercase tracking-widest">Node Metrics</div>
        </div>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
            <XAxis dataKey="month" tick={{ fill: "#94a3b8", fontSize: 10, fontWeight: 900 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#94a3b8", fontSize: 10, fontWeight: 900 }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: "white",
                border: "1px solid #e2e8f0",
                borderRadius: "12px",
              }}
            />
            <Bar dataKey="orders" fill="#10b981" radius={[4, 4, 0, 0]} barSize={40} />
          </BarChart>
        </ResponsiveContainer>
      </S.ChartCard>
    </>
  );

  return (
    <B.Grid columns={{ default: 1, lg: layout === "grid" ? 2 : 1 }} gap="4rem">
      {chartContent}
    </B.Grid>
  );
};

export default DashboardCharts;
