import { useMemo } from "react";
import { faBox, faArrowTrendUp, faWarehouse, faPlus } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import * as B from "../../../core/styles/BaseComponents.styles";
import { Button } from "../../../core/styles/Controls.styles";
import {
	StatCard,
	InteractiveCard,
	StandardDetailRow,
} from "../../../core/styles/Surfaces.styles";
import { Skeleton } from "../../../app/components/ui/skeleton";
import ResponsiveHeader from "../../../app/components/ui/ResponsiveHeader";

interface InventoryOverviewProps {
	inventoryHealth: any[];
	warehouseValuations: any[];
	warehouses: any[];
	setSelectedWarehouseId: (id: string | null) => void;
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
				category: "Products In Stock",
				count: inventoryHealth.filter(
					(p: any) => p.health_status === "in_stock",
				).length,
				status: "Healthy",
			},
			{
				category: "Low Stock Products",
				count: inventoryHealth.filter(
					(p: any) => p.health_status === "low_stock",
				).length,
				status: "Needs Restock",
			},
			{
				category: "Out of Stock Products",
				count: inventoryHealth.filter(
					(p: any) => p.health_status === "out_of_stock",
				).length,
				status: "Critical",
			},
			{
				category: "Active Warehouses",
				count: warehouses.filter((warehouse: any) => warehouse.is_active)
					.length,
				status: "Network",
			},
		],
		[inventoryHealth, warehouses],
	);

	return (
		<div className="p-3 sm:p-5 overflow-auto h-full custom-scrollbar bg-background/5">
			<div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-4">
				{stockSummaryData.map((stat, idx) => (
					<StatCard
						key={idx}
						title={stat.category}
						value={stat.count?.toLocaleString() ?? "0"}
						icon={faBox}
						trend={{
							value: 0,
							isUp: true,
							label: stat.status,
						}}
					/>
				))}
			</div>

			<ResponsiveHeader
				title="Warehouse Overview"
				subtitle="Stock value and item counts by warehouse"
				actions={
					isAdmin && (
						<B.IconButton 
							onClick={onOpenAddWarehouse} 
							title="Add Warehouse"
							className="bg-primary text-white hover:bg-primary/90 rounded-xl"
						>
							<FontAwesomeIcon icon={faPlus} style={{ fontSize: "20px" }} />
						</B.IconButton>
					)
				}
			/>

			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
				{loading
					? Array.from({ length: 3 }).map((_, i) => (
							<Skeleton key={i} className="h-40 w-full rounded-2xl" />
						))
					: warehouses.map((w: any) => {
							const valuation = warehouseValuations.find(
								(v: any) => v.warehouse_id === w.warehouse_id,
							);
							return (
								<InteractiveCard
									key={w.warehouse_id}
									onClick={() => {
										setSelectedWarehouseId(w.warehouse_id);
										setActiveTab("warehouses");
									}}
									className="p-4"
								>
									<div className="flex items-start gap-3 mb-4">
										<div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all duration-300">
											<FontAwesomeIcon icon={faWarehouse} style={{ fontSize: "20px" }} />
										</div>
										<div>
											<h5 className="font-black text-foreground group-hover:text-primary transition-colors leading-tight">
												{w.warehouse_name}
											</h5>
											<p className="text-[10px] font-bold text-mutedForeground truncate max-w-[150px] mt-1 uppercase tracking-widest">
												{w.location_address || "Physical Warehouse"}
											</p>
										</div>
									</div>
									<div className="space-y-0">
										<StandardDetailRow>
											<span className="label">Total Valuation</span>
											<span className="value">
												PHP {valuation?.monetary_value?.toLocaleString() ?? "0"}
											</span>
										</StandardDetailRow>
										<StandardDetailRow>
											<span className="label">Resource Count</span>
											<span className="value">
												{valuation?.total_items ?? 0} Items
											</span>
										</StandardDetailRow>
									</div>
								</InteractiveCard>
							);
						})}
			</div>
		</div>
	);
}
