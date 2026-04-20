import { Package, RotateCcw, Pencil, Trash2, Plus, Check, X } from "lucide-react";
import { ProductView, ProductStatus } from "../../../core/types/inventory";
import { InventoryTableProps } from "./InventoryTable.types";
import { DataTable, Column } from "../../../app/components/ui/DataTable";
import * as B from "../../../core/styles/BaseComponents.styles";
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
	onOpenAddModal,
	onSelect,
	loading,
}: InventoryTableProps) {
	const columns: Column<ProductView>[] = [
		{
			header: "Product Resource",
			accessorKey: "product_name",
			sortable: true,
			cell: ({ row }) => (
				<div className={cn("flex items-center gap-4 py-1", row.is_deleted && "opacity-40 grayscale")}>
					<div className={cn(
						"flex h-12 w-12 items-center justify-center rounded-2xl border transition-all shadow-sm",
						row.is_deleted ? "bg-slate-100 border-slate-200" : "bg-white border-slate-100 group-hover:border-blue-200"
					)}>
						<Package size={20} className={cn(row.is_deleted ? "text-slate-300" : "text-slate-400 group-hover:text-blue-500")} />
					</div>
					<div>
						<div className="flex items-center gap-2">
							<span className="block text-sm font-black text-slate-900 uppercase tracking-tight leading-none">
								{row.product_name}
							</span>
							{row.is_deleted && (
								<span className="px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest bg-slate-100 text-slate-500 border border-slate-200">Archived</span>
							)}
						</div>
						<span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1 block">
							{row.sku}
						</span>
					</div>
				</div>
			),
		},
		{
			header: "Category Hub",
			accessorKey: "category",
			sortable: true,
			cell: ({ row }) => (
				<span className={cn("text-[10px] font-black uppercase tracking-widest", row.is_deleted ? "text-slate-300" : "text-slate-400")}>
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
					<span className="text-sm font-black text-slate-900">
						{row.stocks} <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Units</span>
					</span>
					<div className="flex items-center gap-2 mt-1">
						<div className="h-1 w-12 bg-slate-50 rounded-full overflow-hidden">
							<div className="h-full bg-blue-500" style={{ width: `${Math.min(100, (row.stocks / (row.stock_maximum || 100)) * 100)}%` }} />
						</div>
						<span className="text-[9px] font-bold text-slate-300 uppercase tracking-widest">
							Cap: {row.stock_maximum}
						</span>
					</div>
				</div>
			),
		},
		{
			header: "Appraisal",
			accessorKey: "price",
			cell: ({ row }) => (
				<span className={cn("text-xs font-black text-slate-900", row.is_deleted && "opacity-40")}>
					₱{row.price?.toLocaleString()}
				</span>
			),
		},
		{
			header: "Audit Hub",
			accessorKey: "status",
			sortable: true,
			cell: ({ row }) => (
				<div className={cn("flex flex-col gap-1", row.is_deleted && "opacity-40")}>
					{row.status === "approved" ? (
						<B.Badge variant={getStatusColor(row.stock_status) as any}>
							{getStatusLabel(row.stock_status)}
						</B.Badge>
					) : (
						<B.Badge variant={row.status === "pending_approval" ? "warning" : "danger"}>
							{row.status === "pending_approval" ? "Pending Admin" : "Rejected"}
						</B.Badge>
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
								<div className="flex items-center gap-1.5 pr-2 border-r border-slate-100 mr-1.5">
									<button
										onClick={(e) => {
											e.stopPropagation();
											if (onApproveProduct) onApproveProduct(row.product_id);
										}}
										className="h-8 w-8 rounded-xl bg-emerald-50 text-emerald-600 hover:bg-emerald-500 hover:text-white flex items-center justify-center transition-all"
										title="Approve Resource"
									>
										<Check size={14} />
									</button>
									<button
										onClick={(e) => {
											e.stopPropagation();
											if (onRejectProduct) onRejectProduct(row.product_id);
										}}
										className="h-8 w-8 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-500 hover:text-white flex items-center justify-center transition-all"
										title="Reject Proposal"
									>
										<X size={14} />
									</button>
								</div>
							)}
							{(isAdmin || isInventoryManager) && row.status === "approved" && (
								<button
									onClick={(e) => {
										e.stopPropagation();
										onOpenRestockModal(row);
									}}
									className="h-8 w-8 rounded-xl bg-slate-50 text-slate-400 hover:bg-blue-50 hover:text-blue-600 flex items-center justify-center transition-all"
									title="Restock Flow"
								>
									<RotateCcw size={14} />
								</button>
							)}
							<button
								onClick={(e) => {
									e.stopPropagation();
									onOpenEditModal(row);
								}}
								className="h-8 w-8 rounded-xl bg-slate-50 text-slate-400 hover:bg-amber-50 hover:text-amber-600 flex items-center justify-center transition-all"
								title="Config Details"
							>
								<Pencil size={14} />
							</button>
							{isAdmin && (
								<button
									onClick={(e) => {
										e.stopPropagation();
										onDeleteProduct(row.product_id);
									}}
									className="h-8 w-8 rounded-xl bg-slate-50 text-slate-400 hover:bg-rose-50 hover:text-rose-600 flex items-center justify-center transition-all"
									title="Move to Archive"
								>
									<Trash2 size={14} />
								</button>
							)}
						</>
					) : (
						<button
							onClick={(e) => {
								e.stopPropagation();
								onRestoreProduct(row.product_id);
							}}
							className="px-4 h-8 rounded-xl bg-emerald-500 text-white text-[10px] font-black uppercase tracking-widest hover:bg-emerald-600 flex items-center gap-2 transition-all shadow-md shadow-emerald-100"
							title="Restore Registry"
						>
							<Plus size={14} />
							Restore
						</button>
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
