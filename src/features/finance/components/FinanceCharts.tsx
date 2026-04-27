import {
	BarChart,
	Bar,
	XAxis,
	YAxis,
	CartesianGrid,
	Tooltip,
	ResponsiveContainer,
	Cell,
	LabelList,
} from "recharts";
import { TrendingUp, Calculator } from "lucide-react";
import { SkeletonBase } from "../../../app/components/ui/skeleton";
import { useMemo } from "react";

interface FinanceChartsProps {
	data: any[];
	loading?: boolean;
}

export default function FinanceCharts({ data, loading }: FinanceChartsProps) {
	const waterfallData = useMemo(() => {
		if (!data || data.length === 0) return [];

		// Aggregate totals for the period
		const totalRevenue = data.reduce(
			(acc, curr) => acc + (Number(curr.revenue) || 0),
			0,
		);
		const totalExpenses = data.reduce(
			(acc, curr) => acc + (Number(curr.expenses) || 0),
			0,
		);
		const totalProfit = totalRevenue - totalExpenses;

		// Waterfall steps: [Start, End]
		return [
			{
				name: "Gross Revenue",
				display: totalRevenue,
				range: [0, totalRevenue],
				color: "#3b82f6",
				type: "total",
			},
			{
				name: "Total Expenses",
				display: totalExpenses,
				range: [totalRevenue, totalRevenue - totalExpenses],
				color: "#f43f5e",
				type: "step",
			},
			{
				name: "Net Profit",
				display: totalProfit,
				range: [0, totalProfit],
				color: "#10b981",
				type: "total",
			},
		];
	}, [data]);

	const formatCurrency = (value: number) => {
		return new Intl.NumberFormat("en-PH", {
			style: "currency",
			currency: "PHP",
			maximumFractionDigits: 0,
		}).format(value);
	};

	if (loading) {
		return (
			<div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
				<SkeletonBase width="40%" height="24px" />
				<SkeletonBase width="100%" height="400px" className="mt-8" />
			</div>
		);
	}

	return (
		<div className="grid grid-cols-1 gap-6 pb-4">
			{/* Master Financial Waterfall: The Calculation */}
			<div className="group rounded-3xl border border-border bg-card p-4 sm:p-8 shadow-sm transition-all hover:border-primary/50 hover:shadow-2xl hover:shadow-primary/5">
				<div className="mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
					<div>
						<div className="flex items-center gap-3 mb-2">
							<div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
								<Calculator size={16} />
							</div>
							<h3 className="text-xl font-black text-foreground uppercase tracking-tight">
								The Calculation
							</h3>
						</div>
						<p className="text-sm font-medium text-mutedForeground">
							A structural waterfall overview of your financial bridge from
							Gross Revenue to Net Profit.
						</p>
					</div>
					<div className="hidden sm:flex flex-col items-end">
						<span className="text-[10px] font-black uppercase tracking-widest text-mutedForeground mb-1">
							Fiscal Status
						</span>
						<div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/10 text-emerald-500 rounded-full border border-emerald-500/20">
							<TrendingUp size={14} />
							<span className="text-xs font-bold uppercase tracking-wide">
								Optimized
							</span>
						</div>
					</div>
				</div>

				<div className="h-[350px] sm:h-[450px] w-full">
					<ResponsiveContainer width="100%" height="100%">
						<BarChart
							data={waterfallData}
							margin={{ top: 20, right: 10, left: -20, bottom: 20 }}
						>
							<CartesianGrid
								strokeDasharray="3 3"
								vertical={false}
								stroke="currentColor"
								className="text-border/50"
							/>
							<XAxis
								dataKey="name"
								axisLine={false}
								tickLine={false}
								tick={{ fill: "currentColor", fontSize: 10, fontWeight: 800 }}
								className="text-mutedForeground"
								dy={15}
							/>
							<YAxis
								axisLine={false}
								tickLine={false}
								tickFormatter={(value) => `₱${(value / 1000).toFixed(0)}k`}
								tick={{ fill: "currentColor", fontSize: 9, fontWeight: 700 }}
								className="text-mutedForeground"
								dx={-10}
							/>
							<Tooltip
								cursor={{ fill: "currentColor", className: "text-muted/10" }}
								content={({ active, payload }) => {
									if (active && payload && payload.length) {
										const data = payload[0].payload;
										return (
											<div className="rounded-2xl bg-slate-900 dark:bg-slate-800 p-4 shadow-2xl border border-slate-700">
												<p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">
													{data.name}
												</p>
												<p className="text-lg font-black text-white">
													{formatCurrency(data.display)}
												</p>
												<div className="mt-2 pt-2 border-t border-slate-700">
													<p className="text-[9px] font-bold text-slate-500 italic">
														{data.type === "total"
															? "Final standing value"
															: "Structural deduction step"}
													</p>
												</div>
											</div>
										);
									}
									return null;
								}}
							/>

							<Bar dataKey="range" radius={[8, 8, 8, 8]} barSize={40}>
								{waterfallData.map((entry, index) => (
									<Cell
										key={`cell-${index}`}
										fill={entry.color}
										fillOpacity={0.9}
									/>
								))}
								<LabelList
									dataKey="display"
									position="top"
									content={(props: any) => {
										const { x, y, width, value } = props;
										return (
											<text
												x={x + width / 2}
												y={y - 12}
												fill="currentColor"
												textAnchor="middle"
												fontSize={10}
												fontWeight={900}
												className="font-primary text-foreground"
											>
												{formatCurrency(value)}
											</text>
										);
									}}
								/>
							</Bar>
						</BarChart>
					</ResponsiveContainer>
				</div>

				<div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4">
					{waterfallData.map((item, idx) => (
						<div
							key={idx}
							className="p-4 rounded-2xl bg-muted/30 border border-border"
						>
							<div className="flex items-center gap-2 mb-1">
								<div
									className="h-2 w-2 rounded-full"
									style={{ backgroundColor: item.color }}
								/>
								<span className="text-[10px] font-black uppercase tracking-widest text-mutedForeground">
									{item.name}
								</span>
							</div>
							<p className="text-lg font-black text-foreground">
								{formatCurrency(item.display)}
							</p>
						</div>
					))}
				</div>
			</div>
		</div>
	);
}
