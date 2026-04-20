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
import RightDrawer from "../../../app/components/ui/RightDrawer";
import { ProductStatus } from "../../../core/types/inventory";

export default function AdminInventoryCheckPage() {
	const [activeTab, setActiveTab] = useState("floor");
	const [searchQuery, setSearchQuery] = useState("");
	const [statusFilter, setStatusFilter] = useState<"all" | ProductStatus>("all");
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
			product.inventory_levels?.reduce((sum, level) => sum + level.quantity, 0) || 0;
		const minimumStock = product.inventory_levels?.[0]?.stock_minimum || 5;
		const status: ProductStatus =
			totalStocks === 0 ? "out" : totalStocks <= minimumStock ? "low" : "in_stock";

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
				<div className="flex flex-col h-full bg-slate-50/10">
					<div className="px-8 py-4 border-b border-slate-50">
						<UniversalTableHeader
							searchTerm={searchQuery}
							onSearchChange={setSearchQuery}
							onFilterClick={() =>
								setIsFloorFilterOpen((current) => !current)
							}
							showAdd={false}
							searchPlaceholder="Search floor items..."
						/>
						{isFloorFilterOpen && (
							<div className="mt-3 flex flex-wrap items-end gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
								<div className="min-w-[200px]">
									<label className="mb-2 block text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
										Health Status
									</label>
									<select
										value={statusFilter}
										onChange={(e) =>
											setStatusFilter(e.target.value as "all" | ProductStatus)
										}
										className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-xs font-black uppercase tracking-widest text-slate-700 outline-none transition-colors focus:border-blue-400"
									>
										<option value="all">All Statuses</option>
										<option value="in_stock">In Stock</option>
										<option value="low">Low Stock</option>
										<option value="out">Out Of Stock</option>
									</select>
								</div>
								<button
									type="button"
									onClick={() => setStatusFilter("all")}
									className="h-11 rounded-xl border border-slate-200 bg-white px-4 text-[11px] font-black uppercase tracking-widest text-slate-500 transition-colors hover:border-slate-300 hover:text-slate-700"
								>
									Reset Filter
								</button>
							</div>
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
										<span className="font-bold text-slate-900">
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
										<span className="text-[10px] text-slate-400">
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
				<div className="h-full p-8 bg-slate-50/20">
					<div className="mb-6">
						<h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">
							Pending Discrepancies
						</h3>
						<p className="text-[10px] font-bold text-slate-500 mt-1 uppercase">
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
								header: "Action",
								accessorKey: "actions",
								cell: ({ row }: any) => (
									<button
										onClick={() => setSelectedDiscrepancy(row)}
										className="px-3 py-1 bg-slate-900 text-white text-[9px] font-black uppercase tracking-widest rounded-lg hover:bg-slate-800 transition-all"
									>
										Review Discrepancy
									</button>
								),
							},
						]}
						className="bg-white rounded-xl shadow-sm border border-slate-100"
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
								accessorKey: "CreatedAt",
								cell: ({ row }: any) => (
									<span className="text-[10px]">
										{new Date(row.CreatedAt).toLocaleString()}
									</span>
								),
							},
							{
								header: "Operation",
								accessorKey: "Action",
								cell: ({ row }: any) => (
									<span
										className={cn(
											"px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest border",
											row.Action === "UPDATE"
												? "bg-blue-50 text-blue-600 border-blue-100"
												: row.Action === "LOGIN"
													? "bg-slate-100 text-slate-600 border-slate-200"
													: "bg-orange-50 text-orange-600 border-orange-100",
										)}
									>
										{row.Action}
									</span>
								),
							},
							{
								header: "Operator ID",
								accessorKey: "PerformedBy",
								cell: ({ row }: any) => (
									<span className="font-bold text-slate-900">
										{row.PerformedBy}
									</span>
								),
							},
							{
								header: "Target Entity",
								accessorKey: "TableName",
								cell: ({ row }: any) => (
									<span className="text-slate-400 font-bold uppercase text-[10px]">
										{row.TableName}
									</span>
								),
							},
							{
								header: "Record Reference",
								accessorKey: "RecordId",
								cell: ({ row }: any) => (
									<span className="font-mono text-[10px]">#{row.RecordId}</span>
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
						<B.Button
							variant="secondary"
							onClick={() => setSelectedDiscrepancy(null)}
							className="flex-1"
						>
							Discard
						</B.Button>
						<B.Button
							variant="primary"
							onClick={() => setSelectedDiscrepancy(null)}
							className="flex-1"
						>
							Authorize Adjustment
						</B.Button>
					</div>
				}
			>
				{selectedDiscrepancy && (
					<div className="space-y-8">
						<div className="p-6 bg-slate-50 rounded-xl border border-slate-100">
							<span className="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-2">
								Item Affected
							</span>
							<h3 className="text-lg font-black text-slate-900 tracking-tight uppercase">
								{selectedDiscrepancy.item}
							</h3>
							<p className="text-[10px] font-bold text-blue-600 mt-1 uppercase">
								SKU: {selectedDiscrepancy.sku}
							</p>
						</div>

						<div className="grid grid-cols-2 gap-4">
							<div className="p-4 bg-white border border-slate-100 rounded-lg">
								<span className="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-1">
									System Qty
								</span>
								<div className="text-lg font-black text-slate-900">
									{selectedDiscrepancy.systemQty}
								</div>
							</div>
							<div className="p-4 bg-white border border-slate-100 rounded-lg">
								<span className="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-1">
									Physical Qty
								</span>
								<div className="text-lg font-black text-slate-900">
									{selectedDiscrepancy.physicalQty}
								</div>
							</div>
						</div>

						<div
							className={cn(
								"p-6 rounded-xl border flex items-center justify-between",
								selectedDiscrepancy.variance > 0
									? "bg-emerald-50 border-emerald-100"
									: "bg-rose-50 border-rose-100",
							)}
						>
							<div>
								<span className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1">
									Stock Variation
								</span>
								<div
									className={cn(
										"text-2xl font-black",
										selectedDiscrepancy.variance > 0
											? "text-emerald-600"
											: "text-rose-600",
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
						</div>

						<div className="space-y-4">
							<h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">
								Report Details
							</h4>
							<div className="space-y-3">
								<div className="flex items-center justify-between text-[10px]">
									<span className="font-bold text-slate-400">REPORTED BY</span>
									<span className="font-black text-slate-900 uppercase">
										{selectedDiscrepancy.reportedBy}
									</span>
								</div>
								<div className="flex items-center justify-between text-[10px]">
									<span className="font-bold text-slate-400">TIMESTAMP</span>
									<span className="font-black text-slate-900">
										{new Date(selectedDiscrepancy.reportedAt).toLocaleString()}
									</span>
								</div>
							</div>
						</div>

						<div className="p-4 bg-amber-50 border border-amber-100 rounded-lg flex gap-3">
							<AlertCircle className="text-amber-500 shrink-0" size={16} />
							<p className="text-[9px] font-bold text-amber-900 uppercase leading-relaxed">
								Authorizing this adjustment will create a corrective inventory
								transaction and update the master registry.
							</p>
						</div>
					</div>
				)}
			</RightDrawer>
		</HubPageLayout>
	);
}
