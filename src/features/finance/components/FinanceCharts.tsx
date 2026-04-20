import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { TrendingUp, BarChart3 } from "lucide-react";
import { SkeletonBase } from "../../../app/components/ui/skeleton";

interface FinanceChartsProps {
  data: any[];
  loading?: boolean;
}

export default function FinanceCharts({ data, loading }: FinanceChartsProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[1, 2].map((i) => (
          <div key={i} className="rounded-[2.5rem] border border-slate-200 bg-white p-8 shadow-sm">
            <SkeletonBase width="40%" height="20px" />
            <SkeletonBase width="100%" height="300px" className="mt-8" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-8">
      {/* Chart 1: Revenue Comparison */}
      <div className="group rounded-[2.5rem] border border-slate-200 bg-white p-8 shadow-sm transition-all hover:border-blue-400 hover:shadow-xl hover:shadow-blue-900/5">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-black text-slate-900">Revenue Performance</h3>
            <p className="text-sm font-medium text-slate-500">Comparing current revenue from the rest of the year.</p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <BarChart3 size={20} />
          </div>
        </div>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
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
                  borderRadius: "20px",
                  boxShadow: "0 20px 40px -10px rgba(15, 23, 42, 0.15)",
                  backdropFilter: "blur(10px)",
                  padding: "16px"
                }}
                itemStyle={{ fontSize: '12px', fontWeight: '800' }}
                labelStyle={{ marginBottom: "8px", fontWeight: "900", color: "#1e293b", textTransform: "uppercase", fontSize: "10px", letterSpacing: "0.1em" }}
              />
              <Bar 
                dataKey="revenue" 
                fill="#3b82f6" 
                radius={[6, 6, 6, 6]} 
                barSize={20}
                name="Revenue" 
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart 2: Profit - Loss */}
      <div className="group rounded-[2.5rem] border border-slate-200 bg-white p-8 shadow-sm transition-all hover:border-emerald-400 hover:shadow-xl hover:shadow-emerald-900/5">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-black text-slate-900">Profit - Loss</h3>
            <p className="text-sm font-medium text-slate-500">Comparative analysis of income vs operational expenditure.</p>
          </div>
          <div className="flex gap-2">
            <div className="flex items-center gap-1.5 rounded-full border border-slate-100 bg-slate-50 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-slate-600">
                <div className="h-2 w-2 rounded-full bg-emerald-500" />
                Inflow
            </div>
            <div className="flex items-center gap-1.5 rounded-full border border-slate-100 bg-slate-50 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-slate-600">
                <div className="h-2 w-2 rounded-full bg-rose-500" />
                Loss
            </div>
          </div>
        </div>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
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
                  borderRadius: "20px",
                  boxShadow: "0 20px 40px -10px rgba(15, 23, 42, 0.15)",
                  backdropFilter: "blur(10px)",
                  padding: "16px"
                }}
                itemStyle={{ fontSize: '12px', fontWeight: '800' }}
                labelStyle={{ marginBottom: "8px", fontWeight: "900", color: "#1e293b", textTransform: "uppercase", fontSize: "10px", letterSpacing: "0.1em" }}
              />
              <Bar 
                dataKey="revenue" 
                fill="#10b981" 
                radius={[4, 4, 4, 4]} 
                barSize={8}
                name="Revenue" 
              />
              <Bar 
                dataKey="expenses" 
                fill="#f43f5e" 
                radius={[4, 4, 4, 4]} 
                barSize={8}
                name="Expenses" 
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
