import { Plus } from "lucide-react";
import UserStats from "../components/UserStats";
import UsersTable from "../components/UsersTable";
import UserFormModal from "../components/UserFormModal";
import UserCredentialsModal from "../components/UserCredentialsModal";
import DeleteUserModal from "../components/DeleteUserModal";
import { useUsersPage } from "../hooks/useUsersPage";
import * as S from "./UserManagementPage.styles";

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
      <div className="main-content">
        <UsersTable 
          users={users}
          isLoading={isLoading}
          onEdit={handleOpenEditModal}
          onStatusToggle={onStatusToggle}
          onDelete={(user) => setDeleteTarget(user)}
        />
      </div>

      <S.GovernanceCard>
        <S.GovernanceHeader>
          <S.TitleSection>
            <div className="badge">
                <div className="dot" />
                <span className="text">Administrative Console</span>
            </div>
            <h1>Personnel Governance</h1>
            <p> Manage team access, provision credentials, and monitor staff status across the enterprise.</p>
          </S.TitleSection>

          <S.PersonnelButton onClick={handleOpenAddModal}>
            <Plus size={18} />
            Onboard Personnel
            <div className="line" />
          </S.PersonnelButton>
        </S.GovernanceHeader>

        <S.StatsWrapper>
            <UserStats stats={stats} />
        </S.StatsWrapper>
      </S.GovernanceCard>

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
    </S.UsersContainer>
  );
}
