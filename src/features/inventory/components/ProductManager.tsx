import React from "react";
import { faPlus, faMagnifyingGlass, faFilter, faDownload } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import * as B from "../../../core/styles/BaseComponents.styles";
import * as S from "../pages/InventoryPage.styles";
import ProductTable from "./ProductTable";

interface ProductManagerProps {
	products: any[];
	isAdmin: boolean;
	isInventoryManager: boolean;
	onOpenAddProduct: () => void;
	onImportProducts: () => void;
	onOpenEditProduct: (p: any) => void;
	handleArchiveProduct: (id: string | number) => void;
	handleRestoreProduct: (id: string | number) => void;
	onSelectProduct: (p: any) => void;
	loading: boolean;
	searchQuery: string;
	setSearchQuery: (q: string) => void;
	statusFilter: string;
	setStatusFilter: (s: string) => void;
	currentPage?: number;
	onPageChange?: (page: number) => void;
	pageSize?: number;
	onPageSizeChange?: (size: number) => void;
	totalPages?: number;
}

export default function ProductManager({
	products,
	isAdmin,
	isInventoryManager,
	onOpenAddProduct,
	onImportProducts,
	onOpenEditProduct,
	handleArchiveProduct,
	handleRestoreProduct,
	onSelectProduct,
	loading,
	searchQuery,
	setSearchQuery,
	statusFilter,
	setStatusFilter,
	onSelectProduct: (p: any) => void;
	loading: boolean;
	searchQuery: string;
	setSearchQuery: (q: string) => void;
	statusFilter: string;
	setStatusFilter: (s: string) => void;
	currentPage?: number;
	onPageChange?: (page: number) => void;
	pageSize?: number;
	onPageSizeChange?: (size: number) => void;
	totalPages?: number;
}

export default function ProductManager({
	products,
	isAdmin,
	isInventoryManager,
	onOpenAddProduct,
	onImportProducts,
	onOpenEditProduct,
	handleArchiveProduct,
	handleRestoreProduct,
	onSelectProduct,
	loading,
	searchQuery,
	setSearchQuery,
	statusFilter,
	setStatusFilter,
	currentPage,
	onPageChange,
	pageSize,
	onPageSizeChange,
	totalPages,
}: ProductManagerProps) {
	const [localPage, setLocalPage] = React.useState(1);
	const [localPageSize, setLocalPageSize] = React.useState(20);

	const filteredProducts = React.useMemo(() => {
		return products.filter((p) => {
			const term = searchQuery.toLowerCase().trim();
			const matchesSearch = term
				? p.product_name?.toLowerCase().includes(term) ||
				  p.category?.toLowerCase().includes(term) ||
				  String(p.product_id).includes(term)
				: true;
			const matchesStatus = statusFilter === "all" ? true : p.status === statusFilter;
			return matchesSearch && matchesStatus;
		});
	}, [products, searchQuery, statusFilter]);

	const totalPagesLocal = Math.ceil(filteredProducts.length / localPageSize) || 1;
	
	const paginatedProducts = React.useMemo(() => {
		const start = (localPage - 1) * localPageSize;
		return filteredProducts.slice(start, start + localPageSize);
	}, [filteredProducts, localPage, localPageSize]);

	React.useEffect(() => {
		if (localPage > totalPagesLocal) {
			setLocalPage(1);
		}
	}, [totalPagesLocal, localPage]);

	return (
		<div className="flex h-full min-h-0 flex-col gap-6">
			{/* Toolbar */}
			<div className="flex items-center gap-3 w-full">
				<div className="relative flex-1 min-w-0">
					<FontAwesomeIcon
						icon={faMagnifyingGlass}
						className="absolute left-4 top-1/2 -translate-y-1/2 text-mutedForeground"
						style={{ fontSize: "16px" }}
					/>
					<input
						type="text"
						placeholder="Search product registry..."
						className="h-11 w-full rounded-2xl border border-border bg-card pl-11 pr-4 text-xs font-bold uppercase tracking-wider text-foreground transition-all focus:border-primary"
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
					/>
				</div>
				
				<div className="flex items-center gap-2 rounded-2xl border border-border bg-card px-4 h-11 shrink-0">
					<FontAwesomeIcon icon={faFilter} style={{ fontSize: "14px" }} className="text-mutedForeground" />
					<select
						className="bg-transparent text-[10px] font-black uppercase tracking-widest text-foreground outline-none cursor-pointer"
						value={statusFilter}
						onChange={(e) => setStatusFilter(e.target.value)}
					>
						<option value="all">ALL</option>
						<option value="approved">ACTIVE</option>
						<option value="archived">ARCHIVED</option>
					</select>
				</div>

				{(isAdmin || isInventoryManager) && (
					<div className="flex items-center gap-2 shrink-0">
						<B.IconButton
							className="h-11 w-11 border border-border bg-card"
							onClick={onImportProducts}
							title="Import CSV"
						>
							<FontAwesomeIcon icon={faDownload} style={{ fontSize: "18px" }} className="rotate-0" />
						</B.IconButton>
						<B.IconButton
							className="h-11 w-11 bg-primary text-white hover:bg-primary/90"
							onClick={onOpenAddProduct}
							title="Add Product"
						>
							<FontAwesomeIcon icon={faPlus} style={{ fontSize: "20px" }} />
						</B.IconButton>
					</div>
				)}
			</div>

			{/* Main Data Surface */}
			<S.TableSurface className="min-h-0 flex-1">
				<ProductTable
					products={paginatedProducts}
					isAdmin={isAdmin}
					isInventoryManager={isInventoryManager}
					onOpenEditModal={onOpenEditProduct}
					onArchiveProduct={handleArchiveProduct}
					onRestoreProduct={handleRestoreProduct}
					onSelect={onSelectProduct}
					loading={loading}
					currentPage={localPage}
					onPageChange={setLocalPage}
					pageSize={localPageSize}
					onPageSizeChange={setLocalPageSize}
					totalPages={totalPagesLocal}
				/>
			</S.TableSurface>
		</div>
	);
}
