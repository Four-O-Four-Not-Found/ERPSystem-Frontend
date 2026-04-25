import {
	faBox,
	faPencil,
	faTrashCan,
	faBagShopping,
	faCirclePlus,
	faBell,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { ProductStatus } from "../../../core/types/inventory";
import { InventoryTableProps } from "./InventoryTable.types";
import { DataTable, Column } from "../../../app/components/ui/DataTable";
import * as B from "../../../core/styles/BaseComponents.styles";
import { Badge } from "../../../core/styles/Surfaces.styles";
import { cn } from "../../../app/components/ui/utils";

const getStatusColor = (quantity: number, capacity: number) => {
	if (quantity <= 0) return "danger";
	if (quantity <= Math.max(5, Math.floor((capacity || 100) * 0.2)))
		return "warning";
	return "success";
};

const getStatusLabel = (quantity: number, capacity: number) => {
	if (quantity <= 0) return "Out of Stock";
	if (quantity <= Math.max(5, Math.floor((capacity || 100) * 0.2)))
		return "Low Stock";
	return "In Stock";
};

interface FullInventoryTableProps extends InventoryTableProps {
	currentPage?: number;
	onPageChange?: (page: number) => void;
	pageSize?: number;
	onPageSizeChange?: (size: number) => void;
	totalPages?: number;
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
}: FullInventoryTableProps) {
	const columns: Column<InventoryTableProps["inventoryRows"][number]>[] = [
		{
			header: "Inventory Row",
			accessorKey: "inventory_id",
			sortable: true,
			cell: ({ row }) => (
				<div className="flex items-center gap-4 py-1">
					<div className="flex h-12 w-12 items-center justify-center rounded-[1.5rem] border bg-primary/10 border-primary/20 shadow-sm">
						<FontAwesomeIcon
							icon={faBox}
							style={{ fontSize: "22px" }}
							className="text-primary"
						/>
					</div>
					<div>
						<div className="flex items-center gap-2">
							<span className="block text-sm font-black text-foreground uppercase tracking-tight leading-none">
								{row.product_name}
							</span>
							{row.is_deleted && <Badge variant="secondary">Archived</Badge>}
						</div>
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
						{row.quantity}{" "}
						<span className="text-[10px] font-bold text-mutedForeground uppercase tracking-tighter">
							{row.unit_of_measure || "Units"}
						</span>
					</span>
					<div className="flex items-center gap-2 mt-1.5">
						<div className="h-1 w-12 bg-muted rounded-full overflow-hidden">
							<div
								className="h-full bg-primary"
								style={{
									width: `${Math.min(100, (row.quantity / (row.capacity || 100)) * 100)}%`,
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
			header: "Product Info",
			accessorKey: "price",
			responsiveHidden: true,
			cell: ({ row }) => (
				<div className="flex flex-col gap-1">
					<span className="text-xs font-black text-foreground">
						{row.category || "Uncategorized"}
					</span>
					<span className="text-[10px] font-bold text-mutedForeground">
						{row.price ? `₱ ${row.price.toLocaleString()}` : "No price linked"}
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
					<Badge variant={getStatusColor(row.quantity, row.capacity) as any}>
						{getStatusLabel(row.quantity, row.capacity)}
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
						<>
							<B.Button
								variant="secondary"
								className="h-9 px-3 text-[10px] disabled:opacity-40 disabled:cursor-not-allowed"
								disabled={row.quantity >= (row.capacity || 100)}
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
							{isAdmin && getStatusLabel(row.quantity, row.capacity) !== "In Stock" && (
								<B.Button
									variant="secondary"
									className="h-9 px-3 text-[10px] bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100"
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
								className="h-9 px-3 text-[10px]"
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
								className="h-9 px-3 text-[10px]"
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
							className="h-9 px-3 text-[10px]"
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
	);
}
