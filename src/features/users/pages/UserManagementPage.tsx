import { Plus, User, Shield, Phone, Mail, History } from "lucide-react";
import UserStats from "../components/UserStats";
import UsersTable from "../components/UsersTable";
import UserFormModal from "../components/UserFormModal";
import UserCredentialsModal from "../components/UserCredentialsModal";
import DeactivateUserModal from "../components/DeactivateUserModal";
import { useUsersPage } from "../hooks/useUsersPage";
import * as S from "./UserManagementPage.styles";
import RightDrawer from "../../../app/components/ui/RightDrawer";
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

  return (
    <S.UsersContainer>
      <S.GovernanceCard>
        <S.GovernanceHeader>
          <S.TitleSection>
            <div className="badge">
                <div className="dot" />
                <span className="text">Personnel Ecosystem</span>
            </div>
            <h1>Staff Governance</h1>
            <p>Administer enterprise accounts, role permissions, and active workforce sessions.</p>
          </S.TitleSection>
          <button 
            onClick={handleOpenAddModal}
            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-slate-900 text-white shadow-xl shadow-slate-200 active:scale-95 transition-all text-[10px] font-black uppercase tracking-widest"
          >
            <Plus size={18} />
            Provision Staff
          </button>
        </S.GovernanceHeader>

        <S.StatsWrapper>
            <UserStats stats={stats} />
        </S.StatsWrapper>
      </S.GovernanceCard>

      <div className="flex-1 min-h-0 bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-sm">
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
            // Confirm deactivation logic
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
               <button className="flex-1 py-4 bg-white border border-slate-200 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-900">Reset Auth</button>
               <button onClick={() => {
                 setSelectedUser(null);
                 setDeleteTarget(selectedUser);
               }} className="flex-1 py-4 bg-rose-50 border border-rose-100 rounded-2xl text-[10px] font-black uppercase tracking-widest text-rose-600">Archive User</button>
            </div>
          </div>
        )}
      </RightDrawer>
    </S.UsersContainer>
  );
}
