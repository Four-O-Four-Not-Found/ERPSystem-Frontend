import { useState, useMemo, useEffect } from "react";
import {
	Box,
	History,
	CheckCircle2,
	AlertTriangle
} from "lucide-react";
import InventoryTable from "../components/InventoryTable";
import InventoryHistoryTable from "../components/InventoryHistoryTable";
import WarehouseNodes from "../components/WarehouseNodes";
import WarehouseTable from "../components/WarehouseTable";
import { useInventoryPage } from "../hooks/useInventoryPage";
import { ProductView } from "../../../core/types/inventory";
import { useAuth } from "../../../app/auth";
import * as B from "../../../core/styles/BaseComponents.styles";
import PageLayout7030 from "../../../app/components/layout/PageLayout7030";
import RightDrawer from "../../../app/components/ui/RightDrawer";
import UniversalTableHeader from "../../../app/components/ui/UniversalTableHeader";
import {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from "../../../app/components/ui/tabs";

export default function GlobalInventoryHub() {
	const { user } = useAuth();
    const [selectedProduct, setSelectedProduct] = useState<ProductView | null>(null);
    const [isAddingProduct, setIsAddingProduct] = useState(false);
	const {
		filteredProducts,
		history,
		historyPagination,
		searchQuery,
		setSearchQuery,
		handleExportPDF,
		setHistoryPage,
		warehouses,
		loading,
	} = useInventoryPage();

    const [isMobile, setIsMobile] = useState(false);
    useEffect(() => {
        const checkMobile = () => window.innerWidth < 1024;
        setIsMobile(checkMobile());
        window.addEventListener('resize', () => setIsMobile(checkMobile()));
    }, []);

	const isAdmin = user?.staff_type === "admin";
	const isInventoryManager = user?.staff_type === "inventory_manager";

    const stockStats = useMemo(() => [
        { label: "Healthy Stock", value: filteredProducts.filter(p => p.status === 'in_stock').length.toString(), icon: CheckCircle2, color: "text-emerald-500", bg: "bg-emerald-50" },
        { label: "Low Stock Alert", value: filteredProducts.filter(p => p.status === 'low').length.toString(), icon: AlertTriangle, color: "text-amber-500", bg: "bg-amber-50" },
        { label: "Out of Stock", value: filteredProducts.filter(p => p.status === 'out').length.toString(), icon: Box, color: "text-rose-500", bg: "bg-rose-50" },
    ], [filteredProducts]);

    const tableSlot = (
        <Tabs defaultValue="stocks" className="flex-1 min-h-0 flex flex-col bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-sm m-0">
            <div className="p-8 border-b border-slate-50 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-12">
                    <div>
                        <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">Inventory Hub</h2>
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1">Institutional Material Resource Governance</p>
                    </div>
                    <TabsList className="bg-slate-50 p-1 rounded-xl">
                        <TabsTrigger 
                            value="stocks" 
                            className="px-6 py-2 text-[10px] font-black uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-sm"
                        >
                            Master Stock
                        </TabsTrigger>
                        <TabsTrigger 
                            value="history" 
                            className="px-6 py-2 text-[10px] font-black uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-sm"
                        >
                            Audit Ledger
                        </TabsTrigger>
                        <TabsTrigger 
                            value="intelligence" 
                            className="px-6 py-2 text-[10px] font-black uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-sm"
                        >
                            Intelligence
                        </TabsTrigger>
                    </TabsList>
                </div>
            </div>

            <TabsContent
                value="stocks"
                className="flex-1 min-h-0 flex flex-col p-6 m-0"
            >
                <div className="flex flex-col h-full">
                    <UniversalTableHeader 
                        searchTerm={searchQuery}
                        onSearchChange={setSearchQuery}
                        onExportClick={handleExportPDF}
                        onAddClick={() => setIsAddingProduct(true)}
                        searchPlaceholder="Filter SKU or Item Name..."
                    />

                    <div className="flex-1 min-h-0 mt-6">
                        <InventoryTable
                            products={filteredProducts}
                            isAdmin={isAdmin}
                            isInventoryManager={isInventoryManager}
                            onOpenRestockModal={() => {}}
                            onOpenEditModal={(p) => setSelectedProduct(p)}
                            onDeleteProduct={() => {}}
                            onOpenAddModal={() => setIsAddingProduct(true)}
                            onSelect={(p) => setSelectedProduct(p)}
                            loading={loading}
                        />
                    </div>
                </div>
            </TabsContent>

            <TabsContent value="history" className="flex-1 min-h-0 m-0 p-6">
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

            <TabsContent value="intelligence" className="flex-1 min-h-0 m-0 p-8 overflow-auto custom-scrollbar">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="space-y-8">
                        <div>
                            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 mb-6">Warehouse Network Visualization</h3>
                            <div className="p-8 bg-slate-900 rounded-[2.5rem] text-white shadow-xl shadow-slate-200">
                                <WarehouseNodes warehouses={warehouses} loading={loading} />
                            </div>
                        </div>
                        <div>
                            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 mb-6">Network Metadata</h3>
                            <WarehouseTable warehouses={warehouses} loading={loading} />
                        </div>
                    </div>
                    <div className="space-y-8">
                        <div>
                            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 mb-6">Stock Health Metrics</h3>
                            <div className="grid grid-cols-1 gap-4">
                                {stockStats.map((stat, i) => (
                                    <div key={i} className="p-6 bg-white border border-slate-100 rounded-3xl flex items-center justify-between">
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
                        </div>
                         <div className="p-8 bg-slate-50 border border-slate-100 rounded-[2.5rem]">
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Automated Node Alert</h4>
                            <p className="text-xs text-slate-500 italic">Personnel nodes operating within baseline parameters.</p>
                        </div>
                    </div>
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
      <div className="flex-1 min-h-0 overflow-hidden">
        {tableSlot}
      </div>

      {/* Details Side Panel */}
      <RightDrawer
        isOpen={!!selectedProduct}
        onClose={() => setSelectedProduct(null)}
        title="Inventory Item Detail"
        description={`${selectedProduct?.product_name || 'Item'} SKU: ${selectedProduct?.sku || 'N/A'}`}
        footer={
            <div className="flex gap-3">
                <B.Button variant="outline" size="md" className="flex-1">Edit Metadata</B.Button>
                <B.Button variant="primary" size="md" className="flex-1">Stock Adjustment</B.Button>
            </div>
        }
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

             <div className="space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Transaction History</h4>
                <div className="flex items-center gap-4 pl-2 text-slate-400 italic text-xs border-l-2 border-slate-100">
                   <History size={16} />
                   Historical movements for this SKU are currently being indexed.
                </div>
             </div>
          </div>
        )}
      </RightDrawer>

      {/* Add Product Side Panel */}
      <RightDrawer
        isOpen={isAddingProduct}
        onClose={() => setIsAddingProduct(false)}
        title="Add New Inventory Item"
        description="Register a new SKU into the global catalog"
        footer={
            <div className="flex gap-3">
                 <B.Button variant="secondary" onClick={() => setIsAddingProduct(false)} className="flex-1">Cancel</B.Button>
                 <B.Button variant="primary" className="flex-1">Confirm Registration</B.Button>
            </div>
        }
      >
          <div className="space-y-6">
              <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Product Name</label>
                  <B.Input placeholder="e.g. Premium Cement 40kg" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">SKU Code</label>
                        <B.Input placeholder="SKU-XXX-000" />
                  </div>
                  <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Initial Stock</label>
                        <B.Input type="number" placeholder="0" />
                  </div>
              </div>
              <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Target Warehouse</label>
                  <select className="w-full p-4 border border-slate-100 rounded-2xl bg-slate-50 text-xs font-bold uppercase">
                      {warehouses.map(w => (
                          <option key={w.warehouse_id} value={w.warehouse_id}>{w.warehouse_name}</option>
                      ))}
                  </select>
              </div>
          </div>
      </RightDrawer>
    </B.PageContainer>
	);
}
