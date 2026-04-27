import {
	faBox,
	faPencil,
	faTrashCan,
	faBagShopping,
	faCirclePlus,
	faBell,
	faTriangleExclamation,
	faCheckCircle,
	faCircleXmark,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { motion, AnimatePresence } from "motion/react";
import { ProductStatus } from "../../../core/types/inventory";
import { InventoryTableProps } from "./InventoryTable.types";
import { DataTable, Column } from "../../../app/components/ui/DataTable";
import * as B from "../../../core/styles/BaseComponents.styles";
import { Badge } from "../../../core/styles/Surfaces.styles";
import { cn } from "../../../app/components/ui/utils";

const getStatusColor = (quantity: number, capacity: number, threshold: number = 0.15) => {
	if (quantity <= 0) return "danger";
	if (quantity <= Math.max(5, Math.floor((capacity || 100) * threshold)))
		return "warning";
	return "success";
};

const getStatusLabel = (quantity: number, capacity: number, threshold: number = 0.15) => {
	if (quantity <= 0) return "Out of Stock";
	if (quantity <= Math.max(5, Math.floor((capacity || 100) * threshold)))
		return "Low Stock";
	return "In Stock";
};

const getStatusIcon = (quantity: number, capacity: number, threshold: number = 0.15) => {
	if (quantity <= 0) return faCircleXmark;
	if (quantity <= Math.max(5, Math.floor((capacity || 100) * threshold)))
		return faTriangleExclamation;
	return faCheckCircle;
};

interface FullInventoryTableProps extends InventoryTableProps {
	currentPage?: number;
	onPageChange?: (page: number) => void;
	pageSize?: number;
	onPageSizeChange?: (size: number) => void;
	totalPages?: number;
	stockThresholdPercent?: number;
}

export default function InventoryTable({
	inventoryRows,
	selectedWarehouseId,
	isAdmin,
	isInventoryManager,
	onOpenRestockModal,
	onOpenEditModal,
	onDeleteProduct,
	onRestoreProduct,
	onApproveProduct,
	onRejectProduct,
	onVerifyStock,
	onSelect,
	loading,
	currentPage,
	onPageChange,
	pageSize,
	onPageSizeChange,
	totalPages,
	stockThresholdPercent = 0.15,
}: FullInventoryTableProps) {
	const columns: Column<InventoryTableProps["inventoryRows"][number]>[] = [
		{
			header: "Inventory Row",
			accessorKey: "inventory_id",
			sortable: true,
			cell: ({ row }) => (
				<div className="flex items-center gap-4 py-2">
					<div className="flex h-12 w-12 items-center justify-center rounded-2xl border bg-primary/10 border-primary/20 shadow-sm transition-transform group-hover:scale-110 duration-300">
						<FontAwesomeIcon
							icon={faBox}
							style={{ fontSize: "20px" }}
							className="text-primary"
						/>
					</div>
					<div>
						<div className="flex items-center gap-2">
							<span className="block text-sm font-black text-foreground uppercase tracking-tight leading-none group-hover:text-primary transition-colors">
								{row.product_name}
							</span>
							{row.is_deleted && <Badge variant="secondary">Archived</Badge>}
						</div>
						<p className="text-[9px] font-black uppercase tracking-widest text-mutedForeground mt-1.5 opacity-60">
							ID: #{row.inventory_id}
						</p>
					</div>
				</div>
			),
		},

		{
			header: "Quantity",
			accessorKey: "quantity",
			sortable: true,
			cell: ({ row }) => (
				<div className={cn("flex flex-col", row.is_deleted && "opacity-40")}>
					<span className="text-sm font-black text-foreground">
						{Math.max(0, row.quantity)}{" "}
						<span className="text-[10px] font-bold text-mutedForeground uppercase tracking-tighter">
							{row.unit_of_measure || "Units"}
							{row.pieces_per_unit && row.pieces_per_unit > 1 && (
								<span className="ml-1 text-primary opacity-80">
									(x{row.pieces_per_unit} pcs)
								</span>
							)}
						</span>
					</span>
					<div className="flex items-center gap-2 mt-2">
						<div className="h-1.5 w-16 bg-muted/40 rounded-full overflow-hidden border border-border/20">
							<motion.div
								initial={{ width: 0 }}
								animate={{
									width: `${Math.min(100, (row.quantity / (row.capacity || 100)) * 100)}%`,
								}}
								transition={{ duration: 1, ease: "easeOut" }}
								className={cn(
									"h-full rounded-full",
									getStatusColor(row.quantity, row.capacity, stockThresholdPercent) === "danger"
										? "bg-rose-500"
										: getStatusColor(row.quantity, row.capacity, stockThresholdPercent) === "warning"
											? "bg-amber-500"
											: "bg-emerald-500",
								)}
							/>
						</div>
						<span className="text-[9px] font-black text-mutedForeground uppercase tracking-widest opacity-60">
							{row.capacity} MAX
						</span>
					</div>
				</div>
			),
		},
		{
			header: "Product Info",
			accessorKey: "price",
			responsiveHidden: true,
			cell: ({ row }) => (
				<div className="flex flex-col gap-1">
					<span className="text-[10px] font-black text-mutedForeground uppercase tracking-widest mb-1 opacity-60">
						{row.category || "Uncategorized"}
					</span>
					<span className="text-xs font-black text-foreground">
						{row.price !== undefined && row.price !== null
							? `₱ ${row.price.toLocaleString()}`
							: "No price linked"}
					</span>
				</div>
			),
		},
		{
			header: "Audit Hub",
			accessorKey: "inventory_id",
			sortable: true,
			cell: ({ row }) => (
				<div className="flex flex-col gap-1">
					<Badge
						variant={getStatusColor(row.quantity, row.capacity, stockThresholdPercent) as any}
						className="gap-2 px-3"
					>
						<FontAwesomeIcon
							icon={getStatusIcon(row.quantity, row.capacity, stockThresholdPercent)}
							className="text-[10px]"
						/>
						{getStatusLabel(row.quantity, row.capacity, stockThresholdPercent)}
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
					{isInventoryManager && !row.is_deleted && (
						<>
							<B.Button
								variant="secondary"
								className="h-9 px-3 text-[10px] font-black uppercase tracking-widest disabled:opacity-40 disabled:cursor-not-allowed border-none bg-muted/40 hover:bg-primary/10 hover:text-primary transition-all"
								disabled={
									row.quantity >= (row.capacity || 100) || !isInventoryManager
								}
								onClick={(e: any) => {
									e.stopPropagation();
									onOpenRestockModal(row);
								}}
								title={
									row.quantity >= (row.capacity || 100)
										? "Full capacity reached"
										: "Request restock"
								}
							>
								<FontAwesomeIcon
									icon={faCirclePlus}
									className="mr-2"
									style={{ fontSize: "14px" }}
								/>
								Restock
							</B.Button>
							{isAdmin &&
								getStatusLabel(row.quantity, row.capacity, stockThresholdPercent) !== "In Stock" && (
									<B.Button
										variant="secondary"
										className="h-9 px-3 text-[10px] font-black uppercase tracking-widest bg-amber-500/10 text-amber-600 border border-amber-500/20 hover:bg-amber-500/20 transition-all"
										onClick={(e: any) => {
											e.stopPropagation();
											onVerifyStock?.(row.inventory_id);
										}}
										title="Request manager to verify stock accuracy"
									>
										<FontAwesomeIcon
											icon={faBell}
											className="mr-2"
											style={{ fontSize: "14px" }}
										/>
										Notify
									</B.Button>
								)}
							<B.Button
								variant="secondary"
								className="h-9 px-3 text-[10px] font-black uppercase tracking-widest border-none bg-muted/40 hover:bg-foreground hover:text-background transition-all"
								disabled={!isInventoryManager}
								onClick={(e: any) => {
									e.stopPropagation();
									onOpenEditModal(row);
								}}
							>
								<FontAwesomeIcon
									icon={faPencil}
									className="mr-2"
									style={{ fontSize: "14px" }}
								/>
								Edit
							</B.Button>
							<B.Button
								variant="danger"
								className="h-9 px-3 text-[10px] font-black uppercase tracking-widest bg-rose-500/10 text-rose-600 border border-rose-500/20 hover:bg-rose-500 hover:text-white transition-all"
								onClick={(e: any) => {
									e.stopPropagation();
									onDeleteProduct(row.product_id);
								}}
							>
								<FontAwesomeIcon
									icon={faTrashCan}
									className="mr-2"
									style={{ fontSize: "14px" }}
								/>
								Archive
							</B.Button>
						</>
					)}
					{row.is_deleted && (
						<B.Button
							variant="secondary"
							className="h-9 px-3 text-[10px] font-black uppercase tracking-widest bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 hover:bg-emerald-500 hover:text-white transition-all"
							onClick={(e: any) => {
								e.stopPropagation();
								onRestoreProduct(row.product_id);
							}}
						>
							<FontAwesomeIcon
								icon={faBagShopping}
								className="mr-2"
								style={{ fontSize: "14px" }}
							/>
							Restore
						</B.Button>
					)}
				</div>
			),
		},
	];

	return (
		<div className="relative">
			<DataTable
				data={inventoryRows}
				columns={columns}
				isLoading={loading}
				onRowClick={onSelect}
				searchPlaceholder="Search inventory rows..."
				className="border-none shadow-none"
				rowIdAccessor="inventory_id"
				currentPage={currentPage}
				onPageChange={onPageChange}
				pageSize={pageSize}
				onPageSizeChange={onPageSizeChange}
				totalPages={totalPages}
			/>
		</div>
	);
}
