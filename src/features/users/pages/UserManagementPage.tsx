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
import PageLayout7030 from "../../../app/components/layout/PageLayout7030";
import { useState } from "react";

export default function UserManagementPage() {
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

  const tableSlot = (
    <div className="flex-1 flex flex-col min-h-0 bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-sm">
        <div className="p-8 border-b border-slate-50 flex items-center justify-between">
            <div>
                <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">Staff Registry</h2>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1">Cross-Node Human Capital Governance</p>
            </div>
        </div>
        <div className="flex-1 min-h-0">
            <UsersTable 
                users={users}
                isLoading={isLoading}
                onEdit={handleOpenEditModal}
                onStatusToggle={onStatusToggle}
                onDelete={(user) => setDeleteTarget(user)}
                onAdd={handleOpenAddModal}
                onSelect={(user) => setSelectedUser(user)}
            />
        </div>
    </div>
  );

  const cardsSlot = (
    <div className="space-y-6">
       <div className="p-8 bg-slate-900 rounded-[2.5rem] text-white shadow-xl shadow-slate-200">
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Security Index</span>
          <h3 className="text-4xl font-black mt-2">100%</h3>
          <p className="text-[10px] font-medium text-slate-400 mt-1 uppercase tracking-widest">Global Auth Health</p>
          <div className="mt-8 flex gap-2">
             <div className="flex-1 p-3 bg-white/5 rounded-xl flex items-center gap-3">
                <Shield size={16} className="text-blue-500" />
                <span className="text-[9px] font-black uppercase tracking-widest text-white">Encrypted</span>
             </div>
             <div className="flex-1 p-3 bg-white/5 rounded-xl flex items-center gap-3">
                <Fingerprint size={16} className="text-emerald-500" />
                <span className="text-[9px] font-black uppercase tracking-widest text-white">Verified</span>
             </div>
          </div>
      </div>

      <UserStats stats={stats} />

      <div className="p-8 bg-white border border-slate-100 rounded-[2.5rem] space-y-4">
          <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Node Alerts</h4>
          <div className="flex items-center gap-4 text-slate-400 italic text-xs">
              <LayoutGrid size={16} />
              Personnel nodes operating within baseline parameters.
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
            onClick={handleOpenAddModal}
            className="h-10"
          >
            <Plus size={14} />
            Onboard Staff
        </B.Button>
      </div>

      <PageLayout7030 
        tableContent={tableSlot}
        cardContent={cardsSlot}
      />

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
            <div className="flex flex-col items-center text-center p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100">
               <div className="h-24 w-24 rounded-[2.5rem] bg-white border-2 border-slate-200 flex items-center justify-center text-slate-400 mb-6 shadow-sm">
                  <User size={48} />
               </div>
               <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">{selectedUser.fullname}</h3>
               <p className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-500 mt-2">{selectedUser.id}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
               <div className="p-5 bg-white border border-slate-100 rounded-3xl">
                  <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-2">Primary Role</span>
                  <div className="flex items-center gap-2 text-slate-900 font-bold uppercase text-xs">
                     <Shield size={14} className="text-blue-500" />
                     {selectedUser.role}
                  </div>
               </div>
               <div className="p-5 bg-white border border-slate-100 rounded-3xl">
                  <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-2">Account Status</span>
                  <div className="flex items-center gap-2 text-emerald-600 font-bold uppercase text-xs">
                     <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                     Active
                  </div>
               </div>
            </div>

            <div className="space-y-3">
               <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Communication Channels</h4>
               <div className="p-6 bg-white border border-slate-100 rounded-[2rem] space-y-4">
                  <div className="flex items-center gap-4">
                     <Phone size={18} className="text-slate-400" />
                     <p className="text-sm font-bold text-slate-900">{selectedUser.phone || "No contact provided"}</p>
                  </div>
                  <div className="flex items-center gap-4">
                     <Mail size={18} className="text-slate-400" />
                     <p className="text-sm font-bold text-slate-900 line-clamp-1">{selectedUser.email}</p>
                  </div>
               </div>
            </div>

            <div className="space-y-3">
               <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Session History</h4>
               <div className="p-6 bg-slate-50 border border-slate-100 rounded-[2rem] flex items-center gap-4 text-slate-400 italic text-xs">
                  <History size={16} />
                  No active session logs found for this cycle.
               </div>
            </div>

            <div className="pt-4 flex gap-4">
               <B.Button variant="outline" className="flex-1 py-4 bg-white border border-slate-200 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-900">Reset Auth</B.Button>
               <B.Button variant="danger" onClick={() => {
                 setSelectedUser(null);
                 setDeleteTarget(selectedUser);
               }} className="flex-1 py-4  text-[10px] font-black uppercase tracking-widest text-rose-600">Archive User</B.Button>
            </div>
          </div>
        )}
      </RightDrawer>
    </B.PageContainer>
  );
}
