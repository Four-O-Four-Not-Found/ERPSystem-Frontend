import { Plus } from "lucide-react";
import UserStats from "../components/UserStats";
import UsersTable from "../components/UsersTable";
import UserFormModal from "../components/UserFormModal";
import UserCredentialsModal from "../components/UserCredentialsModal";
import DeleteUserModal from "../components/DeleteUserModal";
import { useUsersPage } from "../hooks/useUsersPage";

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

  const handleOpenAddModal = () => {
    setEditingUserId(null);
    setFormValues({ name: "", phone: "", email: "", role: "Cashier" });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (user: any) => {
    setEditingUserId(user.id);
    setFormValues({
      name: user.name,
      phone: user.phone,
      email: user.email,
      role: user.role
    });
    setIsModalOpen(true);
  };

  return (
    <div className="px-6 py-8 space-y-8 bg-slate-50 min-h-full">
      <section className="rounded-[2.5rem] border border-slate-200 bg-white/95 p-8 shadow-sm backdrop-blur-md">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-blue-600 animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-600">Administrative Console</span>
            </div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Personnel Governance</h1>
            <p className="max-w-xl text-sm font-medium text-slate-500"> Manage team access, provision credentials, and monitor staff status across the enterprise.</p>
          </div>

          <button
            onClick={handleOpenAddModal}
            className="group relative flex items-center justify-center gap-2 overflow-hidden rounded-2xl bg-blue-600 px-8 py-4 text-sm font-black text-white shadow-lg shadow-blue-200 transition-all hover:bg-blue-700 hover:shadow-blue-300 active:scale-95"
          >
            <Plus size={18} />
            Onboard Personnel
            <div className="absolute inset-x-0 -bottom-1 h-1 w-0 bg-white/20 transition-all group-hover:w-full" />
          </button>
        </div>

        <div className="mt-10">
            <UserStats stats={stats} />
        </div>
      </section>

      <UsersTable 
        users={users}
        isLoading={isLoading}
        onEdit={handleOpenEditModal}
        onStatusToggle={onStatusToggle}
        onDelete={(user) => setDeleteTarget(user)}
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

      {deleteTarget && (
        <DeleteUserModal 
          target={deleteTarget}
          onConfirm={() => {
              // Confirm logic
              setDeleteTarget(null);
          }}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
