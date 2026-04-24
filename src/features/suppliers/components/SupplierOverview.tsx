import { cn } from "../../../app/components/ui/utils";

interface SupplierOverviewProps {
	vendorSummary: any[];
}

export default function SupplierOverview({
	vendorSummary,
}: SupplierOverviewProps) {
	return (
		<div className="h-full overflow-auto custom-scrollbar bg-slate-50/20 p-5 dark:bg-[#121a25]">
			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
				{vendorSummary.map((item, idx) => (
					<div
						key={idx}
						className="bg-card border border-border rounded-2xl p-6 shadow-sm group hover:border-primary/20 transition-all flex flex-col justify-between min-h-[120px]"
					>
						<div>
							<p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1">
								{item.metric}
							</p>
							<p className="text-2xl font-black text-slate-900 uppercase tracking-tight">
								{item.value}
							</p>
						</div>
						<div className="mt-6 flex items-center justify-between">
							<span
								className={cn(
									"text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full bg-slate-100",
									item.status === "ACTIVE"
										? "text-emerald-600 bg-emerald-50"
										: item.status === "AVERAGE"
											? "text-blue-600 bg-blue-50"
											: item.status === "OPEN"
												? "text-amber-600 bg-amber-50"
												: "text-slate-500 bg-slate-100",
								)}
							>
								{item.status}
							</span>
							<div
								className={cn(
									"h-2 w-2 rounded-full",
									item.status === "ACTIVE"
										? "bg-emerald-500 animate-pulse"
										: "bg-slate-300",
								)}
							/>
						</div>
					</div>
				))}
			</div>
		</div>
	);
}
