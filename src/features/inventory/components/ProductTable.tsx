import {
	faBox,
	faPencil,
	faTrashCan,
	faBagShopping,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { DataTable, Column } from "../../../app/components/ui/DataTable";
import * as B from "../../../core/styles/BaseComponents.styles";
import { Badge } from "../../../core/styles/Surfaces.styles";
import { Product } from "../../../core/types/inventory";

interface ProductTableProps {
	products: Product[];
	isAdmin: boolean;
	isInventoryManager: boolean;
	onOpenEditModal: (product: any) => void;
	onArchiveProduct: (id: string | number) => void;
	onRestoreProduct: (id: string | number) => void;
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
							{row.status === "archived" && (
								<Badge variant="secondary">Archived</Badge>
							)}
						</div>
					</div>
				</div>
			),
		},
		{
			header: "Classification",
			accessorKey: "category",
			sortable: true,
			responsiveHidden: true,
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
						{row.pieces_per_unit && row.pieces_per_unit > 1 && (
							<span className="ml-1 text-primary">
								(x{row.pieces_per_unit} pcs)
							</span>
						)}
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
			header: "Created At",
			accessorKey: "created_at",
			sortable: true,
			responsiveHidden: true,
		},
		{
			header: "Actions",
			accessorKey: "actions",
			sortable: false,
			cell: ({ row }) => (
				<div className="flex items-center gap-2">
					{(isAdmin || isInventoryManager) && row.status !== "archived" && (
						<>
							<B.Button
								variant="secondary"
								className="h-9 w-9 p-0 flex items-center justify-center"
								title="Edit"
								onClick={(e: any) => {
									e.stopPropagation();
									onOpenEditModal(row);
								}}
							>
								<FontAwesomeIcon icon={faPencil} style={{ fontSize: "14px" }} />
							</B.Button>
							<B.Button
								variant="danger"
								className="h-9 w-9 p-0 flex items-center justify-center"
								title="Archive"
								onClick={(e: any) => {
									e.stopPropagation();
									onArchiveProduct(row.product_id);
								}}
							>
								<FontAwesomeIcon
									icon={faTrashCan}
									style={{ fontSize: "14px" }}
								/>
							</B.Button>
						</>
					)}
					{row.status === "archived" && isAdmin && (
						<B.Button
							variant="secondary"
							className="h-9 w-9 p-0 flex items-center justify-center"
							title="Restore"
							onClick={(e: any) => {
								e.stopPropagation();
								onRestoreProduct(row.product_id);
							}}
						>
							<FontAwesomeIcon
								icon={faBagShopping}
								style={{ fontSize: "14px" }}
							/>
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
