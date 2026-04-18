import { useState, useMemo } from "react";
import { 
    Tabs,
    TabsList,
    TabsTrigger,
    TabsContent
} from "../../../app/components/ui/tabs";
import { DataTable } from "../../../app/components/ui/DataTable";
import { 
  Plus, 
  Search, 
  Users, 
  ClipboardList, 
  Truck,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  Building
} from "lucide-react";

import SupplierTable from "../components/SupplierTable";
import SupplierDetails from "../components/SupplierDetails";
import SupplierPurchaseOrders from "../components/SupplierPurchaseOrders";
import POKanbanBoard from "../components/POKanbanBoard";
import PODetailDrawer from "../components/PODetailDrawer";
import RightDrawer from "../../../app/components/ui/RightDrawer";
import PageLayout7030 from "../../../app/components/layout/PageLayout7030";
import * as B from "../../../core/styles/BaseComponents.styles";

import { useSuppliersPage } from "../hooks/useSuppliersPage";

export default function ProcurementPage() {
  const [activeView, setActiveView] = useState("registry");
  const [selectedPOId, setSelectedPOId] = useState<string | null>(null);
  const [isDetailDrawerOpen, setIsDetailDrawerOpen] = useState(false);

  const {
    suppliers,
    selectedSupplier,
    selectedPerformance,
    linkedProductsCount,
    purchaseOrders,
    selectedSupplierId,
    setSelectedSupplierId,
    searchQuery,
    setSearchQuery,
    allPurchaseOrders,
  } = useSuppliersPage();

  const handleViewDetails = (supplier: any) => {
    setSelectedSupplierId(supplier.supplier_id);
    setIsDetailDrawerOpen(true);
  };

  const mockAllPOsForKanban = useMemo(() => {
    const statuses: ('draft' | 'ordered' | 'received')[] = ['draft', 'ordered', 'received'];
    const mockPOs = instructors_mock_pos.map((m, i) => ({
        ...m,
        po_id: m.id,
        status: statuses[i % 3]
    }));
    return purchaseOrders.length > 0 ? purchaseOrders : mockPOs;
  }, [purchaseOrders]);

  const selectedPO = useMemo(() => 
    (allPurchaseOrders as any[]).find(po => po.po_id === selectedPOId || po.id === selectedPOId) || null
  , [allPurchaseOrders, selectedPOId]);

  const supplierStats = [
      { label: "Active Vendors", value: suppliers.length.toString(), icon: Users, color: "text-blue-500", bg: "bg-blue-50" },
      { label: "Reliability Index", value: "94.2%", icon: ShieldCheck, color: "text-emerald-500", bg: "bg-emerald-50" },
      { label: "Pending Vouchers", value: purchaseOrders.length.toString(), icon: ClipboardList, color: "text-amber-500", bg: "bg-amber-50" },
  ];

  const tableSlot = (
    <Tabs value={activeView} onValueChange={setActiveView} className="flex-1 flex flex-col min-h-0 bg-white rounded-xl border border-slate-100 overflow-hidden shadow-sm">
        <div className="p-8 border-b border-slate-50 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-12">
                <div>
                    <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">Supply Chain Governance</h2>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1">Cross-Reference Supplier Metadata</p>
                </div>
                <TabsList className="bg-slate-50 p-1 rounded-lg">
                    <TabsTrigger value="registry" className="px-6 py-2 text-[10px] font-black uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-sm">Vendor Registry</TabsTrigger>
                    <TabsTrigger value="performance" className="px-6 py-2 text-[10px] font-black uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-sm">Performance Analysis</TabsTrigger>
                    <TabsTrigger value="kanban" className="px-6 py-2 text-[10px] font-black uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-sm">PO Kanban Board</TabsTrigger>
                </TabsList>
            </div>
        </div>

        <div className="flex-1 min-h-0">
            <TabsContent value="registry" className="h-full m-0">
                <SupplierTable 
                    suppliers={suppliers}
                    selectedId={selectedSupplierId}
                    onSelect={(id) => {
                        setSelectedSupplierId(id);
                        setIsDetailDrawerOpen(true);
                    }}
                    onViewDetails={handleViewDetails}
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    isLoading={false}
                />
            </TabsContent>
            <TabsContent value="performance" className="h-full m-0 p-8 overflow-auto custom-scrollbar">
                <div className="max-w-4xl mx-auto space-y-12">
                    <div className="space-y-6">
                        <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">Strategic Performance Pulse</h3>
                        <div className="p-8 bg-slate-900 rounded-xl text-white shadow-xl shadow-slate-200">
                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Global Supply Pulse</span>
                            <h3 className="text-4xl font-black mt-2">OPTIMAL</h3>
                            <p className="text-[10px] font-medium text-slate-400 mt-1 uppercase tracking-widest">Network Stability Score</p>
                            <div className="mt-8 h-1 w-full bg-slate-800 rounded-full overflow-hidden">
                                <div className="h-full bg-emerald-500 w-[94%]" />
                            </div>
                        </div>
                        <DataTable 
                           data={supplierStats}
                           columns={[
                               { header: "Metric Component", accessorKey: "label" },
                               { header: "Performance Value", accessorKey: "value", cell: ({row}: any) => <span className="font-black text-slate-900 tracking-widest">{row.value}</span> }
                           ]}
                           className="border-none shadow-none"
                        />
                    </div>
                    <div className="space-y-6">
                        <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">Operational Node Insights</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="p-6 bg-white border border-slate-100 rounded-xl flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <TrendingUp size={16} className="text-blue-500" />
                                    <span className="text-[10px] font-bold text-slate-700 uppercase tracking-widest">Predictive Lead Time</span>
                                </div>
                                <span className="text-sm font-black text-slate-900">2.4 Days</span>
                            </div>
                            <div className="p-6 bg-white border border-slate-100 rounded-xl flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <Building size={16} className="text-slate-400" />
                                    <span className="text-[10px] font-bold text-slate-700 uppercase tracking-widest">Primary Node</span>
                                </div>
                                <span className="text-sm font-black text-slate-900 uppercase">North Sector</span>
                            </div>
                        </div>
                    </div>
                </div>
            </TabsContent>
            <TabsContent value="kanban" className="h-full m-0 p-8 overflow-auto custom-scrollbar">
                <POKanbanBoard 
                    orders={allPurchaseOrders.map((o: any) => ({ ...o, id: o.po_id || o.id, date: o.date_time }))} 
                    onOrderClick={setSelectedPOId} 
                />
            </TabsContent>
        </div>
    </Tabs>
  );

  return (
    <B.PageContainer className="overflow-hidden">
      <div className="flex items-center justify-end mb-6 shrink-0">
        <B.Button 
            variant="primary"
            size="sm"
            onClick={() => console.log("Add Supplier Modal")}
            className="h-10"
          >
            <Plus size={14} />
            Onboard Vendor
        </B.Button>
      </div>

      <div className="flex-1 min-h-0 overflow-hidden">
        {tableSlot}
      </div>

      <RightDrawer
        isOpen={isDetailDrawerOpen}
        onClose={setIsDetailDrawerOpen}
        title="Supplier Strategic Profile"
        description={`${selectedSupplier?.supplier_name || 'Vendor'} Indexing & Performance Analysis`}
      >
        <SupplierDetails 
          supplier={selectedSupplier}
          performance={selectedPerformance}
          linkedProductsCount={linkedProductsCount}
        />
      </RightDrawer>

      <PODetailDrawer 
        isOpen={!!selectedPOId}
        onClose={() => setSelectedPOId(null)}
        order={selectedPO}
        onStatusChange={(id, status) => console.log("Status update:", id, status)}
      />
    </B.PageContainer>
  );
}

const instructors_mock_pos = [
    { id: 'VCH-1002', supplier_name: 'Industrial Hardware Inc.', total_amount: 45000, item_count: 12, date: '2026-10-24' },
    { id: 'VCH-1005', supplier_name: 'Global Electronics', total_amount: 82100, item_count: 5, date: '2026-10-25' },
    { id: 'VCH-1008', supplier_name: 'Metro Steel Co.', total_amount: 12400, item_count: 24, date: '2026-10-26' },
    { id: 'VCH-1012', supplier_name: 'Advance Paints', total_amount: 33200, item_count: 8, date: '2026-10-27' },
];
