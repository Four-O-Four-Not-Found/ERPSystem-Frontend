import { BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { TrendingUp } from "lucide-react";
import { SkeletonBase } from "../../../app/components/ui/skeleton";

interface FinanceChartsProps {
  revenueExpenseData: any[];
  profitData: any[];
  loading?: boolean;
}

export default function FinanceCharts({ revenueExpenseData, profitData, loading }: FinanceChartsProps) {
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
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="group rounded-[2.5rem] border border-slate-200 bg-white p-8 shadow-sm transition-all hover:border-blue-400 hover:shadow-xl hover:shadow-blue-900/5">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-black text-slate-900">Revenue Performance</h3>
            <p className="text-sm font-medium text-slate-500">Comparing income streams against operational costs.</p>
          </div>
          <div className="flex gap-2">
            <div className="flex items-center gap-1.5 rounded-full border border-slate-100 bg-slate-50 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-slate-600">
                <div className="h-2 w-2 rounded-full bg-blue-500" />
                Revenue
            </div>
            <div className="flex items-center gap-1.5 rounded-full border border-slate-100 bg-slate-50 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-slate-600">
                <div className="h-2 w-2 rounded-full bg-red-500" />
                Expenses
            </div>
          </div>
        </div>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={revenueExpenseData}>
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
                itemStyle={{ fontSize: '12px', fontWeight: '800', padding: '2px 0' }}
                labelStyle={{ marginBottom: "8px", fontWeight: "900", color: "#1e293b", textTransform: "uppercase", fontSize: "10px", letterSpacing: "0.1em" }}
              />
              <Bar 
                dataKey="revenue" 
                fill="#3b82f6" 
                radius={[6, 6, 6, 6]} 
                barSize={12}
                name="Revenue" 
              />
              <Bar 
                dataKey="expenses" 
                fill="#ef4444" 
                radius={[6, 6, 6, 6]} 
                barSize={12}
                name="Expenses" 
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="group rounded-[2.5rem] border border-slate-200 bg-white p-8 shadow-sm transition-all hover:border-blue-400 hover:shadow-xl hover:shadow-blue-900/5">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-black text-slate-900">Profit Trajectory</h3>
            <p className="text-sm font-medium text-slate-500">Historical net gain trend over the last 6 months.</p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <TrendingUp size={20} />
          </div>
        </div>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={profitData}>
                <defs>
                    <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                </defs>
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
                contentStyle={{
                  backgroundColor: "rgba(255, 255, 255, 0.95)",
                  border: "none",
                  borderRadius: "20px",
                  boxShadow: "0 20px 40px -10px rgba(15, 23, 42, 0.15)",
                  backdropFilter: "blur(10px)",
                  padding: "16px"
                }}
                itemStyle={{ fontSize: '12px', fontWeight: '800', color: '#059669' }}
                labelStyle={{ marginBottom: "8px", fontWeight: "900", color: "#1e293b", textTransform: "uppercase", fontSize: "10px", letterSpacing: "0.1em" }}
              />
              <Area 
                type="monotone" 
                dataKey="profit" 
                stroke="#10b981" 
                strokeWidth={4} 
                fillOpacity={1} 
                fill="url(#colorProfit)" 
                name="Monthly Profit" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
