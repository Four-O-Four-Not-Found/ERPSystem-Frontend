import {
	Package,
	RotateCcw,
	Pencil,
	Trash2,
	Plus,
	Check,
	X,
	ShoppingBag,
} from "lucide-react";
import { ProductView, ProductStatus } from "../../../core/types/inventory";
import { InventoryTableProps } from "./InventoryTable.types";
import { DataTable, Column } from "../../../app/components/ui/DataTable";
import * as B from "../../../core/styles/BaseComponents.styles";
import { Badge } from "../../../core/styles/Surfaces.styles";
import { Button, IconButton } from "../../../core/styles/Controls.styles";
import { cn } from "../../../app/components/ui/utils";

const getStatusColor = (s: ProductStatus) =>
	s === "out" ? "danger" : s === "low" ? "warning" : "success";

const getStatusLabel = (s: ProductStatus) =>
	s === "out" ? "Out of Stock" : s === "low" ? "Low Stock" : "In Stock";

export default function InventoryTable({
	products,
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
								row.is_deleted
									? "text-mutedForeground"
									: "text-primary",
							)}
						/>
					</div>
					<div>
						<div className="flex items-center gap-2">
							<span className="block text-sm font-black text-foreground uppercase tracking-tight leading-none">
								{row.product_name}
							</span>
							{row.is_deleted && (
								<Badge variant="secondary">Archived</Badge>
							)}
						</div>
						<span className="text-[10px] text-mutedForeground font-bold uppercase tracking-widest mt-1.5 block">
							{row.sku}
						</span>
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
						row.is_deleted ? "text-mutedForeground opacity-50" : "text-mutedForeground",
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
									width: `${Math.min(100, (row.stocks / (row.stock_maximum || 100)) * 100)}%`,
								}}
							/>
						</div>
						<span className="text-[9px] font-bold text-mutedForeground uppercase tracking-widest">
							Cap: {row.stock_maximum}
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
					{row.status === "approved" ? (
						<Badge variant={getStatusColor(row.stock_status) as any}>
							{getStatusLabel(row.stock_status)}
						</Badge>
					) : (
						<Badge
							variant={row.status === "pending_approval" ? "warning" : "danger"}
						>
							{row.status === "pending_approval" ? "Pending Admin" : "Rejected"}
						</Badge>
					)}
				</div>
			),
		},
		{
			header: "Operations",
			accessorKey: "actions",
			cell: ({ row }) => (
				<div className="flex justify-end items-center gap-3">
					{!row.is_deleted ? (
						<>
							{isAdmin && row.status === "pending_approval" && (
								<div className="flex items-center gap-1.5 pr-2 border-r border-border mr-1.5">
									<IconButton
										variant="success"
										size="sm"
										onClick={(e) => {
											e.stopPropagation();
											if (onApproveProduct) onApproveProduct(row.product_id);
										}}
										title="Approve Resource"
									>
										<Check size={14} />
									</IconButton>
									<IconButton
										variant="danger"
										size="sm"
										onClick={(e) => {
											e.stopPropagation();
											if (onRejectProduct) onRejectProduct(row.product_id);
										}}
										title="Reject Proposal"
									>
										<X size={14} />
									</IconButton>
								</div>
							)}
							{(isAdmin || isInventoryManager) && row.status === "approved" && (
								<IconButton
									variant="secondary"
									size="sm"
									onClick={(e) => {
										e.stopPropagation();
										onOpenRestockModal(row);
									}}
									title="Request Order"
								>
									<ShoppingBag size={14} />
								</IconButton>
							)}
							<IconButton
								variant="secondary"
								size="sm"
								onClick={(e) => {
									e.stopPropagation();
									onOpenEditModal(row);
								}}
								title="Config Details"
							>
								<Pencil size={14} />
							</IconButton>
							{isAdmin && (
								<IconButton
									variant="danger"
									size="sm"
									onClick={(e) => {
										e.stopPropagation();
										onDeleteProduct(row.product_id);
									}}
									title="Move to Archive"
								>
									<Trash2 size={14} />
								</IconButton>
							)}
						</>
					) : (
						<Button
							variant="primary"
							size="sm"
							onClick={(e) => {
								e.stopPropagation();
								onRestoreProduct(row.product_id);
							}}
							title="Restore Registry"
						>
							<Plus size={14} />
							Restore
						</Button>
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
