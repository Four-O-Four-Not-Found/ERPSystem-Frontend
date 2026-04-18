import { useState, useMemo } from "react";
import * as Tabs from "@radix-ui/react-tabs";
import { 
  Plus, 
  Search, 
  Users, 
  ClipboardList, 
  Truck,
  ArrowRight
} from "lucide-react";

import SupplierSidebar from "../components/SupplierSidebar";
import SupplierDetails from "../components/SupplierDetails";
import SupplierPurchaseOrders from "../components/SupplierPurchaseOrders";
import POKanbanBoard from "../components/POKanbanBoard";
import PODetailDrawer from "../components/PODetailDrawer";

import { useSuppliersPage } from "../hooks/useSuppliersPage";
import * as S from "./SupplierPage.styles";
import * as B from "../../../core/styles/BaseComponents.styles";

export default function ProcurementPage() {
  const [activeTab, setActiveTab] = useState("directory");
  const [selectedPOId, setSelectedPOId] = useState<string | null>(null);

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
    getLeadTime,
  } = useSuppliersPage();

  const mockAllPOsForKanban = useMemo(() => {
    // If no POs are loaded yet, we'll provide a few mocks to show the UI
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

  return (
    <S.SupplierContainer>
      <S.SupplyHeader>
        <S.HeaderContent>
          <S.TitleSection>
            <h1>Supply Chain Index</h1>
          </S.TitleSection>
          <button 
            onClick={() => console.log("Add Supplier Modal")}
            className="flex items-center gap-2 px-6 py-2 rounded-xl bg-slate-900 text-white text-[11px] font-black uppercase tracking-widest shadow-lg shadow-slate-100 active:scale-95 transition-all h-9"
          >
            <Plus size={14} />
            Onboard Vendor
          </button>
        </S.HeaderContent>
      </S.SupplyHeader>

      <S.MainGrid>
        <S.SidebarArea>
          <SupplierSidebar 
            suppliers={suppliers}
            selectedSupplierId={selectedSupplierId}
            onSelectSupplier={setSelectedSupplierId}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            getLeadTime={getLeadTime}
            onAddSupplier={() => console.log("Add Supplier Modal")}
          />
        </S.SidebarArea>

        <S.ContentArea>
          {selectedSupplier ? (
            <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
              <SupplierDetails 
                supplier={selectedSupplier}
                performance={selectedPerformance}
                linkedProductsCount={linkedProductsCount}
              />
               <SupplierPurchaseOrders 
                orders={purchaseOrders}
                onCreateVoucher={() => console.log("Create Voucher for", selectedSupplierId)}
              />
            </div>
          ) : (
            <S.EmptyState>
               <div className="icon-wrapper">
                 <div className="pulse-bg" />
                 <div className="icon-box">
                   <Users size={48} />
                 </div>
               </div>
               <h3>No Selection</h3>
               <p>Select a partner from the index to view strategic context and active vouchers.</p>
            </S.EmptyState>
          )}
        </S.ContentArea>
      </S.MainGrid>

      <PODetailDrawer 
        isOpen={!!selectedPOId}
        onClose={() => setSelectedPOId(null)}
        order={selectedPO}
        onStatusChange={(id, status) => console.log("Status update:", id, status)}
      />
    </S.SupplierContainer>
  );
}

const instructors_mock_pos = [
    { id: 'VCH-1002', supplier_name: 'Industrial Hardware Inc.', total_amount: 45000, item_count: 12, date: '2026-10-24' },
    { id: 'VCH-1005', supplier_name: 'Global Electronics', total_amount: 82100, item_count: 5, date: '2026-10-25' },
    { id: 'VCH-1008', supplier_name: 'Metro Steel Co.', total_amount: 12400, item_count: 24, date: '2026-10-26' },
    { id: 'VCH-1012', supplier_name: 'Advance Paints', total_amount: 33200, item_count: 8, date: '2026-10-27' },
];
