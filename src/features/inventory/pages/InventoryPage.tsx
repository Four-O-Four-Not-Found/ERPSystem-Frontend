import {
	Search,
	Filter,
	Plus,
	RotateCcw,
	History,
	Download,
} from "lucide-react";
import InventoryTable from "../components/InventoryTable";
import InventorySidebar from "../components/InventorySidebar";
import ProductModal from "../components/ProductModal";
import RestockModal from "../components/RestockModal";
import { useInventoryPage } from "../hooks/useInventoryPage";
import { useAuth } from "../../../app/auth";

export default function InventoryPage() {
	const { user } = useAuth();
	const {
		products,
		filteredProducts,
		history,
		restockRequests,
		suppliers,
		users,
		searchQuery,
		setSearchQuery,
		statusFilter,
		setStatusFilter,
		isProductModalOpen,
		setIsProductModalOpen,
		productForm,
		setProductForm,
		editingTarget,
		handleSaveProduct,
		openAddModal,
		openEditModal,
        isRestockModalOpen,
        setIsRestockModalOpen,
        restockTarget,
		openRestockModal,
		handleRestock,
		handleExportPDF,
	} = useInventoryPage();

	const isAdmin = user?.staff_type === "admin";
	const isInventoryManager = user?.staff_type === "inventory_manager";

	return (
		<div className="flex h-full flex-col px-3 py-6 sm:px-4 lg:px-6">
			<div className="flex-shrink-0 space-y-4">
				<div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
					<div className="flex items-center gap-6">
						<div className="relative flex-1">
							<Search
								className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300"
								size={20}
							/>
							<input
								type="text"
								placeholder="Search products, SKUs, or categories..."
								value={searchQuery}
								onChange={(e) => setSearchQuery(e.target.value)}
								className="w-full rounded-[1.25rem] border border-slate-100 bg-slate-50 py-4 pl-14 pr-6 text-sm font-bold text-slate-900 outline-none transition-all placeholder:text-slate-300 focus:bg-white focus:ring-4 focus:ring-blue-400/5"
							/>
						</div>
						<div className="flex items-center gap-3">
							<div className="flex h-12 w-12 items-center justify-center rounded-[1.25rem] bg-slate-50 text-slate-400">
                                <Filter size={20} />
                            </div>
							<select
								value={statusFilter}
								onChange={(e) => setStatusFilter(e.target.value)}
								className="rounded-2xl border border-slate-100 bg-slate-50 px-6 py-3.5 text-sm font-black text-slate-900 outline-none transition-all focus:bg-white"
							>
								<option value="all">All Status</option>
								<option value="in_stock">In Stock</option>
								<option value="low">Low Stock</option>
								<option value="out">Out of Stock</option>
							</select>
						</div>
					</div>
					<div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-50 pt-6">
						<div>
							{isInventoryManager && (
								<button className="flex items-center gap-2.5 rounded-2xl bg-amber-500 px-6 py-3 text-sm font-black text-white shadow-lg shadow-amber-200 transition-all hover:bg-amber-600 hover:-translate-y-0.5">
									<RotateCcw size={18} />
									Restock Requests
								</button>
							)}
						</div>
						<div className="flex items-center gap-4">
							{!isAdmin && (
								<button
									onClick={openAddModal}
									className="flex items-center gap-2.5 rounded-2xl bg-slate-900 px-6 py-3 text-sm font-black text-white shadow-xl shadow-slate-200 transition-all hover:bg-slate-800 hover:-translate-y-0.5"
								>
									<Plus size={18} />
									New Product
								</button>
							)}
							<button onClick={handleExportPDF} className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 shadow-sm transition-all hover:bg-blue-600 hover:text-white">
								<Download size={20} />
							</button>
						</div>
					</div>
				</div>
			</div>

			<div className="mt-8 grid min-h-0 flex-1 gap-8 xl:grid-cols-[minmax(0,1fr)_28rem]">
				<InventoryTable
					products={filteredProducts}
					isAdmin={isAdmin}
					isInventoryManager={isInventoryManager}
					onOpenRestockModal={openRestockModal}
					onOpenEditModal={openEditModal}
					onDeleteProduct={() => {}}
				/>

				<InventorySidebar
					isAdmin={isAdmin}
					pendingRequests={restockRequests.filter(
						(r) => r.status === "pending",
					)}
					recentHistory={history}
					products={products}
					suppliers={suppliers}
					users={users}
					onSetRequestDecisionTarget={() => {}}
					onSetSelectedHistoryEntry={() => {}}
				/>
			</div>

			{isProductModalOpen && (
				<ProductModal
					editingTarget={editingTarget}
					productForm={productForm}
					suppliers={suppliers}
					users={users}
					onSetProductForm={setProductForm}
					onStocksChange={() => {}}
					onStockMaximumChange={() => {}}
					onSave={handleSaveProduct}
					onClose={() => setIsProductModalOpen(false)}
				/>
			)}

            {isRestockModalOpen && restockTarget && (
                <RestockModal
                    product={restockTarget}
                    suppliers={suppliers}
                    onClose={() => setIsRestockModalOpen(false)}
                    onSubmit={handleRestock}
                />
            )}
		</div>
	);
}
