import { useState, useMemo } from "react";
import {
	Search,
	Filter,
	Download,
	Box,
	ClipboardList,
	Building2,
	ChevronRight,
	History,
	Warehouse as WarehouseIcon,
    AlertTriangle,
    CheckCircle2
} from "lucide-react";
import { MapPin } from "lucide-react";
import InventoryTable from "../components/InventoryTable";
import InventoryHistoryTable from "../components/InventoryHistoryTable";
import WarehouseTable from "../components/WarehouseTable";
import WarehouseNodes from "../components/WarehouseNodes";
import { useInventoryPage } from "../hooks/useInventoryPage";
import { Warehouse, Product, ProductView } from "../../../core/types/inventory";
import { useAuth } from "../../../app/auth";
import * as S from "./InventoryPage.styles";
import * as B from "../../../core/styles/BaseComponents.styles";
import PageLayout7030 from "../../../app/components/layout/PageLayout7030";
import RightDrawer from "../../../app/components/ui/RightDrawer";
import {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from "../../../app/components/ui/tabs";

export default function GlobalInventoryHub() {
	const { user } = useAuth();
	const [activeWarehouse, setActiveWarehouse] = useState<string>("all");
    const [selectedProduct, setSelectedProduct] = useState<ProductView | null>(null);
	const {
		filteredProducts,
		history,
		historyPagination,
		searchQuery,
		setSearchQuery,
		statusFilter,
		setStatusFilter,
		openRestockModal,
		handleExportPDF,
		setHistoryPage,
		warehouses,
		loading,
	} = useInventoryPage();

	const isAdmin = user?.staff_type === "admin";
	const isInventoryManager = user?.staff_type === "inventory_manager";

    const stockStats = useMemo(() => [
        { label: "Healthy Stock", value: filteredProducts.filter(p => p.status === 'in_stock').length.toString(), icon: CheckCircle2, color: "text-emerald-500", bg: "bg-emerald-50" },
        { label: "Low Stock Alert", value: filteredProducts.filter(p => p.status === 'low').length.toString(), icon: AlertTriangle, color: "text-amber-500", bg: "bg-amber-50" },
        { label: "Out of Stock", value: filteredProducts.filter(p => p.status === 'out').length.toString(), icon: Box, color: "text-rose-500", bg: "bg-rose-50" },
    ], [filteredProducts]);

    const tableSlot = (
        <Tabs defaultValue="stocks" className="flex-1 min-h-0 flex flex-col">
            <TabsList className="bg-transparent border-b border-slate-200 w-full justify-start rounded-none h-auto p-0 mb-6 gap-8 shrink-0">
                <TabsTrigger
                    value="stocks"
                    className="bg-transparent border-none p-0 pb-3 rounded-none text-[11px] font-black uppercase tracking-widest data-[state=active]:text-emerald-600 data-[state=active]:border-b-2 data-[state=active]:border-emerald-600 data-[state=active]:shadow-none text-slate-400"
                >
                    Master Stock Levels
                </TabsTrigger>
                <TabsTrigger
                    value="history"
                    className="bg-transparent border-none p-0 pb-3 rounded-none text-[11px] font-black uppercase tracking-widest data-[state=active]:text-emerald-600 data-[state=active]:border-b-2 data-[state=active]:border-emerald-600 data-[state=active]:shadow-none text-slate-400"
                >
                    Audit Ledger
                </TabsTrigger>
            </TabsList>

            <TabsContent
                value="stocks"
                className="flex-1 min-h-0 flex flex-col gap-6 m-0"
            >
                <div className="flex items-center justify-between mb-4">
                    <div className="relative w-96">
                        <Search
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            size={18}
                        />
                        <B.Input
                            placeholder="Quick filter SKU or Item Name..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-10 h-11 border-slate-200 rounded-xl bg-slate-50/50"
                        />
                    </div>
                    <div className="flex items-center gap-4">
                        <S.FilterWrapper className="h-11">
                            <Filter size={18} />
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                            >
                                <option value="all">All Pulse Status</option>
                                <option value="in_stock">Healthy (In Stock)</option>
                                <option value="low">Warning (Low)</option>
                                <option value="out">Critical (Out)</option>
                            </select>
                        </S.FilterWrapper>
                    </div>
                </div>

                <InventoryTable
                    products={filteredProducts}
                    isAdmin={isAdmin}
                    isInventoryManager={isInventoryManager}
                    onOpenRestockModal={openRestockModal}
                    onOpenEditModal={(p) => console.log("Edit via catalog node", p)}
                    onDeleteProduct={() => {}}
                    onOpenAddModal={() => console.log("Add Product")}
                    onSelect={(p) => setSelectedProduct(p)}
                    loading={loading}
                />
            </TabsContent>

            <TabsContent value="history" className="flex-1 min-h-0 m-0">
                <div className="h-full">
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
        </Tabs>
    );

    const cardsSlot = (
        <div className="space-y-6">
            <div className="p-8 bg-slate-900 rounded-[2.5rem] text-white shadow-xl shadow-slate-200">
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Warehouse Network</span>
                <div className="mt-6">
                    <WarehouseNodes warehouses={warehouses} loading={loading} />
                </div>
            </div>

            <div className="grid gap-4">
                {stockStats.map((stat, i) => (
                    <div key={i} className="p-6 bg-white border border-slate-100 rounded-[2rem] flex items-center justify-between group hover:border-blue-200 transition-all">
                        <div>
                            <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">{stat.label}</span>
                            <p className="text-xl font-black text-slate-900 mt-1">{stat.value}</p>
                        </div>
                        <div className={`h-12 w-12 rounded-2xl ${stat.bg} ${stat.color} flex items-center justify-center`}>
                            <stat.icon size={20} />
                        </div>
                    </div>
                ))}
            </div>

            <div className="p-8 bg-white border border-slate-100 rounded-[2.5rem]">
                <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-6">Metadata Registry</h3>
                <div className="max-h-[300px] overflow-auto custom-scrollbar">
                    <WarehouseTable warehouses={warehouses} loading={loading} />
                </div>
            </div>
        </div>
    );

	return (
    <B.PageContainer className="overflow-hidden">
      <div className="flex items-center justify-end mb-6 shrink-0">
        <div className="flex items-center gap-3">
          <B.Button
            variant="outline"
            size="sm"
            onClick={handleExportPDF}
            className="gap-2 h-9 text-[10px] font-black uppercase tracking-widest bg-white"
          >
            <Download size={14} />
            Audit Export
          </B.Button>
        </div>
      </div>

      <PageLayout7030 
        tableContent={tableSlot}
        cardContent={cardsSlot}
      />

      <RightDrawer
        isOpen={!!selectedProduct}
        onClose={() => setSelectedProduct(null)}
        title="Inventory Item Detail"
        description={`${selectedProduct?.product_name || 'Item'} SKU: ${selectedProduct?.sku || 'N/A'}`}
      >
        {selectedProduct && (
          <div className="space-y-8">
            <div className="flex flex-col items-center text-center p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100">
               <div className="h-24 w-24 rounded-[2.5rem] bg-white border-2 border-slate-200 flex items-center justify-center text-slate-400 mb-6 shadow-sm">
                  <Box size={48} />
               </div>
               <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">{selectedProduct.product_name}</h3>
               <p className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-500 mt-2">PRODUCT_ID: {selectedProduct.sku}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
               <div className="p-5 bg-white border border-slate-100 rounded-3xl">
                  <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-2">Available Stock</span>
                  <div className="flex items-center gap-2 text-slate-900 font-bold uppercase text-lg">
                     {selectedProduct.stocks}
                  </div>
               </div>
               <div className="p-5 bg-white border border-slate-100 rounded-3xl">
                  <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-2">Health Level</span>
                  <div className={`flex items-center gap-2 font-bold uppercase text-xs ${
                    selectedProduct.status === 'in_stock' ? 'text-emerald-600' : 'text-rose-600'
                  }`}>
                     <div className={`h-2 w-2 rounded-full animate-pulse ${
                         selectedProduct.status === 'in_stock' ? 'bg-emerald-500' : 'bg-rose-500'
                     }`} />
                     {selectedProduct.status}
                  </div>
               </div>
            </div>

            <div className="space-y-3">
               <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Transaction History</h4>
               <div className="p-6 bg-slate-50 border border-slate-100 rounded-[2rem] flex items-center gap-4 text-slate-400 italic text-xs">
                  <History size={16} />
                  Historical movements for this SKU are currently being indexed.
               </div>
            </div>
          </div>
        )}
      </RightDrawer>
    </B.PageContainer>
	);
}
