import { Plus, Search, Filter } from "lucide-react";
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
	handleArchiveProduct: (id: string) => void;
	handleRestoreProduct: (id: string) => void;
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
	const filteredProducts = products.filter((p) => {
		const matchesSearch = p.product_name
			?.toLowerCase()
			.includes(searchQuery.toLowerCase());
		const matchesStatus = statusFilter === "all" || p.status === statusFilter;
		return matchesSearch && matchesStatus;
	});

	return (
		<div className="flex h-full min-h-0 flex-col gap-6">
			{/* Toolbar */}
			<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
				<div className="flex flex-1 items-center gap-4 max-w-2xl">
					<div className="relative flex-1">
						<Search
							className="absolute left-4 top-1/2 -translate-y-1/2 text-mutedForeground"
							size={16}
						/>
						<input
							type="text"
							placeholder="Search product registry..."
							className="h-12 w-full rounded-[1.25rem] border border-border bg-card pl-12 pr-4 text-xs font-bold uppercase tracking-wider text-foreground transition-all focus:border-primary focus:ring-4 focus:ring-primary/5"
							value={searchQuery}
							onChange={(e) => setSearchQuery(e.target.value)}
						/>
					</div>
					<div className="flex items-center gap-2 rounded-2xl border border-border bg-card px-4 py-2">
						<Filter size={14} className="text-mutedForeground" />
						<select
							className="bg-transparent text-[10px] font-black uppercase tracking-widest text-foreground outline-none cursor-pointer"
							value={statusFilter}
							onChange={(e) => setStatusFilter(e.target.value)}
						>
							<option value="all">Status: ALL_NODES</option>
							<option value="approved">Status: ACTIVE</option>
							<option value="archived">Status: ARCHIVED</option>
						</select>
					</div>
				</div>

				{(isAdmin || isInventoryManager) && (
					<div className="flex gap-2">
						<B.Button
							variant="secondary"
							className="h-12 rounded-[1.25rem] px-6 text-[10px] font-black uppercase tracking-[0.2em]"
							onClick={onImportProducts}
						>
							<Search size={16} className="mr-2" />
							IMPORT CSV
						</B.Button>
						<B.Button
							variant="primary"
							className="h-12 rounded-[1.25rem] px-6 text-[10px] font-black uppercase tracking-[0.2em]"
							onClick={onOpenAddProduct}
						>
							<Plus size={16} className="mr-2" />
							ADD PRODUCT
						</B.Button>
					</div>
				)}
			</div>

			{/* Main Data Surface */}
			<S.TableSurface className="min-h-0 flex-1">
				<ProductTable
					products={filteredProducts}
					isAdmin={isAdmin}
					isInventoryManager={isInventoryManager}
					onOpenEditModal={onOpenEditProduct}
					onArchiveProduct={handleArchiveProduct}
					onRestoreProduct={handleRestoreProduct}
					onSelect={onSelectProduct}
					loading={loading}
					currentPage={currentPage}
					onPageChange={onPageChange}
					pageSize={pageSize}
					onPageSizeChange={onPageSizeChange}
					totalPages={totalPages}
				/>
			</S.TableSurface>
		</div>
	);
}
