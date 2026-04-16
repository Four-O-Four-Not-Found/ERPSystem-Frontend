import { Search, Filter, Plus, RotateCcw, History, Download } from "lucide-react";
import InventoryTable from "../components/InventoryTable";
import InventorySidebar from "../components/InventorySidebar";
import ProductModal from "../components/ProductModal";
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
    staffs,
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
  } = useInventoryPage();

  const isAdmin = user?.staff_type === "admin";
  const isInventoryManager = user?.staff_type === "inventory_manager";

  return (
    <div className="flex h-full flex-col px-3 py-6 sm:px-4 lg:px-6">
      <div className="flex-shrink-0 space-y-4">
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-4 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter size={18} className="text-gray-500" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Status</option>
                <option value="in_stock">In Stock</option>
                <option value="low">Low Stock</option>
                <option value="out">Out of Stock</option>
              </select>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between gap-3 border-t border-gray-100 pt-3">
            <div>
              {isInventoryManager && (
                <button className="flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-1.5 text-sm font-medium text-white hover:bg-amber-600">
                  <RotateCcw size={16} />
                  Request Restock
                </button>
              )}
            </div>
            <div className="flex items-center gap-3">
              {!isAdmin && (
                <button
                  onClick={openAddModal}
                  className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-green-700"
                >
                  <Plus size={16} />
                  Add Product
                </button>
              )}
              {isAdmin && (
                <button className="flex items-center gap-2 rounded-lg bg-gray-200 px-4 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-300">
                  <History size={16} />
                  Inventory History
                </button>
              )}
              <button className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-blue-700">
                <Download size={16} />
                Export
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 grid min-h-0 flex-1 gap-6 xl:grid-cols-[minmax(0,1fr)_28rem]">
        <InventoryTable
          products={filteredProducts}
          isAdmin={isAdmin}
          isInventoryManager={isInventoryManager}
          onOpenRequestModal={() => {}}
          onOpenEditModal={openEditModal}
          onDeleteProduct={() => {}}
        />

        <InventorySidebar
          isAdmin={isAdmin}
          pendingRequests={restockRequests.filter((r) => r.status === "pending")}
          recentHistory={history}
          products={products}
          suppliers={suppliers}
          staffs={staffs}
          onSetRequestDecisionTarget={() => {}}
          onSetSelectedHistoryEntry={() => {}}
        />
      </div>

      {isProductModalOpen && (
        <ProductModal
          editingTarget={editingTarget}
          productForm={productForm}
          suppliers={suppliers}
          staffs={staffs}
          onSetProductForm={setProductForm}
          onStocksChange={() => {}}
          onStockMaximumChange={() => {}}
          onSave={handleSaveProduct}
          onClose={() => setIsProductModalOpen(false)}
        />
      )}
    </div>
  );
}
