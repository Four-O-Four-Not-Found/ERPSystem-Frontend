import { useState } from "react";
import {
	ClipboardCheck,
	History,
	CheckCircle2,
	AlertCircle,
	Package,
} from "lucide-react";
import HubPageLayout from "../../../app/components/layout/HubPageLayout";
import { DataTable } from "../../../app/components/ui/DataTable";
import UniversalTableHeader from "../../../app/components/ui/UniversalTableHeader";
import { useGetProductsQuery } from "../api/inventoryApi";
import { useGetAuditLogsQuery } from "../../audit/api/auditApi";
import { cn } from "../../../app/components/ui/utils";
import * as B from "../../../core/styles/BaseComponents.styles";
import { Button } from "../../../core/styles/Controls.styles";
import {
	UnifiedCard,
	StandardGridRow,
	StandardDetailRow,
	Badge,
	GlassPanel,
} from "../../../core/styles/Surfaces.styles";
import RightDrawer from "../../../app/components/ui/RightDrawer";
import { ProductStatus } from "../../../core/types/inventory";
import { useTheme } from "@emotion/react";

export default function AdminInventoryCheckPage() {
	const theme = useTheme();
	const [activeTab, setActiveTab] = useState("floor");
	const [searchQuery, setSearchQuery] = useState("");
	const [statusFilter, setStatusFilter] = useState<"all" | ProductStatus>(
		"all",
	);
	const [isFloorFilterOpen, setIsFloorFilterOpen] = useState(false);
	const [selectedDiscrepancy, setSelectedDiscrepancy] = useState<any>(null);

	const { data: productsPaged, isLoading: productsLoading } =
		useGetProductsQuery({ pageNumber: 1, pageSize: 100 });
	const products = productsPaged?.data || [];

	const { data: auditLogs, isLoading: auditLoading } = useGetAuditLogsQuery({
		tableName: "products",
	});

	// Mock discrepancies for Audit Reconciliation
	const discrepancies = [
		{
			id: "DIS-001",
			item: "Industrial Pipe Fitting 20mm",
			sku: "PIPE-20-FE",
			systemQty: 840,
			physicalQty: 835,
			variance: -5,
			reportedBy: "Juan M.",
			reportedAt: "2026-04-19T10:00:00Z",
		},
		{
			id: "DIS-002",
			item: "Galvanized Steel Bolt M12",
			sku: "BOLT-M12-GS",
			systemQty: 12,
			physicalQty: 15,
			variance: +3,
			reportedBy: "Maria S.",
			reportedAt: "2026-04-19T11:30:00Z",
		},
		{
			id: "DIS-003",
			item: "Welding Rods E6013",
			sku: "ROD-6013-5KG",
			systemQty: 45,
			physicalQty: 40,
			variance: -5,
			reportedBy: "Juan M.",
			reportedAt: "2026-04-19T14:15:00Z",
		},
	];

	const floorProducts = products.map((product) => {
		const totalStocks =
			product.inventory_levels?.reduce(
				(sum, level) => sum + level.quantity,
				0,
			) || 0;
		const minimumStock = product.inventory_levels?.[0]?.stock_minimum || 5;
		const status: ProductStatus =
			totalStocks === 0
				? "out"
				: totalStocks <= minimumStock
					? "low"
					: "in_stock";

		return {
			...product,
			stocks: totalStocks,
			status,
		};
	});

	const filteredProducts = floorProducts.filter((product) => {
		const matchesSearch =
			product.product_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
			product.sku.toLowerCase().includes(searchQuery.toLowerCase());
		const matchesStatus =
			statusFilter === "all" || product.status === statusFilter;

		return matchesSearch && matchesStatus;
	});

	const tabs = [
		{
			id: "floor",
			label: "Real-time Floor",
			icon: Package,
			content: (
				<div className="flex flex-col h-full bg-background/5">
					<div className="px-8 py-6 border-b border-border bg-glassBackground backdrop-blur-md">
						<UniversalTableHeader
							searchTerm={searchQuery}
							onSearchChange={setSearchQuery}
							onFilterClick={() => setIsFloorFilterOpen((current) => !current)}
							showAdd={false}
							searchPlaceholder="Search floor items..."
						/>
						{isFloorFilterOpen && (
							<UnifiedCard className="mt-4 p-4 flex flex-wrap items-end gap-3">
								<div className="min-w-[200px]">
									<label className="mb-2 block text-[10px] font-black uppercase tracking-[0.2em] text-mutedForeground">
										Health Status
									</label>
									<select
										value={statusFilter}
										onChange={(e) =>
											setStatusFilter(e.target.value as "all" | ProductStatus)
										}
										className="h-11 w-full rounded-xl border border-border bg-card px-4 text-xs font-black uppercase tracking-widest text-foreground outline-none transition-colors focus:border-primary/50"
									>
										<option value="all">All Statuses</option>
										<option value="in_stock">In Stock</option>
										<option value="low">Low Stock</option>
										<option value="out">Out Of Stock</option>
									</select>
								</div>
								<Button
									variant="outline"
									onClick={() => setStatusFilter("all")}
									size="sm"
									className="h-11"
								>
									Reset Filter
								</Button>
							</UnifiedCard>
						)}
					</div>
					<div className="flex-1 min-h-0">
						<DataTable
							data={filteredProducts}
							isLoading={productsLoading}
							columns={[
								{
									header: "SKU",
									accessorKey: "sku",
									cell: ({ row }: any) => (
										<span className="font-mono text-[10px] font-black text-slate-400">
											{row.sku}
										</span>
									),
								},
								{
									header: "Item Name",
									accessorKey: "product_name",
									cell: ({ row }: any) => (
										<span className="font-bold text-foreground">
											{row.product_name}
										</span>
									),
								},
								{
									header: "System Balance",
									accessorKey: "stocks",
									cell: ({ row }: any) => (
										<span className="font-black">{row.stocks}</span>
									),
								},
								{
									header: "Health Status",
									accessorKey: "status",
									cell: ({ row }: any) => (
										<span
											className={cn(
												"text-[9px] font-black uppercase tracking-widest",
												row.status === "in_stock"
													? "text-emerald-500"
													: "text-rose-500",
											)}
										>
											{row.status}
										</span>
									),
								},
								{
									header: "Last Verified",
									accessorKey: "updated_at",
									cell: () => (
										<span className="text-[10px] text-mutedForeground">
											Today, 09:00 AM
										</span>
									),
								},
							]}
							className="border-none shadow-none"
						/>
					</div>
				</div>
			),
		},
		{
			id: "reconciliation",
			label: "Audit Reconciliation",
			icon: ClipboardCheck,
			content: (
				<div className="h-full p-8 bg-background/5">
					<div className="mb-6">
						<h3 className="text-xs font-black text-primary uppercase tracking-[0.2em]">
							Pending Discrepancies
						</h3>
						<p className="text-[10px] font-bold text-mutedForeground mt-1 uppercase tracking-widest">
							Review physical count deviations and authorize adjustments
						</p>
					</div>
					<DataTable
						data={discrepancies}
						columns={[
							{
								header: "ID",
								accessorKey: "id",
								cell: ({ row }: any) => (
									<span className="font-black text-slate-400">#{row.id}</span>
								),
							},
							{ header: "Item", accessorKey: "item" },
							{ header: "SKU", accessorKey: "sku" },
							{
								header: "Variance",
								accessorKey: "variance",
								cell: ({ row }: any) => (
									<div
										className={cn(
											"flex items-center gap-2 font-black text-xs",
											row.variance > 0 ? "text-emerald-500" : "text-rose-500",
										)}
									>
										{row.variance > 0 ? `+${row.variance}` : row.variance}
										<span className="text-[9px] text-slate-400 font-bold">
											(units)
										</span>
									</div>
								),
							},
							{ header: "Reported By", accessorKey: "reportedBy" },
							{
								header: "ACTION",
								accessorKey: "actions",
								cell: ({ row }: any) => (
									<Button
										variant="primary"
										size="sm"
										onClick={() => setSelectedDiscrepancy(row)}
									>
										Review
									</Button>
								),
							},
						]}
						className="border-none shadow-none"
					/>
				</div>
			),
		},
		{
			id: "logs",
			label: "System Audit Stream",
			icon: History,
			content: (
				<div className="h-full">
					<DataTable
						data={auditLogs || []}
						isLoading={auditLoading}
						columns={[
							{
								header: "Timestamp",
								accessorKey: "created_at",
								cell: ({ row }: any) => (
									<span className="text-[10px]">
										{new Date(row.created_at).toLocaleString()}
									</span>
								),
							},
							{
								header: "Operation",
								accessorKey: "action",
								cell: ({ row }: any) => (
									<span
										className={cn(
											"px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest border",
											row.action === "UPDATE"
												? "bg-primary/10 text-primary border-primary/20"
												: row.action === "LOGIN"
													? "bg-foreground/10 text-foreground border-foreground/20"
													: "bg-orange-500/10 text-orange-500 border-orange-500/20",
										)}
									>
										{row.action}
									</span>
								),
							},
							{
								header: "Operator ID",
								accessorKey: "performed_by",
								cell: ({ row }: any) => (
									<span className="font-bold text-foreground">
										{row.performed_by}
									</span>
								),
							},
							{
								header: "Target Entity",
								accessorKey: "table_name",
								cell: ({ row }: any) => (
									<span className="text-mutedForeground font-bold uppercase text-[10px]">
										{row.table_name}
									</span>
								),
							},
							{
								header: "Record Reference",
								accessorKey: "record_id",
								cell: ({ row }: any) => (
									<span className="font-mono text-[10px]">#{row.record_id}</span>
								),
							},
						]}
						className="border-none shadow-none"
					/>
				</div>
			),
		},
	];

	return (
		<HubPageLayout tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab}>
			<RightDrawer
				isOpen={!!selectedDiscrepancy}
				onClose={() => setSelectedDiscrepancy(null)}
				title="Reconciliation Review"
				description="Authorize system stock adjustments"
				footer={
					<div className="flex gap-3 w-full">
						<Button
							variant="secondary"
							onClick={() => setSelectedDiscrepancy(null)}
							className="flex-1"
						>
							Discard
						</Button>
						<Button
							variant="primary"
							onClick={() => setSelectedDiscrepancy(null)}
							className="flex-1"
						>
							Authorize
						</Button>
					</div>
				}
			>
				{selectedDiscrepancy && (
					<div className="space-y-6 p-2">
						<GlassPanel className="p-6">
							<span className="text-[9px] font-black uppercase tracking-[0.2em] text-primary block mb-3">
								Item Affected
							</span>
							<h3 className="text-xl font-black text-foreground tracking-tight uppercase leading-tight">
								{selectedDiscrepancy.item}
							</h3>
							<p className="text-[10px] font-bold text-mutedForeground mt-2 uppercase tracking-widest">
								SKU: {selectedDiscrepancy.sku}
							</p>
						</GlassPanel>

						<StandardGridRow>
							<div className="field">
								<span className="label">System Qty</span>
								<div className="value">{selectedDiscrepancy.systemQty}</div>
							</div>
							<div className="field">
								<span className="label">Physical Qty</span>
								<div className="value">{selectedDiscrepancy.physicalQty}</div>
							</div>
						</StandardGridRow>

						<UnifiedCard
							className={cn(
								"p-6 flex items-center justify-between",
								selectedDiscrepancy.variance > 0
									? "border-emerald-500/20 bg-emerald-500/5"
									: "border-rose-500/20 bg-rose-500/5",
							)}
						>
							<div>
								<span className="text-[10px] font-black uppercase tracking-widest text-mutedForeground block mb-1">
									Stock Variation
								</span>
								<div
									className={cn(
										"text-2xl font-black",
										selectedDiscrepancy.variance > 0
											? "text-emerald-500"
											: "text-rose-500",
									)}
								>
									{selectedDiscrepancy.variance > 0
										? `+${selectedDiscrepancy.variance}`
										: selectedDiscrepancy.variance}{" "}
									Units
								</div>
							</div>
							{selectedDiscrepancy.variance > 0 ? (
								<CheckCircle2 className="text-emerald-500" size={32} />
							) : (
								<AlertCircle className="text-rose-500" size={32} />
							)}
						</UnifiedCard>

						<div className="space-y-4">
							<h4 className="text-[10px] font-black uppercase tracking-widest text-mutedForeground opacity-50">
								Report Details
							</h4>
							<div className="space-y-0">
								<StandardDetailRow>
									<span className="label">REPORTED BY</span>
									<span className="value uppercase">
										{selectedDiscrepancy.reportedBy}
									</span>
								</StandardDetailRow>
								<StandardDetailRow>
									<span className="label">TIMESTAMP</span>
									<span className="value">
										{new Date(selectedDiscrepancy.reportedAt).toLocaleString()}
									</span>
								</StandardDetailRow>
							</div>
						</div>

						<GlassPanel className="p-4 flex gap-3 border-amber-500/20 bg-amber-500/5">
							<AlertCircle className="text-amber-500 shrink-0" size={16} />
							<p className="text-[10px] font-bold text-amber-500 uppercase leading-relaxed tracking-wider">
								Authorizing this adjustment will create a corrective inventory
								transaction and update the master registry.
							</p>
						</GlassPanel>
					</div>
				)}
			</RightDrawer>
		</HubPageLayout>
	);
}
