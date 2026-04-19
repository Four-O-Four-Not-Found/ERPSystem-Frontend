import { useState, useMemo } from "react";
import { 
    Tabs,
    TabsList,
    TabsTrigger,
    TabsContent
} from "../../../app/components/ui/tabs";
import { DataTable } from "../../../app/components/ui/DataTable";
import { cn } from "../../../app/components/ui/utils";
import { 
  Building,
  ClipboardList,
  History,
  LayoutGrid,
  ShieldCheck,
  Truck,
  Users
} from "lucide-react";
import HubPageLayout from "../../../app/components/layout/HubPageLayout";
import AuditLogDrawer from "../../audit/components/AuditLogDrawer";
import { useGetAuditLogsQuery, AuditLog } from "../../audit/api/auditApi";
import { Supplier } from "../api/supplierApi";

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

  const [activeTab, setActiveTab] = useState("overview");
  const [selectedAuditLog, setSelectedAuditLog] = useState<AuditLog | null>(null);

  const { data: auditLogs, isLoading: auditLoading } = useGetAuditLogsQuery({ tableName: "suppliers" });

  const vendorSummary = useMemo(() => [
    { metric: "Strategic Vendor Depth", value: suppliers.length.toString(), status: "OPTIMAL" },
    { metric: "Network Reliability Index", value: "94.2%", status: "STABLE" },
    { metric: "Pending Vouchers (Active)", value: purchaseOrders.length.toString(), status: "PENDING" },
    { metric: "Supply Chain Latency", value: "2.4 Days", status: "NORMAL" }
  ], [suppliers, purchaseOrders]);

  const handleViewDetails = (supplier: Supplier) => {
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

  const tabs = [
    {
      id: "overview",
      label: "Overview",
      icon: LayoutGrid,
      content: (
        <div className="p-8 space-y-12 overflow-auto h-full custom-scrollbar">
          <div className="space-y-6">
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">Hub Strategic Summary</h3>
            <DataTable 
               data={vendorSummary}
               columns={[
                   { header: "Governance Metric", accessorKey: "metric" },
                   { header: "Operational Value", accessorKey: "value", cell: ({row}: any) => <span className="font-black text-slate-900 uppercase tracking-widest">{row.value}</span> },
                   { 
                       header: "Status", 
                       accessorKey: "status",
                       cell: ({row}: any) => (
                           <span className={cn(
                               "text-[10px] font-black uppercase tracking-widest",
                               row.status === "OPTIMAL" ? "text-emerald-500" : 
                               row.status === "STABLE" ? "text-blue-500" : 
                               row.status === "PENDING" ? "text-amber-500" : "text-slate-400"
                           )}>
                               {row.status}
                           </span>
                       )
                   }
               ]}
               className="border-none shadow-none"
            />
          </div>
        </div>
      )
    },
    {
      id: "registry",
      label: "Vendor Registry",
      icon: Users,
      content: (
        <div className="h-full">
            <SupplierTable 
                suppliers={suppliers}
                selectedId={selectedSupplierId}
                onSelect={(id: number) => {
                    setSelectedSupplierId(id);
                    setIsDetailDrawerOpen(true);
                }}
                onViewDetails={handleViewDetails}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onOnboardClick={() => console.log("Add Supplier Modal")}
                isLoading={false}
            />
        </div>
      )
    },
    {
      id: "kanban",
      label: "PO Kanban Board",
      icon: ClipboardList,
      content: (
        <div className="h-full p-8 overflow-auto custom-scrollbar">
            <POKanbanBoard 
                orders={allPurchaseOrders.map((o: any) => ({ ...o, id: o.po_id || o.id, date: o.date_time }))} 
                onOrderClick={setSelectedPOId} 
            />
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
                    { header: "Action", accessorKey: "Action", cell: ({row}: any) => <span className="font-black uppercase text-slate-900">{row.Action}</span> },
                    { header: "Operator", accessorKey: "PerformedBy" },
                    { header: "Record Type", accessorKey: "TableName" }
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
        title="Supply Chain Hub"
        subtitle="Cross-Reference Supplier Metadata & Logistics"
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={setActiveTab}
    >
      <AuditLogDrawer 
        log={selectedAuditLog}
        onClose={() => setSelectedAuditLog(null)}
      />
    </HubPageLayout>
  );
}

const instructors_mock_pos = [
    { id: 'VCH-1002', supplier_name: 'Industrial Hardware Inc.', total_amount: 45000, item_count: 12, date: '2026-10-24' },
    { id: 'VCH-1005', supplier_name: 'Global Electronics', total_amount: 82100, item_count: 5, date: '2026-10-25' },
    { id: 'VCH-1008', supplier_name: 'Metro Steel Co.', total_amount: 12400, item_count: 24, date: '2026-10-26' },
    { id: 'VCH-1012', supplier_name: 'Advance Paints', total_amount: 33200, item_count: 8, date: '2026-10-27' },
];
