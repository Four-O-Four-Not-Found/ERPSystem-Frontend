import { useMemo } from "react";
import {
	Box,
	TrendingUp,
	ArrowUpRight,
	ArrowRight,
	Warehouse as WarehouseIcon,
} from "lucide-react";
import * as B from "../../../core/styles/BaseComponents.styles";
import { cn } from "../../../app/components/ui/utils";
import { Skeleton } from "../../../app/components/ui/skeleton";

interface InventoryOverviewProps {
	inventoryHealth: any[];
	warehouseValuations: any[];
	warehouses: any[];
	setSelectedWarehouseId: (id: number | null) => void;
	setActiveTab: (tab: string) => void;
	onOpenAddWarehouse: () => void;
	isAdmin: boolean;
	loading: boolean;
}

export default function InventoryOverview({
	inventoryHealth,
	warehouseValuations,
	warehouses,
	setSelectedWarehouseId,
	setActiveTab,
	onOpenAddWarehouse,
	isAdmin,
	loading,
}: InventoryOverviewProps) {
	const stockSummaryData = useMemo(
		() => [
			{
				category: "In Stock Assets",
				count: inventoryHealth.filter((p: any) => p.health_status === "in_stock")
					.length,
				status: "OPTIMAL",
			},
			{
				category: "Low Stock Criticality",
				count: inventoryHealth.filter((p: any) => p.health_status === "low_stock")
					.length,
				status: "WARNING",
			},
			{
				category: "Stock Outage",
				count: inventoryHealth.filter((p: any) => p.health_status === "out_of_stock")
					.length,
				status: "CRITICAL",
			},
			{
				category: "Total Active SKUs",
				count: inventoryHealth.length,
				status: "SYSTEM",
			},
		],
		[inventoryHealth],
	);

	return (
		<div className="p-8 overflow-auto h-full custom-scrollbar bg-slate-50/20">
			<div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
				{stockSummaryData.map((stat) => (
					<div
						key={stat.category}
						className="p-6 bg-white border border-slate-100 rounded-3xl shadow-sm group hover:shadow-md transition-all"
					>
						<div className="flex items-center justify-between mb-4">
							<div
								className={cn(
									"h-10 w-10 rounded-xl flex items-center justify-center transition-colors",
									stat.status === "OPTIMAL"
										? "bg-emerald-50 text-emerald-500"
										: stat.status === "WARNING"
											? "bg-amber-50 text-amber-500"
											: stat.status === "CRITICAL"
												? "bg-rose-50 text-rose-500"
												: "bg-slate-50 text-slate-400",
								)}
							>
								<Box size={18} />
							</div>
							<ArrowUpRight
								size={14}
								className="text-slate-300 group-hover:text-slate-400"
							/>
						</div>
						<p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">
							{stat.category}
						</p>
						<p className="text-2xl font-black text-slate-900">
							{stat.count.toLocaleString()}
						</p>
					</div>
				))}
			</div>

			<div className="mb-4 flex items-center justify-between">
				<div>
					<h3 className="text-lg font-black text-slate-900 tracking-tight">
						Active Inventory Nodes
					</h3>
					<p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1">
						Cross-Warehouse Valuation & Health
					</p>
				</div>
				{isAdmin && (
					<B.Button
						variant="secondary"
						onClick={onOpenAddWarehouse}
					>
						Initialize Node
					</B.Button>
				)}
			</div>

			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
				{loading ? (
					Array.from({ length: 3 }).map((_, i) => (
						<Skeleton key={i} className="h-48 w-full rounded-3xl" />
					))
				) : (
					warehouseValuations.map((w: any) => (
						<div
							key={w.warehouse_id}
							onClick={() => {
								setSelectedWarehouseId(w.warehouse_id);
								setActiveTab("warehouses");
							}}
							className="p-6 bg-white border border-slate-100 rounded-3xl shadow-sm hover:border-blue-200 transition-all cursor-pointer group relative overflow-hidden"
						>
							<div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
								<ArrowRight size={16} className="text-blue-500" />
							</div>
							<div className="flex items-start gap-4 mb-6">
								<div className="h-12 w-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-500 transition-colors">
									<WarehouseIcon size={24} />
								</div>
								<div>
									<h5 className="font-black text-slate-900 group-hover:text-blue-600 truncate">
										{w.warehouse_name}
									</h5>
									<p className="text-[10px] font-medium text-slate-400 truncate max-w-[150px]">
										{warehouses.find(
											(wh) => wh.warehouse_id === w.warehouse_id,
										)?.location_address || "Physical Node"}
									</p>
								</div>
							</div>
							<div className="space-y-4">
								<div className="flex items-center justify-between">
									<span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
										Total Valuation
									</span>
									<span className="text-sm font-black text-slate-900">
										₱{w.monetary_value.toLocaleString()}
									</span>
								</div>
								<div className="flex items-center justify-between">
									<span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
										Resource Count
									</span>
									<span className="text-sm font-black text-slate-900">
										{w.total_items} SKU
									</span>
								</div>
							</div>
						</div>
					))
				)}
			</div>
		</div>
	);
}
