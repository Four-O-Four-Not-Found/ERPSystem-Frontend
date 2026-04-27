import { useMemo } from "react";
import {
	faBox,
	faArrowTrendUp,
	faWarehouse,
	faPlus,
	faTriangleExclamation,
	faCheckCircle,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { motion } from "motion/react";
import * as B from "../../../core/styles/BaseComponents.styles";
import {
	StatCard,
	InteractiveCard,
	StandardDetailRow,
} from "../../../core/styles/Surfaces.styles";
import { Skeleton } from "../../../app/components/ui/skeleton";
import ResponsiveHeader from "../../../app/components/ui/ResponsiveHeader";
import { cn } from "../../../app/components/ui/utils";

interface InventoryOverviewProps {
	inventoryHealth: any[];
	warehouseValuations: any[];
	warehouses: any[];
	setSelectedWarehouseId: (id: string | null) => void;
	setActiveTab: (tab: string) => void;
	onOpenAddWarehouse: () => void;
	isAdmin: boolean;
	loading: boolean;
	onFilterChange: (status: string) => void;
	dashboardStats?: any;
}

const containerVariants = {
	hidden: { opacity: 0 },
	visible: {
		opacity: 1,
		transition: {
			staggerChildren: 0.1,
		},
	},
} as const;

const itemVariants = {
	hidden: { opacity: 0, y: 20 },
	visible: {
		opacity: 1,
		y: 0,
		transition: {
			type: "spring",
			stiffness: 260,
			damping: 20,
		},
	},
} as const;

export default function InventoryOverview({
	inventoryHealth,
	warehouseValuations,
	warehouses,
	setSelectedWarehouseId,
	setActiveTab,
	onOpenAddWarehouse,
	isAdmin,
	loading,
	onFilterChange,
	dashboardStats,
}: InventoryOverviewProps) {
	const stockSummaryData = useMemo(() => {
		const healthyCount =
			dashboardStats?.products_count -
				(dashboardStats?.low_stock_items || 0) -
				(dashboardStats?.out_of_stock_items || 0) ||
			inventoryHealth.filter((p: any) => p.health_status === "in_stock").length;

		const lowStockCount =
			dashboardStats?.low_stock_items ??
			inventoryHealth.filter((p: any) => p.health_status === "low_stock")
				.length;

		const outOfStockCount =
			dashboardStats?.out_of_stock_items ??
			inventoryHealth.filter((p: any) => p.health_status === "out_of_stock")
				.length;

		return [
			{
				category: "Products In Stock",
				count: healthyCount,
				status: "Healthy",
				icon: faCheckCircle,
				color: "emerald",
				filterKey: "in_stock",
			},
			{
				category: "Low Stock Products",
				count: lowStockCount,
				status: "Needs Restock",
				icon: faTriangleExclamation,
				color: "amber",
				filterKey: "low",
			},
			{
				category: "Out of Stock Products",
				count: outOfStockCount,
				status: "Critical",
				icon: faTriangleExclamation,
				color: "rose",
				filterKey: "out",
			},
			{
				category: "Active Warehouses",
				count: warehouses.filter((warehouse: any) => warehouse.is_active)
					.length,
				status: "Network",
				icon: faWarehouse,
				color: "primary",
			},
		];
	}, [inventoryHealth, warehouses, dashboardStats]);

	return (
		<motion.div
			variants={containerVariants}
			initial="hidden"
			animate="visible"
			className="p-3 sm:p-5 overflow-auto h-full custom-scrollbar bg-background/5"
		>
			<div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8">
				{stockSummaryData.map((stat, idx) => (
					<motion.div key={idx} variants={itemVariants}>
						<StatCard
							title={stat.category}
							value={stat.count?.toLocaleString() ?? "0"}
							icon={stat.icon}
							onClick={() => {
								if ((stat as any).filterKey) {
									onFilterChange((stat as any).filterKey);
								}
							}}
							className={cn(
								"relative overflow-hidden transition-all duration-500 cursor-pointer",
								(stat.color === "rose" || stat.color === "amber") &&
									stat.count > 0 &&
									"ring-1 ring-offset-2 animate-pulse",
								stat.color === "rose" && stat.count > 0 && "ring-rose-500/20",
								stat.color === "amber" && stat.count > 0 && "ring-amber-500/20",
							)}
							trend={{
								value: 0,
								isUp: stat.color === "emerald",
								label: stat.status,
							}}
						/>
					</motion.div>
				))}
			</div>

			<motion.div variants={itemVariants}>
				<ResponsiveHeader
					title="Warehouse Overview"
					subtitle="Stock value and item counts by warehouse"
					actions={
						isAdmin && (
							<B.IconButton
								onClick={onOpenAddWarehouse}
								title="Add Warehouse"
								className="bg-primary text-white hover:bg-primary/90 rounded-xl shadow-lg shadow-primary/20"
							>
								<FontAwesomeIcon icon={faPlus} style={{ fontSize: "20px" }} />
							</B.IconButton>
						)
					}
				/>
			</motion.div>

			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-4">
				{loading
					? Array.from({ length: 3 }).map((_, i) => (
							<Skeleton key={i} className="h-48 w-full rounded-3xl" />
						))
					: warehouses.map((w: any) => {
							const valuation = warehouseValuations.find(
								(v: any) => v.warehouse_id === w.warehouse_id,
							);
							return (
								<motion.div key={w.warehouse_id} variants={itemVariants}>
									<InteractiveCard
										onClick={() => {
											setSelectedWarehouseId(w.warehouse_id);
											setActiveTab("warehouses");
										}}
										className="group relative p-6 bg-card/40 backdrop-blur-md border border-border/50 hover:border-primary/50 transition-all duration-500 rounded-[2rem]"
									>
										<div className="flex items-start gap-4 mb-6">
											<div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all duration-500 shadow-inner">
												<FontAwesomeIcon
													icon={faWarehouse}
													style={{ fontSize: "22px" }}
												/>
											</div>
											<div className="min-w-0 flex-1">
												<h5 className="font-black text-foreground group-hover:text-primary transition-colors leading-none uppercase tracking-tight">
													{w.warehouse_name}
												</h5>
												<p className="text-[10px] font-black text-mutedForeground truncate mt-2 uppercase tracking-[0.2em] opacity-60">
													{w.location_address || "Physical Warehouse"}
												</p>
											</div>
										</div>
										<div className="space-y-3">
											<div className="flex justify-between items-center bg-muted/20 p-3 rounded-xl border border-border/30">
												<span className="text-[9px] font-black uppercase tracking-widest text-mutedForeground">
													Valuation
												</span>
												<span className="text-xs font-black text-primary">
													₱ {valuation?.monetary_value?.toLocaleString() ?? "0"}
												</span>
											</div>
											<div className="flex flex-col bg-muted/20 p-3 rounded-xl border border-border/30">
												<span className="text-[9px] font-black uppercase tracking-widest text-mutedForeground mb-2">
													Available Products
												</span>
												<div className="flex flex-wrap gap-1">
													{valuation?.products?.length > 0 ? (
														valuation.products
															.slice(0, 3)
															.map((p: string, i: number) => (
																<span
																	key={i}
																	className="text-[8px] font-black bg-background/50 px-2 py-0.5 rounded-md border border-border/20 text-foreground"
																>
																	{p}
																</span>
															))
													) : (
														<span className="text-[8px] font-black text-mutedForeground italic">
															No products in stock
														</span>
													)}
													{valuation?.products?.length > 3 && (
														<span className="text-[8px] font-black bg-primary/10 text-primary px-2 py-0.5 rounded-md border border-primary/20">
															+{valuation.products.length - 3} More
														</span>
													)}
												</div>
											</div>
										</div>
									</InteractiveCard>
								</motion.div>
							);
						})}
			</div>
		</motion.div>
	);
}
