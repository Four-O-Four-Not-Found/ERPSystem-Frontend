import { useState, useMemo } from "react";
import { 
    LayoutGrid,
    History,
    Users,
    ClipboardList,
    ShieldCheck
} from "lucide-react";
import { DataTable } from "../../../app/components/ui/DataTable";
import { cn } from "../../../app/components/ui/utils";
import HubPageLayout from "../../../app/components/layout/HubPageLayout";
import AuditLogDrawer from "../../audit/components/AuditLogDrawer";
import { useGetAuditLogsQuery, AuditLog } from "../../audit/api/auditApi";
import { Supplier } from "../api/supplierApi";
import SupplierTable from "../components/SupplierTable";
import POKanbanBoard from "../components/POKanbanBoard";
import { useSuppliersPage } from "../hooks/useSuppliersPage";
import RightDrawer from "../../../app/components/ui/RightDrawer";
import * as B from "../../../core/styles/BaseComponents.styles";

export default function ProcurementPage() {
  const [selectedPOId, setSelectedPOId] = useState<string | null>(null);
  const [isDetailDrawerOpen, setIsDetailDrawerOpen] = useState(false);

  const {
    suppliers,
    purchaseOrders,
    selectedSupplierId,
    setSelectedSupplierId,
    searchQuery,
    setSearchQuery,
    allPurchaseOrders,
    selectedPerformance,
    isSupplierModalOpen,
    setIsSupplierModalOpen,
    supplierForm,
    setSupplierForm,
    handleSaveSupplier,
    openAddModal
  } = useSuppliersPage();

  const [activeTab, setActiveTab] = useState("overview");
  const [selectedAuditLog, setSelectedAuditLog] = useState<AuditLog | null>(null);

  const { data: auditLogs, isLoading: auditLoading } = useGetAuditLogsQuery({ tableName: "suppliers" });

  const vendorSummary = useMemo(() => [
    { metric: "Strategic Vendor Depth", value: suppliers.length.toString(), status: "OPTIMAL" },
    { metric: "Network Reliability Index (Spend)", value: selectedPerformance ? `₱${(selectedPerformance.total_spend || 0).toLocaleString()}` : "N/A", status: "SYSTEM" },
    { metric: "Pending Vouchers (Active)", value: purchaseOrders.length.toString(), status: "PENDING" },
    { metric: "Supply Chain Latency (Avg Days)", value: selectedPerformance ? `${(selectedPerformance.avg_delivery_days || 0).toFixed(1)}d` : "N/A", status: "SYSTEM" }
  ], [suppliers, purchaseOrders, selectedPerformance]);

  const handleViewDetails = (supplier: Supplier) => {
    setSelectedSupplierId(supplier.supplier_id);
    setIsDetailDrawerOpen(true);
  };

  const tabs = [
    {
      id: "overview",
      label: "Overview",
      icon: LayoutGrid,
      content: (
        <div className="p-5 overflow-auto h-full custom-scrollbar bg-slate-50/20">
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
                               ({row.status})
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
                onOnboardClick={openAddModal}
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
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={setActiveTab}
    >
      <AuditLogDrawer 
        log={selectedAuditLog}
        onClose={() => setSelectedAuditLog(null)}
      />

      <RightDrawer
        isOpen={isSupplierModalOpen}
        onClose={() => setIsSupplierModalOpen(false)}
        title={supplierForm.supplier_id ? "Edit Vendor Profile" : "Register Vendor"}
        description="Configure strategic vendor operational details."
        footer={
           <div className="flex gap-3">
               <B.Button variant="secondary" onClick={() => setIsSupplierModalOpen(false)} className="flex-1">Cancel</B.Button>
               <B.Button variant="primary" onClick={handleSaveSupplier} className="flex-1">Confirm Configuration</B.Button>
           </div>
        }
      >
        <div className="space-y-6">
            <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Vendor Entity Name</label>
                <B.Input 
                    placeholder="e.g. Apex Industrial Supplies" 
                    value={supplierForm.supplier_name || ""}
                    onChange={(e) => setSupplierForm({ ...supplierForm, supplier_name: e.target.value })}
                />
            </div>
            <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Contact Focal Point</label>
                <B.Input 
                    placeholder="e.g. Jane Doe" 
                    value={supplierForm.contact_person || ""}
                    onChange={(e) => setSupplierForm({ ...supplierForm, contact_person: e.target.value })}
                />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Comms Line (Phone)</label>
                    <B.Input 
                        placeholder="+63 912 345 6789" 
                        value={supplierForm.phone_number || ""}
                        onChange={(e) => setSupplierForm({ ...supplierForm, phone_number: e.target.value })}
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Digital Comms (Email)</label>
                    <B.Input 
                        placeholder="contact@apex.com" 
                        value={supplierForm.email || ""}
                        onChange={(e) => setSupplierForm({ ...supplierForm, email: e.target.value })}
                    />
                </div>
            </div>
        </div>
      </RightDrawer>
    </HubPageLayout>
  );
}
