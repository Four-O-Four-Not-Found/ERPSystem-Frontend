import { 
  ComposedChart, 
  Bar, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend,
  ReferenceLine
} from "recharts";
import { TrendingUp, BarChart3, PieChart } from "lucide-react";
import { SkeletonBase } from "../../../app/components/ui/skeleton";
import { useMemo } from "react";

interface FinanceChartsProps {
  data: any[];
  loading?: boolean;
}

export default function FinanceCharts({ data, loading }: FinanceChartsProps) {
  const processedData = useMemo(() => {
    return (data || []).map(item => ({
      ...item,
      revenue: Number(item.revenue || 0),
      expenses: Number(item.expenses || 0),
      negativeExpenses: -Number(item.expenses || 0),
      profit: Number(item.profit || 0)
    }));
  }, [data]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {[1, 2].map((i) => (
          <div key={i} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <SkeletonBase width="40%" height="20px" />
            <SkeletonBase width="100%" height="240px" className="mt-4" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 pb-4">
      {/* Master Combo Chart: Fiscal Performance */}
      <div className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:border-blue-400 hover:shadow-xl hover:shadow-blue-900/5">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Master Fiscal Performance</h3>
            <p className="text-xs font-medium text-slate-500">Comprehensive view of Revenue, Committed Expenses, and Net Profit.</p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-50 text-slate-600 border border-slate-100">
            <TrendingUp size={24} />
          </div>
        </div>
        
        <div className="h-[400px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={processedData} stackOffset="sign">
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis 
                dataKey="month" 
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#94a3b8", fontSize: 11, fontWeight: 700 }} 
                dy={10}
              />
              <YAxis 
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#94a3b8", fontSize: 11, fontWeight: 700 }} 
                dx={-10}
              />
              <Tooltip
                cursor={{ fill: '#f8fafc' }}
                contentStyle={{
                  backgroundColor: "rgba(255, 255, 255, 0.95)",
                  border: "none",
                  borderRadius: "16px",
                  boxShadow: "0 20px 40px -10px rgba(15, 23, 42, 0.15)",
                  backdropFilter: "blur(10px)",
                  padding: "12px"
                }}
                itemStyle={{ fontSize: '11px', fontWeight: '800' }}
                labelStyle={{ marginBottom: "6px", fontWeight: "900", color: "#1e293b", textTransform: "uppercase", fontSize: "10px", letterSpacing: "0.1em" }}
              />
              <Legend 
                verticalAlign="top" 
                align="right" 
                height={36}
                iconType="circle"
                wrapperStyle={{
                  fontSize: '10px',
                  fontWeight: '900',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  paddingBottom: '20px'
                }}
              />
              <ReferenceLine y={0} stroke="#cbd5e1" strokeWidth={2} />
              
              <Bar 
                dataKey="revenue" 
                fill="#3b82f6" 
                radius={[4, 4, 0, 0]} 
                barSize={32}
                name="Revenue (Inflow)" 
                stackId="stack"
              />
              <Bar 
                dataKey="negativeExpenses" 
                fill="#f43f5e" 
                radius={[0, 0, 4, 4]} 
                barSize={32}
                name="Expenses (Outflow)" 
                stackId="stack"
              />
              <Line 
                type="monotone" 
                dataKey="profit" 
                stroke="#10b981" 
                strokeWidth={4}
                dot={{ fill: "#10b981", strokeWidth: 2, r: 4, stroke: "#fff" }}
                activeDot={{ r: 6, strokeWidth: 0 }}
                name="Net Profit"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
