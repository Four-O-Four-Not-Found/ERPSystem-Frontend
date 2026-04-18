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
    <B.PageContainer>
      <div className="flex items-center justify-between mb-8">
        <B.PageHeader>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3 uppercase">
            <Truck className="text-blue-600" size={32} />
            Supply Chain & Procurement
          </h1>
          <p className="text-slate-500 font-medium mt-1">Coordinate with global vendors and manage asset lifecycles.</p>
        </B.PageHeader>
      </div>

      <Tabs.Root value={activeTab} onValueChange={setActiveTab} className="flex flex-col h-[750px]">
        <Tabs.List className="flex border-b border-slate-200 gap-8 mb-8">
          <Tabs.Trigger 
            value="directory" 
            className={`pb-4 text-xs font-black uppercase tracking-widest transition-all ${
              activeTab === 'directory' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            Strategic Directory
          </Tabs.Trigger>
          <Tabs.Trigger 
            value="kanban" 
            className={`pb-4 text-xs font-black uppercase tracking-widest transition-all ${
              activeTab === 'kanban' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            Voucher Kanban
          </Tabs.Trigger>
        </Tabs.List>

        <Tabs.Content value="directory" className="flex-1 min-h-0">
          <S.MainGrid>
            <S.ContentArea>
              {selectedSupplier ? (
                <>
                  <SupplierDetails 
                    supplier={selectedSupplier}
                    performance={selectedPerformance}
                    linkedProductsCount={linkedProductsCount}
                  />
                   <SupplierPurchaseOrders 
                    orders={purchaseOrders}
                    onCreateVoucher={() => console.log("Create Voucher for", selectedSupplierId)}
                  />
                </>
              ) : (
                <S.EmptyState>
                   {/* ... empty state */}
                </S.EmptyState>
              )}
            </S.ContentArea>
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
          </S.MainGrid>
        </Tabs.Content>

        <Tabs.Content value="kanban" className="flex-1 min-h-0">
          <POKanbanBoard 
            orders={mockAllPOsForKanban as any} 
            onOrderClick={setSelectedPOId} 
          />
        </Tabs.Content>
      </Tabs.Root>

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
