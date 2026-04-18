import { useState, useMemo } from "react";
import * as Tabs from "@radix-ui/react-tabs";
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
    (mockAllPOsForKanban as any[]).find(po => po.po_id === selectedPOId || po.id === selectedPOId) || null
  , [mockAllPOsForKanban, selectedPOId]);

  const supplierStats = [
      { label: "Active Vendors", value: suppliers.length.toString(), icon: Users, color: "text-blue-500", bg: "bg-blue-50" },
      { label: "Reliability Index", value: "94.2%", icon: ShieldCheck, color: "text-emerald-500", bg: "bg-emerald-50" },
      { label: "Pending Vouchers", value: purchaseOrders.length.toString(), icon: ClipboardList, color: "text-amber-500", bg: "bg-amber-50" },
  ];

  const tableSlot = (
    <div className="flex-1 flex flex-col min-h-0 bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-sm">
        <div className="p-8 border-b border-slate-50 flex items-center justify-between">
            <div>
                <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">Vendor Registry</h2>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1">Cross-Reference Supplier Metadata</p>
            </div>
        </div>
        <div className="flex-1 min-h-0">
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
        </div>
    </div>
  );

  const cardsSlot = (
    <div className="space-y-6">
        <div className="p-8 bg-slate-900 rounded-[2.5rem] text-white shadow-xl shadow-slate-200">
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Supply Chain Pulse</span>
          <h3 className="text-4xl font-black mt-2">OPTIMAL</h3>
          <p className="text-[10px] font-medium text-slate-400 mt-1 uppercase tracking-widest">Network Stability Score</p>
          <div className="mt-8 h-1 w-full bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 w-[94%]" />
          </div>
      </div>

      <div className="grid gap-4">
        {supplierStats.map((stat, i) => (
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

      <div className="p-8 bg-white border border-slate-100 rounded-[2.5rem] space-y-4">
          <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Node Insights</h4>
          <div className="p-4 bg-slate-50 rounded-2xl flex items-center gap-3">
              <TrendingUp size={16} className="text-blue-500" />
              <span className="text-[10px] font-bold text-slate-700">Predictive Lead Time: 2.4 Days</span>
          </div>
          <div className="p-4 bg-slate-50 rounded-2xl flex items-center gap-3">
              <Building size={16} className="text-slate-400" />
              <span className="text-[10px] font-bold text-slate-700">Primary Node: North Sector</span>
          </div>
      </div>
    </div>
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

      <PageLayout7030 
        tableContent={tableSlot}
        cardContent={cardsSlot}
      />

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
