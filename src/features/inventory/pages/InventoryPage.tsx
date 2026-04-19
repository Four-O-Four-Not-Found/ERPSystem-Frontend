import { useState, useMemo, useEffect } from "react";
import {
	Box,
	History,
} from "lucide-react";
import InventoryTable from "../components/InventoryTable";
import { useInventoryPage } from "../hooks/useInventoryPage";
import { ProductView } from "../../../core/types/inventory";
import { useAuth } from "../../../app/auth";
import * as B from "../../../core/styles/BaseComponents.styles";
import RightDrawer from "../../../app/components/ui/RightDrawer";
import UniversalTableHeader from "../../../app/components/ui/UniversalTableHeader";
import CSVImporter from "../../../app/components/ui/CSVImporter";
import RestockModal from "../components/RestockModal";
import HubPageLayout from "../../../app/components/layout/HubPageLayout";
import AuditLogDrawer from "../../audit/components/AuditLogDrawer";
import { useGetAuditLogsQuery, AuditLog } from "../../audit/api/auditApi";
import { useUploadProductsCsvMutation, useUploadWarehousesCsvMutation } from "../api/inventoryApi";
import { DataTable } from "../../../app/components/ui/DataTable";
import { cn } from "../../../app/components/ui/utils";

export default function GlobalInventoryHub() {
	const { user } = useAuth();
    const [selectedProduct, setSelectedProduct] = useState<ProductView | null>(null);
    const [isProductImportOpen, setIsProductImportOpen] = useState(false);
    const [isWarehouseImportOpen, setIsWarehouseImportOpen] = useState(false);
    
    const [uploadProductsCsv, { isLoading: isUploadingProducts }] = useUploadProductsCsvMutation();
    const [uploadWarehousesCsv, { isLoading: isUploadingWarehouses }] = useUploadWarehousesCsvMutation();
	const {
		filteredProducts,
		searchQuery,
		setSearchQuery,
		handleExportPDF,
		warehouses,
		inventoryHealth,
		loading,
        productForm,
        setProductForm,
        isProductModalOpen,
        setIsProductModalOpen,
        openAddModal,
        openEditModal,
        openRestockModal,
        handleSaveProduct,
        isRestockModalOpen,
        setIsRestockModalOpen,
        restockTarget,
        handleRestock,
        suppliers,
	} = useInventoryPage();

	const isAdmin = user?.staff_type === "admin";
	const isInventoryManager = user?.staff_type === "inventory_manager";

    const [activeTab, setActiveTab] = useState("overview");
    const [selectedAuditLog, setSelectedAuditLog] = useState<AuditLog | null>(null);

    const { data: auditLogs, isLoading: auditLoading } = useGetAuditLogsQuery({ tableName: "products" });

    const stockSummaryData = useMemo(() => [
        { category: "In Stock Assets", count: inventoryHealth.filter(p => p.health_status === 'in_stock').length, status: "OPTIMAL" },
        { category: "Low Stock Criticality", count: inventoryHealth.filter(p => p.health_status === 'low_stock').length, status: "WARNING" },
        { category: "Stock Outage", count: inventoryHealth.filter(p => p.health_status === 'out_of_stock').length, status: "CRITICAL" },
        { category: "Total Active SKUs", count: inventoryHealth.length, status: "SYSTEM" }
    ], [inventoryHealth]);

    const tabs = [
        {
            id: "overview",
            label: "Overview",
            icon: Box,
            content: (
                <div className="p-5 overflow-auto h-full custom-scrollbar bg-slate-50/20">
                    <DataTable 
                        data={stockSummaryData}
                        columns={[
                            { header: "Resource Category", accessorKey: "category" },
                            { header: "Node Count", accessorKey: "count", cell: ({row}: any) => <span className="font-black text-slate-900">{row.count}</span> },
                            { 
                                header: "System Status", 
                                accessorKey: "status",
                                cell: ({row}: any) => (
                                    <span className={cn(
                                        "text-[10px] font-black uppercase tracking-widest",
                                        row.status === "OPTIMAL" ? "text-emerald-500" : 
                                        row.status === "WARNING" ? "text-amber-500" : 
                                        row.status === "CRITICAL" ? "text-rose-500" : "text-slate-400"
                                    )}>
                                        {row.status}
                                    </span>
                                )
                            }
                        ]}
                        className="border-none shadow-none"
                    />
                </div>
            )
        },
        {
            id: "stocks",
            label: "Master Registry",
            icon: History,
            content: (
                <div className="flex flex-col h-full">
                    <div className="px-8 py-4 border-b border-slate-50">
                        <UniversalTableHeader 
                            searchTerm={searchQuery}
                            onSearchChange={setSearchQuery}
                            onExportClick={handleExportPDF}
                            onImportClick={() => setIsProductImportOpen(true)}
                            onAddClick={openAddModal}
                            searchPlaceholder="Filter SKU or Item Name..."
                        />
                    </div>
                    <div className="flex-1 min-h-0">
                        <InventoryTable 
                            products={filteredProducts}
                            isAdmin={isAdmin}
                            isInventoryManager={isInventoryManager}
                            onOpenEditModal={(p) => { setSelectedProduct(p); openEditModal(p); }}
                            onOpenRestockModal={(p) => openRestockModal(p)}
                            onDeleteProduct={() => {}}
                            onOpenAddModal={openAddModal}
                            onSelect={(p) => setSelectedProduct(p)}
                            loading={loading}
                        />
                    </div>
                </div>
            )
        },
        {
            id: "audit",
            label: "Audit Stream",
            icon: History,
            content: (
                <div className="h-full">
                    <DataTable 
                        data={auditLogs || []}
                        isLoading={auditLoading}
                        columns={[
                            { header: "Timestamp", accessorKey: "CreatedAt", cell: ({row}: any) => <span>{new Date(row.CreatedAt).toLocaleString()}</span> },
                            { header: "Action", accessorKey: "Action", cell: ({row}: any) => <span className="font-black uppercase text-blue-600">{row.Action}</span> },
                            { header: "Operator", accessorKey: "PerformedBy" },
                            { header: "Entity ID", accessorKey: "RecordId" }
                        ]}
                        onRowClick={(row) => setSelectedAuditLog(row)}
                        className="border-none shadow-none"
                    />
                </div>
            )
        }
    ];

	return (
        <HubPageLayout
            tabs={tabs}
            activeTab={activeTab}
            onTabChange={setActiveTab}
        >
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
                        <div className="flex flex-col items-center text-center p-8 bg-slate-50 rounded-xl border border-slate-100">
                            <div className="h-24 w-24 rounded-xl bg-white border-2 border-slate-200 flex items-center justify-center text-slate-400 mb-6 shadow-sm">
                                <Box size={40} />
                            </div>
                            <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">{selectedProduct.product_name}</h3>
                            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-blue-500 mt-2">SKU: {selectedProduct.sku}</p>
                        </div>

                        <div className="grid grid-cols-1 gap-3">
                            <div className="p-5 bg-white border border-slate-100 rounded-lg flex items-center justify-between">
                                <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Available Stock</span>
                                <span className="text-sm font-black text-slate-900">{selectedProduct.stocks} (Units)</span>
                            </div>
                            <div className="p-5 bg-white border border-slate-100 rounded-lg flex items-center justify-between">
                                <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Health State</span>
                                <div className={`flex items-center gap-2 font-black uppercase text-[10px] ${
                                    selectedProduct.status === 'in_stock' ? 'text-emerald-500' : 'text-rose-500'
                                }`}>
                                    <div className={`h-1.5 w-1.5 rounded-full ${
                                        selectedProduct.status === 'in_stock' ? 'bg-emerald-500' : 'bg-rose-500'
                                    }`} />
                                    {selectedProduct.status}
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Audit Pulse</h4>
                            <div className="flex items-center gap-4 pl-2 text-slate-400 italic text-[10px] border-l-2 border-slate-100">
                                <History size={14} />
                                SKU movement cycles are being synchronized with centralized audit logs.
                            </div>
                        </div>
                    </div>
                )}
            </RightDrawer>

            <RightDrawer
                isOpen={isProductModalOpen}
                onClose={() => setIsProductModalOpen(false)}
                title={productForm.product_id ? "Edit Inventory Item" : "Add New Inventory Item"}
                description="Register or modify a SKU in the global catalog"
                footer={
                    <div className="flex gap-3">
                        <B.Button variant="secondary" onClick={() => setIsProductModalOpen(false)} className="flex-1">Cancel</B.Button>
                        <B.Button variant="primary" onClick={handleSaveProduct} className="flex-1">Confirm Details</B.Button>
                    </div>
                }
            >
                <div className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Product Name</label>
                        <B.Input 
                            placeholder="e.g. Premium Cement 40kg" 
                            value={productForm.product_name}
                            onChange={(e) => setProductForm({ ...productForm, product_name: e.target.value })}
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">SKU Code</label>
                            <B.Input 
                                placeholder="SKU-XXX-000" 
                                value={productForm.sku}
                                onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Initial Stock</label>
                            <B.Input 
                                type="number" 
                                placeholder="0" 
                                value={productForm.stocks}
                                onChange={(e) => setProductForm({ ...productForm, stocks: e.target.value })}
                            />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 mt-4">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Target Warehouse</label>
                            <select className="w-full p-4 border border-slate-100 rounded-2xl bg-slate-50 text-xs font-bold uppercase" defaultValue="">
                                <option value="" disabled>Select Warehouse</option>
                                {warehouses.map(w => (
                                    <option key={w.warehouse_id} value={w.warehouse_id}>{w.warehouse_name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Price</label>
                            <B.Input 
                                type="number" 
                                placeholder="0.00" 
                                value={productForm.price}
                                onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                            />
                        </div>
                    </div>
                </div>
            </RightDrawer>

            <CSVImporter 
                isOpen={isProductImportOpen}
                onClose={() => setIsProductImportOpen(false)}
                title="Import Products"
                templateUrl="/templates/products_template.csv"
                isUploading={isUploadingProducts}
                onUpload={async (file) => {
                    await uploadProductsCsv(file).unwrap();
                }}
            />

            <CSVImporter 
                isOpen={isWarehouseImportOpen}
                onClose={() => setIsWarehouseImportOpen(false)}
                title="Import Warehouses"
                templateUrl="/templates/warehouses_template.csv"
                isUploading={isUploadingWarehouses}
                onUpload={async (file) => {
                    await uploadWarehousesCsv(file).unwrap();
                }}
            />

            {isRestockModalOpen && restockTarget && (
                <RestockModal
                    product={restockTarget}
                    suppliers={suppliers}
                    onClose={() => setIsRestockModalOpen(false)}
                    onSubmit={handleRestock}
                />
            )}
            
            <AuditLogDrawer 
                log={selectedAuditLog}
                onClose={() => setSelectedAuditLog(null)}
            />
        </HubPageLayout>
	);
}
