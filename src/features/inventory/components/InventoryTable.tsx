import { Package, Pencil, Trash2, ShoppingBag, PlusCircle } from "lucide-react";
import { ProductView, ProductStatus } from "../../../core/types/inventory";
import { InventoryTableProps } from "./InventoryTable.types";
import { DataTable, Column } from "../../../app/components/ui/DataTable";
import * as B from "../../../core/styles/BaseComponents.styles";
import { Badge } from "../../../core/styles/Surfaces.styles";
import { IconButton } from "../../../core/styles/Controls.styles";
import { cn } from "../../../app/components/ui/utils";

const getStatusColor = (s: ProductStatus) =>
	s === "out" ? "danger" : s === "low" ? "warning" : "success";

const getStatusLabel = (s: ProductStatus) =>
	s === "out" ? "Out of Stock" : s === "low" ? "Low Stock" : "In Stock";

export default function InventoryTable({
	products,
	selectedWarehouseId,
	isAdmin,
	isInventoryManager,
	onOpenRestockModal,
	onOpenEditModal,
	onDeleteProduct,
	onRestoreProduct,
	onApproveProduct,
	onRejectProduct,
	onSelect,
	loading,
}: InventoryTableProps) {
	const columns: Column<ProductView>[] = [
		{
			header: "Product Resource",
			accessorKey: "product_name",
			sortable: true,
			cell: ({ row }) => (
				<div
					className={cn(
						"flex items-center gap-4 py-1",
						row.is_deleted && "opacity-40 grayscale",
					)}
				>
					<div
						className={cn(
							"flex h-12 w-12 items-center justify-center rounded-[1.5rem] border transition-all shadow-sm",
							row.is_deleted
								? "bg-muted/30 border-border"
								: "bg-primary/10 border-primary/20",
						)}
					>
						<Package
							size={22}
							className={cn(
								row.is_deleted ? "text-mutedForeground" : "text-primary",
							)}
						/>
					</div>
					<div>
						<div className="flex items-center gap-2">
							<span className="block text-sm font-black text-foreground uppercase tracking-tight leading-none">
								{row.product_name}
							</span>
							{row.is_deleted && <Badge variant="secondary">Archived</Badge>}
						</div>
						<span className="text-[10px] text-mutedForeground font-bold uppercase tracking-widest mt-1.5 block">
							#{row.product_id}
						</span>
						<div className="mt-2 flex flex-wrap gap-2">
							{(row.inventory_levels || []).map((level) => (
								<button
									type="button"
									key={level.inventory_level_id}
									className={cn(
										"rounded-full px-2 py-1 text-[8px] font-black uppercase tracking-[0.14em] transition-colors",
										String(selectedWarehouseId || "") === String(level.warehouse_id)
											? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
											: "bg-slate-100 text-slate-600 hover:bg-slate-200",
									)}
									onClick={(e) => {
										e.stopPropagation();
										onOpenRestockModal({
											...row,
											inventory_levels: [level],
										});
									}}
								>
									Inv #{level.inventory_level_id}
									{level.warehouse?.warehouse_name ? ` | ${level.warehouse.warehouse_name}` : ""}
								</button>
							))}
						</div>
					</div>
				</div>
			),
		},
		{
			header: "Category Hub",
			accessorKey: "category",
			responsiveHidden: true,
			sortable: true,
			cell: ({ row }) => (
				<span
					className={cn(
						"text-[10px] font-black uppercase tracking-widest",
						row.is_deleted
							? "text-mutedForeground opacity-50"
							: "text-mutedForeground",
					)}
				>
					{row.category}
				</span>
			),
		},
		{
			header: "Flux Load",
			accessorKey: "stocks",
			sortable: true,
			cell: ({ row }) => (
				<div className={cn("flex flex-col", row.is_deleted && "opacity-40")}>
					<span className="text-sm font-black text-foreground">
						{row.stocks}{" "}
						<span className="text-[10px] font-bold text-mutedForeground uppercase tracking-tighter">
							Units
						</span>
					</span>
					<div className="flex items-center gap-2 mt-1.5">
						<div className="h-1 w-12 bg-muted rounded-full overflow-hidden">
							<div
								className="h-full bg-primary"
								style={{
									width: `${Math.min(100, (row.stocks / (row.capacity || 100)) * 100)}%`,
								}}
							/>
						</div>
						<span className="text-[9px] font-bold text-mutedForeground uppercase tracking-widest">
							Cap: {row.capacity}
						</span>
					</div>
				</div>
			),
		},
		{
			header: "Appraisal",
			accessorKey: "price",
			responsiveHidden: true,
			cell: ({ row }) => (
				<span
					className={cn(
						"text-xs font-black text-foreground",
						row.is_deleted && "opacity-40",
					)}
				>
					₱{row.price?.toLocaleString()}
				</span>
			),
		},
		{
			header: "Audit Hub",
			accessorKey: "status",
			sortable: true,
			cell: ({ row }) => (
				<div
					className={cn("flex flex-col gap-1", row.is_deleted && "opacity-40")}
				>
					<Badge variant={getStatusColor(row.stock_status) as any}>
						{getStatusLabel(row.stock_status)}
					</Badge>
				</div>
			),
		},
		{
			header: "Actions",
			accessorKey: "actions",
			responsiveHidden: true,
			cell: ({ row }) => (
				<div className="flex items-center gap-2">
					{(isAdmin || isInventoryManager) && !row.is_deleted && (
						<B.Button
							variant="secondary"
							className="h-9 px-3 text-[10px]"
							onClick={(e: any) => {
								e.stopPropagation();
								const targetLevel =
									(row.inventory_levels || []).find(
										(level) =>
											!selectedWarehouseId ||
											String(level.warehouse_id) === String(selectedWarehouseId),
									) || row.inventory_levels?.[0];
								onOpenRestockModal(
									targetLevel
										? {
												...row,
												inventory_levels: [targetLevel],
											}
										: row,
								);
							}}
						>
							<PlusCircle size={14} className="mr-2" />
							Restock
						</B.Button>
					)}
				</div>
			),
		},
	];

	return (
		<DataTable
			data={products}
			columns={columns}
			isLoading={loading}
			onRowClick={onSelect}
			searchPlaceholder="Search warehouse resources..."
			className="border-none shadow-none"
			rowIdAccessor="product_id"
		/>
	);
}
