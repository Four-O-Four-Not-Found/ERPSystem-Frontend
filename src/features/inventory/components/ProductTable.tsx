import { Package, Pencil, Trash2, ShoppingBag } from "lucide-react";
import { DataTable, Column } from "../../../app/components/ui/DataTable";
import * as B from "../../../core/styles/BaseComponents.styles";
import { Badge } from "../../../core/styles/Surfaces.styles";
import { Product } from "../../../core/types/inventory";

interface ProductTableProps {
	products: Product[];
	isAdmin: boolean;
	isInventoryManager: boolean;
	onOpenEditModal: (product: any) => void;
	onArchiveProduct: (id: string) => void;
	onRestoreProduct: (id: string) => void;
	onSelect: (product: any) => void;
	loading: boolean;
	currentPage?: number;
	onPageChange?: (page: number) => void;
	pageSize?: number;
	onPageSizeChange?: (size: number) => void;
	totalPages?: number;
}

export default function ProductTable({
	products,
	isAdmin,
	isInventoryManager,
	onOpenEditModal,
	onArchiveProduct,
	onRestoreProduct,
	onSelect,
	loading,
	currentPage,
	onPageChange,
	pageSize,
	onPageSizeChange,
	totalPages,
}: ProductTableProps) {
	const columns: Column<Product>[] = [
		{
			header: "Product Entity",
			accessorKey: "product_id",
			sortable: true,
			cell: ({ row }) => (
				<div className="flex items-center gap-4 py-1">
					<div className="flex h-12 w-12 items-center justify-center rounded-[1.5rem] border bg-primary/10 border-primary/20 shadow-sm">
						<Package size={22} className="text-primary" />
					</div>
					<div>
						<div className="flex items-center gap-2">
							<span className="block text-sm font-black text-foreground uppercase tracking-tight leading-none">
								{row.product_name}
							</span>
							{row.status === "archived" && <Badge variant="secondary">Archived</Badge>}
						</div>
						<span className="mt-1.5 block text-[10px] font-bold uppercase tracking-widest text-mutedForeground">
							Resource #{row.product_id}
						</span>
					</div>
				</div>
			),
		},
		{
			header: "Classification",
			accessorKey: "category",
			sortable: true,
			cell: ({ row }) => (
				<span className="text-[11px] font-black uppercase text-foreground">
					{row.category || "Uncategorized"}
				</span>
			),
		},
		{
			header: "Valuation",
			accessorKey: "price",
			sortable: true,
			cell: ({ row }) => (
				<div className="flex flex-col">
					<span className="text-sm font-black text-foreground">
						₱{row.price?.toLocaleString() || "0"}
					</span>
					<span className="text-[9px] font-bold text-mutedForeground uppercase tracking-widest">
						Per {row.unit_of_measure || "pc"}
					</span>
				</div>
			),
		},
		{
			header: "Registry Status",
			accessorKey: "status",
			sortable: true,
			cell: ({ row }) => (
				<Badge variant={row.status === "approved" ? "success" : "secondary"}>
					{row.status?.toUpperCase() || "PENDING"}
				</Badge>
			),
		},
		{
			header: "Actions",
			accessorKey: "actions",
			cell: ({ row }) => (
				<div className="flex items-center gap-2">
					{(isAdmin || isInventoryManager) && row.status !== "archived" && (
						<>
							<B.Button
								variant="secondary"
								className="h-9 px-3 text-[10px]"
								onClick={(e: any) => {
									e.stopPropagation();
									onOpenEditModal(row);
								}}
							>
								<Pencil size={14} className="mr-2" />
								Edit
							</B.Button>
							<B.Button
								variant="danger"
								className="h-9 px-3 text-[10px]"
								onClick={(e: any) => {
									e.stopPropagation();
									onArchiveProduct(row.product_id);
								}}
							>
								<Trash2 size={14} className="mr-2" />
								Archive
							</B.Button>
						</>
					)}
					{row.status === "archived" && isAdmin && (
						<B.Button
							variant="secondary"
							className="h-9 px-3 text-[10px]"
							onClick={(e: any) => {
								e.stopPropagation();
								onRestoreProduct(row.product_id);
							}}
						>
							<ShoppingBag size={14} className="mr-2" />
							Restore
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
			searchPlaceholder="Search product registry..."
			className="border-none shadow-none"
			rowIdAccessor="product_id"
			currentPage={currentPage}
			onPageChange={onPageChange}
			pageSize={pageSize}
			onPageSizeChange={onPageSizeChange}
			totalPages={totalPages}
		/>
	);
}
