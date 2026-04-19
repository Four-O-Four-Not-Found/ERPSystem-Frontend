import { useState, useMemo } from "react";
import { 
    LayoutGrid,
    History,
    Users,
    ClipboardList,
    ShieldCheck,
    MessageSquare,
    Reply,
    CheckCircle2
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
import { formatPhoneNumber } from "../../../app/components/ui/utils";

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
    performanceList,
    isSupplierModalOpen,
    setIsSupplierModalOpen,
    supplierForm,
    setSupplierForm,
    handleSaveSupplier,
    openAddModal
  } = useSuppliersPage();

  const [activeTab, setActiveTab] = useState("overview");
  const [selectedAuditLog, setSelectedAuditLog] = useState<AuditLog | null>(null);

  // Mock Supplier Messages
  const [messages, setMessages] = useState([
    { message_id: "MSG-101", supplier_id: 1, message_body: "Delay in shipping batch #4 due to port congestion.", status: "pending", sent_at: "2026-04-18T10:00:00Z" },
    { message_id: "MSG-102", supplier_id: 2, message_body: "Requesting updated catalog specs for 2026 Q3.", status: "sent", sent_at: "2026-04-19T08:30:00Z" }
  ]);

  const handleMarkAsRead = (id: string) => {
    setMessages(msgs => msgs.map(m => m.message_id === id ? { ...m, status: 'sent' } : m));
  };

  // Mock PO Items
  const mockPoItems = [
    { po_item_id: 1, po_id: selectedPOId, product_id: 104, product_name: "Raw Steel Beams", quantity_ordered: 50, unit_cost: 1200, line_cost: 60000 },
    { po_item_id: 2, po_id: selectedPOId, product_id: 105, product_name: "Industrial Screws (Box)", quantity_ordered: 200, unit_cost: 45, line_cost: 9000 }
  ];

  const { data: auditLogs, isLoading: auditLoading } = useGetAuditLogsQuery({ tableName: "suppliers" });

  const vendorSummary = useMemo(() => {
     const totalSpend = performanceList.reduce((acc: any, p: any) => acc + (p.total_spend || 0), 0);
     const avgDelivery = performanceList.length > 0 ? performanceList.reduce((acc: any, p: any) => acc + (p.avg_delivery_days || 0), 0) / performanceList.length : 0;
     const activePOs = allPurchaseOrders.filter((po: any) => po.status !== "received" && po.status !== "cancelled").length;

     return [
        { metric: "Strategic Vendor Depth", value: suppliers.length.toString(), status: "OPTIMAL" },
        { metric: "Network Reliability Index (Spend)", value: `₱${totalSpend.toLocaleString()}`, status: "SYSTEM" },
        { metric: "Pending Vouchers (Active)", value: activePOs.toString(), status: "PENDING" },
        { metric: "Supply Chain Latency (Avg Days)", value: `${avgDelivery.toFixed(1)}d`, status: "SYSTEM" }
     ];
  }, [suppliers, allPurchaseOrders, performanceList]);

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
                onOrderClick={(id) => setSelectedPOId(id)} 
            />
        </div>
      )
    },
    {
      id: "communications",
      label: "Supplier Comms",
      icon: MessageSquare,
      content: (
        <div className="h-full p-8 bg-slate-50/20">
          <DataTable 
             data={messages}
             columns={[
               { header: "Message ID", accessorKey: "message_id", cell: ({row}: any) => <span className="font-mono text-xs font-black text-slate-900">{row.message_id}</span> },
               { header: "Supplier ID", accessorKey: "supplier_id", cell: ({row}: any) => <span className="font-bold text-slate-500">#{row.supplier_id}</span> },
               { header: "Content", accessorKey: "message_body" },
               { header: "Timestamp", accessorKey: "sent_at", cell: ({row}: any) => <span className="text-xs text-slate-500">{new Date(row.sent_at).toLocaleString()}</span> },
               { header: "Status", accessorKey: "status", cell: ({row}: any) => (
                   <span className={`px-2 py-1 text-[10px] uppercase font-black tracking-widest rounded-full border ${row.status === 'sent' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100'}`}>
                     {row.status}
                   </span>
               )},
               {
                 header: "Actions",
                 accessorKey: "actions",
                 cell: ({row}: any) => (
                   <div className="flex items-center gap-2">
                     <button onClick={() => handleMarkAsRead(row.message_id)} className="h-8 w-8 rounded-lg border border-slate-200 text-slate-400 hover:text-emerald-500 hover:border-emerald-200 flex items-center justify-center transition-colors" title="Mark as Read">
                       <CheckCircle2 size={16} />
                     </button>
                     <button className="h-8 w-8 rounded-lg border border-slate-200 text-slate-400 hover:text-blue-500 hover:border-blue-200 flex items-center justify-center transition-colors" title="Reply">
                       <Reply size={16} />
                     </button>
                   </div>
                 )
               }
             ]}
             className="bg-white rounded-xl shadow-sm border border-slate-100"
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
                        onChange={(e) => setSupplierForm({ ...supplierForm, phone_number: formatPhoneNumber(e.target.value) })}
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

      <RightDrawer
        isOpen={!!selectedPOId}
        onClose={() => setSelectedPOId(null)}
        title={`Voucher Manifest: ${selectedPOId}`}
        description="Detailed itemization of the procurement order."
        footer={
           <div className="flex gap-3">
               <B.Button variant="outline" onClick={() => setSelectedPOId(null)} className="flex-1">Close Manifest</B.Button>
               <B.Button variant="primary" className="flex-1">Print PO</B.Button>
           </div>
        }
      >
        <div className="space-y-6">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Order Items</h3>
            <div className="overflow-hidden rounded-xl border border-slate-100 bg-white">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 border-b border-slate-100">
                        <tr>
                            <th className="px-4 py-3 text-[10px] font-black uppercase tracking-widest text-slate-400">Product</th>
                            <th className="px-4 py-3 text-[10px] font-black uppercase tracking-widest text-slate-400">Qty</th>
                            <th className="px-4 py-3 text-[10px] font-black uppercase tracking-widest text-slate-400">Unit Cost</th>
                            <th className="px-4 py-3 text-[10px] font-black uppercase tracking-widest text-slate-400">Total</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {mockPoItems.map((item) => (
                            <tr key={item.po_item_id} className="hover:bg-slate-50/50 transition-colors">
                                <td className="px-4 py-3">
                                    <div className="font-bold text-slate-900">{item.product_name}</div>
                                    <div className="text-[9px] font-bold text-slate-400">ID: {item.product_id}</div>
                                </td>
                                <td className="px-4 py-3 font-mono font-bold">{item.quantity_ordered}</td>
                                <td className="px-4 py-3 font-medium">₱{item.unit_cost.toLocaleString()}</td>
                                <td className="px-4 py-3 font-black text-slate-900">₱{item.line_cost.toLocaleString()}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div className="p-4 bg-blue-50 rounded-xl border border-blue-100 flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-widest text-blue-600">Total Pipeline Cost</span>
                <span className="text-lg font-black text-blue-700">
                    ₱{mockPoItems.reduce((acc, i) => acc + i.line_cost, 0).toLocaleString()}
                </span>
            </div>
        </div>
      </RightDrawer>
    </HubPageLayout>
  );
}
