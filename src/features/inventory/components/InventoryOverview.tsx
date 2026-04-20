import { useMemo } from "react";
import {
	Box,
	TrendingUp,
	ArrowUpRight,
	ArrowRight,
	Warehouse as WarehouseIcon,
} from "lucide-react";
import * as B from "../../../core/styles/BaseComponents.styles";
import { Button } from "../../../core/styles/Controls.styles";
import { 
	StatCard, 
	InteractiveCard, 
	StandardDetailRow 
} from "../../../core/styles/Surfaces.styles";
import { cn } from "../../../app/components/ui/utils";
import { Skeleton } from "../../../app/components/ui/skeleton";
import { useTheme } from "@emotion/react";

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
	const theme = useTheme();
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
		<div className="p-4 sm:p-8 overflow-auto h-full custom-scrollbar bg-background/5">
			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-10">
				{stockSummaryData.map((stat, idx) => (
					<StatCard
						key={idx}
						title={stat.category}
						value={stat.count.toLocaleString()}
						icon={Box}
						trend={{
							value: 0,
							isUp: true,
							label: stat.status
						}}
					/>
				))}
			</div>

			<div className="mb-6 flex items-center justify-between">
				<div>
					<h3 className="text-xl font-black text-foreground tracking-tight">
						Active Inventory Nodes
					</h3>
					<p className="text-[10px] font-black uppercase tracking-[0.2em] text-mutedForeground mt-1">
						Cross-Warehouse Valuation & Health
					</p>
				</div>
				{isAdmin && (
					<Button
						variant="primary"
						onClick={onOpenAddWarehouse}
						size="sm"
					>
						Initialize Node
					</Button>
				)}
			</div>

			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
				{loading ? (
					Array.from({ length: 3 }).map((_, i) => (
						<Skeleton key={i} className="h-48 w-full rounded-3xl" />
					))
				) : (
					warehouseValuations.map((w: any) => (
						<InteractiveCard
							key={w.warehouse_id}
							onClick={() => {
								setSelectedWarehouseId(w.warehouse_id);
								setActiveTab("warehouses");
							}}
							className="p-6"
						>
							<div className="flex items-start gap-4 mb-8">
								<div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all duration-300">
									<WarehouseIcon size={24} />
								</div>
								<div>
									<h5 className="font-black text-foreground group-hover:text-primary transition-colors leading-tight">
										{w.warehouse_name}
									</h5>
									<p className="text-[10px] font-bold text-mutedForeground truncate max-w-[150px] mt-1 uppercase tracking-widest">
										{warehouses.find(
											(wh) => wh.warehouse_id === w.warehouse_id,
										)?.location_address || "Physical Node"}
									</p>
								</div>
							</div>
							<div className="space-y-0">
								<StandardDetailRow>
									<span className="label">Total Valuation</span>
									<span className="value">
										₱{w.monetary_value.toLocaleString()}
									</span>
								</StandardDetailRow>
								<StandardDetailRow>
									<span className="label">Resource Count</span>
									<span className="value">
										{w.total_items} SKU
									</span>
								</StandardDetailRow>
							</div>
						</InteractiveCard>
					))
				)}
			</div>
		</div>
	);
}
