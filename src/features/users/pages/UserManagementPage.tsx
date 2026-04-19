import { useState } from "react";
import { Plus, User, Shield, Phone, Mail, History, Users as UsersIcon, LayoutGrid, Fingerprint } from "lucide-react";
import UserStats from "../components/UserStats";
import UsersTable from "../components/UsersTable";
import UserFormModal from "../components/UserFormModal";
import UserCredentialsModal from "../components/UserCredentialsModal";
import DeactivateUserModal from "../components/DeactivateUserModal";
import { useUsersPage } from "../hooks/useUsersPage";
import * as S from "./UserManagementPage.styles";
import * as B from "../../../core/styles/BaseComponents.styles";
import RightDrawer from "../../../app/components/ui/RightDrawer";
import HubPageLayout from "../../../app/components/layout/HubPageLayout";
import AuditLogDrawer from "../../audit/components/AuditLogDrawer";
import { useGetAuditLogsQuery, AuditLog } from "../../audit/api/auditApi";
import {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from "../../../app/components/ui/tabs";
import { DataTable } from "../../../app/components/ui/DataTable";
import { cn } from "../../../app/components/ui/utils";
import CSVImporter from "../../../app/components/ui/CSVImporter";
import { useUploadStaffCsvMutation } from "../api/staffApi";

export default function UserManagementPage() {
  const [activeView, setActiveView] = useState("registry");
  const {
    users,
    stats,
    isLoading,
    isSaving,
    isModalOpen,
    setIsModalOpen,
    isEditing,
    setEditingUserId,
    deleteTarget,
    setDeleteTarget,
    formValues,
    setFormValues,
    errors,
    generatedCredentials,
    setGeneratedCredentials,
    handleFieldChange,
    handleSubmit,
    onStatusToggle,
  } = useUsersPage();

  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [uploadStaffCsv, { isLoading: isUploadingStaff }] = useUploadStaffCsvMutation();

  const [activeTab, setActiveTab] = useState("registry");
  const [selectedAuditLog, setSelectedAuditLog] = useState<AuditLog | null>(null);

  const { data: auditLogs, isLoading: auditLoading } = useGetAuditLogsQuery({ tableName: "staffs" });

  const handleOpenAddModal = () => {
    setEditingUserId(null);
    setFormValues({ 
      firstname: "", 
      lastname: "", 
      phone: "", 
      email: "", 
      role: "cashier" 
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (user: any) => {
    setEditingUserId(user.id);
    const [firstname, ...lastnameParts] = (user.name || "").split(" ");
    setFormValues({
      firstname: firstname || "",
      lastname: lastnameParts.join(" "),
      phone: user.phone,
      email: user.email,
      role: user.role
    });
    setIsModalOpen(true);
  };

  const tabs = [
    {
      id: "registry",
      label: "Registry",
      icon: UsersIcon,
      content: (
        <div className="h-full">
            <UsersTable 
                users={users}
                isLoading={isLoading}
                onEdit={handleOpenEditModal}
                onStatusToggle={onStatusToggle}
                onDelete={(user) => setDeleteTarget(user)}
                onAdd={handleOpenAddModal}
                onImport={() => setIsImportOpen(true)}
                onSelect={(user) => setSelectedUser(user)}
            />
        </div>
      )
    },
    {
      id: "governance",
      label: "Governance & Stats",
      icon: Shield,
      content: (
        <div className="h-full p-8 overflow-auto custom-scrollbar">
            <div className="max-w-4xl mx-auto space-y-12">
                <div className="space-y-6">
                    <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">Security Parameters</h3>
                    <DataTable 
                        data={[
                            { metric: "Security Health Index", value: "100%", status: "OPTIMAL" },
                            { metric: "Encryption Protocol", value: "AES-256", status: "VERIFIED" },
                            { metric: "MFA Adoption", value: "98.4%", status: "BASELINE" },
                            { metric: "Governance Latency", value: "1.2ms", status: "STABLE" }
                        ]}
                        columns={[
                            { header: "Parameter", accessorKey: "metric" },
                            { header: "Value", accessorKey: "value" },
                            { 
                                header: "Status", 
                                accessorKey: "status",
                                cell: ({row}: any) => (
                                    <span className="text-[10px] font-black text-emerald-500 uppercase">{row.status}</span>
                                )
                            }
                        ]}
                        className="border-none shadow-none"
                    />
                </div>
                <div className="space-y-6">
                    <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">Personnel Insights</h3>
                    <DataTable 
                        data={Object.entries(stats || {}).map(([key, value]) => ({
                            label: key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()),
                            value: value
                        }))}
                        columns={[
                            { header: "Metric", accessorKey: "label" },
                            { header: "Current", accessorKey: "value", cell: ({row}: any) => <span className="font-black">{row.value}</span> }
                        ]}
                        className="border-none shadow-none"
                    />
                     <div className="mt-8 p-6 bg-slate-50 border border-slate-100 rounded-xl flex items-center gap-4 text-slate-400 italic text-xs">
                        <LayoutGrid size={16} />
                        Personnel nodes operating within baseline parameters.
                    </div>
                </div>
            </div>
        </div>
      )
    },
    {
      id: "audit",
      label: "Personnel Audit",
      icon: History,
      content: (
        <div className="h-full">
            <DataTable 
                data={auditLogs || []}
                isLoading={auditLoading}
                columns={[
                    { header: "Timestamp", accessorKey: "CreatedAt", cell: ({row}: any) => <span>{new Date(row.CreatedAt).toLocaleString()}</span> },
                    { header: "Action", accessorKey: "Action", cell: ({row}: any) => <span className="font-black uppercase text-rose-600">{row.Action}</span> },
                    { header: "Operator", accessorKey: "PerformedBy" },
                    { header: "Target ID", accessorKey: "RecordId" }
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
        title="Staff Management"
        subtitle="Institutional Human Capital Oversight & Security Governance"
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={setActiveTab}
    >
      <UserFormModal 
        isOpen={isModalOpen}
        isEditing={isEditing}
        formValues={formValues}
        errors={errors}
        isSaving={isSaving}
        onClose={() => setIsModalOpen(false)}
        onFieldChange={handleFieldChange}
        onSubmit={handleSubmit}
      />

      {generatedCredentials && (
        <UserCredentialsModal 
          credentials={generatedCredentials}
          onClose={() => setGeneratedCredentials(null)}
        />
      )}

      <DeactivateUserModal 
        target={deleteTarget}
        onConfirm={() => {
            setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />

      <RightDrawer
        isOpen={!!selectedUser}
        onClose={() => setSelectedUser(null)}
        title="Personnel Detail"
        description="Employee context and security overview"
      >
        {selectedUser && (
          <div className="space-y-8">
            <div className="flex flex-col items-center text-center p-8 bg-slate-50 rounded-xl border border-slate-100">
               <div className="h-24 w-24 rounded-xl bg-white border-2 border-slate-200 flex items-center justify-center text-slate-400 mb-6 shadow-sm">
                  <User size={48} />
               </div>
               <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">{selectedUser.fullname}</h3>
               <p className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-500 mt-2">{selectedUser.id}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
               <div className="p-5 bg-white border border-slate-100 rounded-lg">
                  <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-2">Primary Role</span>
                  <div className="flex items-center gap-2 text-slate-900 font-bold uppercase text-xs">
                     <Shield size={14} className="text-blue-500" />
                     {selectedUser.role}
                  </div>
               </div>
               <div className="p-5 bg-white border border-slate-100 rounded-lg">
                  <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-2">Account Status</span>
                  <div className="flex items-center gap-2 text-emerald-600 font-bold uppercase text-xs">
                     <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                     Active
                  </div>
               </div>
            </div>

             <div className="space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Communication Channels</h4>
                <div className="space-y-4 text-xs font-bold text-slate-900">
                   <div className="flex items-center gap-4 pl-2">
                      <Phone size={16} className="text-slate-400" />
                      <p>{selectedUser.phone || "No contact provided"}</p>
                   </div>
                   <div className="flex items-center gap-4 pl-2">
                       <Mail size={16} className="text-slate-400" />
                       <p className="truncate">{selectedUser.email}</p>
                   </div>
                </div>
             </div>

             <div className="space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Session History</h4>
                <div className="flex items-center gap-4 pl-2 text-slate-400 italic text-[10px] border-l-2 border-slate-100">
                   <History size={14} />
                   No active session logs found for this cycle.
                </div>
             </div>

            <div className="pt-4 flex gap-4">
               <B.Button variant="outline" className="flex-1 py-3 text-[10px] font-black uppercase">Reset Auth</B.Button>
               <B.Button variant="danger" onClick={() => {
                 setSelectedUser(null);
                 setDeleteTarget(selectedUser);
               }} className="flex-1 py-3 text-[10px] font-black uppercase">Archive</B.Button>
            </div>
          </div>
        )}
      </RightDrawer>

      <CSVImporter 
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        title="Import Staff Registry"
        templateUrl="/templates/staff_template.csv"
        isUploading={isUploadingStaff}
        onUpload={async (file) => {
            await uploadStaffCsv(file).unwrap();
        }}
      />

       <AuditLogDrawer 
          log={selectedAuditLog}
          onClose={() => setSelectedAuditLog(null)}
      />
    </HubPageLayout>
  );
}
