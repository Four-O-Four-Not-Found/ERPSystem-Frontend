import {
	Search,
	Filter,
	Plus,
	RotateCcw,
	Download,
	Box,
	ClipboardList,
	Building2
} from "lucide-react";
import InventoryTable from "../components/InventoryTable";
import InventoryHistoryTable from "../components/InventoryHistoryTable";
import WarehouseTable from "../components/WarehouseTable";
import InventorySidebar from "../components/InventorySidebar";
import ProductModal from "../components/ProductModal";
import RestockModal from "../components/RestockModal";
import { useInventoryPage } from "../hooks/useInventoryPage";
import { useAuth } from "../../../app/auth";
import * as S from "./InventoryPage.styles";
import * as B from "../../../core/styles/BaseComponents.styles";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../../app/components/ui/tabs";

export default function InventoryPage() {
	const { user } = useAuth();
	const {
		products,
		filteredProducts,
		history,
		historyPagination,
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
		setHistoryPage,
		warehouses,
		loading,
	} = useInventoryPage();

	const isAdmin = user?.staff_type === "admin";
	const isInventoryManager = user?.staff_type === "inventory_manager";

	return (
		<S.InventoryContainer>
			<S.ControlCard>
				<S.SearchBarRow>
					<S.SearchWrapper>
						<Search size={20} />
						<B.Input
							type="text"
							placeholder="Search products, SKUs, or categories..."
							value={searchQuery}
							onChange={(e) => setSearchQuery(e.target.value)}
							style={{ 
								borderRadius: '1.25rem', 
								paddingLeft: '3.5rem', 
								backgroundColor: 'var(--muted)',
								fontWeight: 'bold'
							}}
						/>
					</S.SearchWrapper>
					<S.FilterWrapper>
						<div className="icon-box">
							<Filter size={20} />
						</div>
						<select
							value={statusFilter}
							onChange={(e) => setStatusFilter(e.target.value)}
						>
							<option value="all">All Status</option>
							<option value="in_stock">In Stock</option>
							<option value="low">Low Stock</option>
							<option value="out">Out of Stock</option>
						</select>
					</S.FilterWrapper>
				</S.SearchBarRow>

				<S.ActionRow>
					<div className="flex-1">
						{!isAdmin && (
							<S.NewProductButton onClick={openAddModal}>
								<Plus size={18} />
								New Product
							</S.NewProductButton>
						)}
					</div>
					<div className="flex items-center gap-4">
						<S.ExportPDFButton onClick={handleExportPDF}>
							<Download size={20} />
						</S.ExportPDFButton>
					</div>
				</S.ActionRow>
			</S.ControlCard>

			<Tabs defaultValue="stocks" className="w-full">
				<div className="flex items-center justify-between mb-2">
					<TabsList>
						<TabsTrigger value="stocks">
							<Box size={16} />
							<span>Real-time Stocks</span>
						</TabsTrigger>
						<TabsTrigger value="history">
							<ClipboardList size={16} />
							<span>Transaction Logs</span>
						</TabsTrigger>
						<TabsTrigger value="warehouses">
							<Building2 size={16} />
							<span>Warehouses</span>
						</TabsTrigger>
					</TabsList>
				</div>

				<TabsContent value="stocks">
					<S.ContentGrid>
						<InventoryTable
							products={filteredProducts}
							isAdmin={isAdmin}
							isInventoryManager={isInventoryManager}
							onOpenRestockModal={openRestockModal}
							onOpenEditModal={openEditModal}
							onDeleteProduct={() => {}}
							loading={loading}
						/>

						<InventorySidebar
							isAdmin={isAdmin}
							pendingRequests={restockRequests.filter(
								(r: any) => r.status === "pending",
							)}
							recentHistory={history.slice(0, 5)}
							products={products}
							suppliers={suppliers}
							users={users}
							onSetRequestDecisionTarget={() => {}}
							onSetSelectedHistoryEntry={() => {}}
						/>
					</S.ContentGrid>
				</TabsContent>

				<TabsContent value="history">
					<div className="h-[70vh]">
						<InventoryHistoryTable 
							data={history}
							page_number={historyPagination.page_number}
							total_pages={historyPagination.total_pages}
							total_records={historyPagination.total_records}
							onPageChange={setHistoryPage}
							loading={loading}
						/>
					</div>
				</TabsContent>

				<TabsContent value="warehouses">
					<WarehouseTable 
						warehouses={warehouses}
						loading={loading}
					/>
				</TabsContent>
			</Tabs>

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
		</S.InventoryContainer>
	);
}
