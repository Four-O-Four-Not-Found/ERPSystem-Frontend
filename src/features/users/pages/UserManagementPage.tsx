import { useState } from "react";
import {
	User,
	Shield,
	Phone,
	Mail,
	History,
	Users as UsersIcon,
	LayoutGrid,
} from "lucide-react";
import UsersTable from "../components/UsersTable";
import UserFormModal from "../components/UserFormModal";
import UserCredentialsModal from "../components/UserCredentialsModal";
import DeactivateUserModal from "../components/DeactivateUserModal";
import { useUsersPage } from "../hooks/useUsersPage";
import * as B from "../../../core/styles/BaseComponents.styles";
import RightDrawer from "../../../app/components/ui/RightDrawer";
import HubPageLayout from "../../../app/components/layout/HubPageLayout";
import AuditLogDrawer from "../../audit/components/AuditLogDrawer";
import { useGetAuditLogsQuery, AuditLog } from "../../audit/api/auditApi";
import { DataTable } from "../../../app/components/ui/DataTable";
import CSVImporter from "../../../app/components/ui/CSVImporter";
import { useUploadStaffCsvMutation } from "../api/staffApi";
import { toast } from "sonner";
import { AlertCircle } from "lucide-react";

export default function UserManagementPage() {
	const {
		users,
		stats,
		onlineUsersCount,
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
		onArchiveUser,
    emailWarning,
    isSendingEmail, 
    resendWelcomeEmail,
	} = useUsersPage();

	const [selectedUser, setSelectedUser] = useState<any>(null);
	const [isImportOpen, setIsImportOpen] = useState(false);
	const [uploadStaffCsv, { isLoading: isUploadingStaff }] =
		useUploadStaffCsvMutation();

	const [activeTab, setActiveTab] = useState("registry");
	const [selectedAuditLog, setSelectedAuditLog] = useState<AuditLog | null>(
		null,
	);

	const { data: auditLogs, isLoading: auditLoading } = useGetAuditLogsQuery({
		tableName: "staffs",
	});

	const handleOpenAddModal = () => {
		setEditingUserId(null);
		setFormValues({
			firstname: "",
			lastname: "",
			phone: "",
			email: "",
			username: "",
			password: "",
			role: "cashier",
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
			username: user.username || "",
			password: "",
			role:
				user.role === "Inventory Manager"
					? "inventory_manager"
					: user.role === "Logistics Driver"
						? "logistics"
						: user.role === "Admin"
							? "admin"
							: "cashier",
		});
		setIsModalOpen(true);
	};

	const overviewRows = [
		{ metric: "Total Users", value: stats.total, status: "Current" },
		{ metric: "Active Personnel", value: stats.active, status: "Available" },
		{
			metric: "Real-time Online",
			value: onlineUsersCount,
			status: "Live Sessions",
		},
		{ metric: "Inactive Users", value: stats.inactive, status: "Disabled" },
		{
			metric: "Admin Accounts",
			value: users.filter((user: any) => user.role === "Admin").length,
			status: "Privileged",
		},
		{
			metric: "Cashier Accounts",
			value: users.filter((user: any) => user.role === "Cashier").length,
			status: "Frontline",
		},
		{
			metric: "Inventory Managers",
			value: users.filter((user: any) => user.role === "Inventory Manager")
				.length,
			status: "Warehouse",
		},
	];

	const tabs = [
		{
			id: "overview",
			label: "Overview",
			icon: LayoutGrid,
			content: (
				<div className="h-full p-8 overflow-auto custom-scrollbar">
					<div className="max-w-4xl mx-auto space-y-6">
						<h3 className="text-xs font-black uppercase tracking-[0.2em] text-mutedForeground">
							User Directory Overview
						</h3>
						<DataTable
							data={overviewRows}
							columns={[
								{ header: "Metric", accessorKey: "metric" },
								{
									header: "Value",
									accessorKey: "value",
									cell: ({ row }: any) => (
										<span className="font-black">{row.value}</span>
									),
								},
								{
									header: "Context",
									accessorKey: "status",
									cell: ({ row }: any) => (
										<span
											className={`text-[10px] font-black uppercase ${row.status === "Live Sessions" ? "text-emerald-500 animate-pulse" : "text-primary"}`}
										>
											{row.status}
										</span>
									),
								},
							]}
							className="border-none shadow-none"
						/>
					</div>
				</div>
			),
		},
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
			),
		},
		{
			id: "governance",
			label: "Role Stats",
			icon: Shield,
			content: (
				<div className="h-full p-8 overflow-auto custom-scrollbar">
					<div className="max-w-4xl mx-auto space-y-12">
						<div className="space-y-6">
							<h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">
								Account Status
							</h3>
							<DataTable
								data={[
									{
										metric: "Active User Rate",
										value: `${stats.total > 0 ? Math.round((stats.active / stats.total) * 100) : 0}%`,
										status: "ACTIVE",
									},
									{
										metric: "Active Accounts",
										value: stats.active,
										status: "ACTIVE",
									},
									{
										metric: "Total Accounts",
										value: stats.total,
										status: "TOTAL",
									},
									{
										metric: "Inactive Accounts",
										value: stats.inactive,
										status: "INACTIVE",
									},
								]}
								columns={[
									{ header: "Parameter", accessorKey: "metric" },
									{
										header: "Count / Value",
										accessorKey: "value",
										cell: ({ row }: any) => (
											<span className="font-black">{row.value}</span>
										),
									},
									{
										header: "Status",
										accessorKey: "status",
										cell: ({ row }: any) => (
											<span className="text-[10px] font-black uppercase text-primary">
												{row.status}
											</span>
										),
									},
								]}
								className="border-none shadow-none"
							/>
						</div>
						<div className="space-y-6">
							<h3 className="text-xs font-black uppercase tracking-[0.2em] text-mutedForeground">
								Role Breakdown
							</h3>
							<DataTable
								data={[
									{
										label: "Admins",
										value: users.filter((user: any) => user.role === "Admin")
											.length,
									},
									{
										label: "Cashiers",
										value: users.filter((user: any) => user.role === "Cashier")
											.length,
									},
									{
										label: "Inventory Managers",
										value: users.filter(
											(user: any) => user.role === "Inventory Manager",
										).length,
									},
									{
										label: "Logistics Drivers",
										value: users.filter(
											(user: any) => user.role === "Logistics Driver",
										).length,
									},
								]}
								columns={[
									{ header: "Metric", accessorKey: "label" },
									{
										header: "Current",
										accessorKey: "value",
										cell: ({ row }: any) => (
											<span className="font-black">{row.value}</span>
										),
									},
								]}
								className="border-none shadow-none"
							/>
							<div className="mt-8 p-6 bg-muted/30 border border-border rounded-xl flex items-center gap-4 text-mutedForeground italic text-xs">
								<LayoutGrid size={16} />
								Role allocation reflects the current user data returned by the
								API.
							</div>
						</div>
					</div>
				</div>
			),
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
							{
								header: "TIMEDATE",
								accessorKey: "created_at",
								cell: ({ row }: any) => (
									<span className="text-[10px] font-bold uppercase text-mutedForeground">
										{new Date(row.created_at).toLocaleString()}
									</span>
								),
							},
							{
								header: "RECORD ID",
								accessorKey: "record_id",
								cell: ({ row }: any) => (
									<span className="font-mono text-[10px] font-black uppercase tracking-tight text-primary">
										#{row.record_id}
									</span>
								),
							},
							{
								header: "ACTION",
								accessorKey: "action",
								cell: ({ row }: any) => (
									<span className="rounded-full border border-primary/20 bg-primary/10 px-2 py-0.5 text-[9px] font-black uppercase tracking-widest text-primary">
										{row.action}
									</span>
								),
							},
							{
								header: "PERFORMED_BY",
								accessorKey: "performed_by",
								cell: ({ row }: any) => (
									<span className="text-[11px] font-black uppercase text-foreground">
										{row.performed_by}
									</span>
								),
							},
						]}
						onRowClick={(row) => setSelectedAuditLog(row)}
						className="border-none shadow-none"
					/>
				</div>
			),
		},
	];

	return (
		<HubPageLayout tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab}>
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
					onResendEmail={() =>
						resendWelcomeEmail(
							generatedCredentials.email,
							generatedCredentials,
						)
					}
				/>
			)}

			<DeactivateUserModal
				target={deleteTarget}
				onConfirm={async () => {
					if (deleteTarget) {
						await onArchiveUser(deleteTarget.id);
						setDeleteTarget(null);
					}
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
						<div className="flex flex-col items-center text-center p-8 bg-background/20 rounded-xl border border-border">
							<div className="h-24 w-24 rounded-xl bg-card border border-border flex items-center justify-center text-mutedForeground mb-6 shadow-sm">
								<User size={48} />
							</div>
							<h3 className="text-xl font-black text-foreground uppercase tracking-tight">
								{selectedUser.fullname}
							</h3>
							<p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary mt-2">
								{selectedUser.id}
							</p>
						</div>

						<div className="grid grid-cols-2 gap-4">
							<div className="p-5 bg-card border border-border rounded-lg">
								<span className="text-[9px] font-black uppercase tracking-widest text-mutedForeground block mb-2">
									Primary Role
								</span>
								<div className="flex items-center gap-2 text-foreground font-bold uppercase text-xs">
									<Shield size={14} className="text-primary" />
									{selectedUser.role}
								</div>
							</div>
							<div className="p-5 bg-card border border-border rounded-lg">
								<span className="text-[9px] font-black uppercase tracking-widest text-mutedForeground block mb-2">
									Account Status
								</span>
								<div className={`flex items-center gap-2 font-bold uppercase text-xs ${selectedUser.status === "Active" ? "text-primary" : "text-slate-400"}`}>
									<div className={`h-2 w-2 rounded-full ${selectedUser.status === "Active" ? "bg-primary animate-pulse" : "bg-slate-300"}`} />
									{selectedUser.status}
								</div>
							</div>
						</div>

						<div className="space-y-4">
							<h4 className="text-[10px] font-black uppercase tracking-widest text-mutedForeground">
								Communication Channels
							</h4>
							<div className="space-y-4 text-xs font-bold text-foreground">
								<div className="flex items-center gap-4 pl-2">
									<Phone size={16} className="text-mutedForeground" />
									<p>{selectedUser.phone || "No contact provided"}</p>
								</div>
								<div className="flex items-center gap-4 pl-2">
									<Mail size={16} className="text-mutedForeground" />
									<p className="truncate">{selectedUser.email}</p>
								</div>
							</div>
						</div>

						<div className="space-y-4">
							<h4 className="text-[10px] font-black uppercase tracking-widest text-mutedForeground">
								Session History
							</h4>
							<div className="flex items-center gap-4 pl-2 text-mutedForeground italic text-[10px] border-l-2 border-border">
								<History size={14} />
								No active session logs found for this cycle.
							</div>
						</div>

						<div className="pt-4 flex flex-col gap-3">
							<B.Button
								variant="primary"
								onClick={() => {
									handleOpenEditModal(selectedUser);
									setSelectedUser(null);
								}}
								className="w-full py-4 text-[10px] font-black uppercase tracking-widest shadow-lg shadow-blue-100"
							>
								Edit Personnel
							</B.Button>
							<div className="flex gap-3">
								<B.Button
									variant="outline"
									onClick={() => toast.info("Auth reset signal sent")}
									className="flex-1 py-3 text-[10px] font-black uppercase"
								>
									Reset Auth
								</B.Button>
								<B.Button
									variant="danger"
									onClick={() => {
										setSelectedUser(null);
										setDeleteTarget(selectedUser);
									}}
									className="flex-1 py-3 text-[10px] font-black uppercase"
								>
									{selectedUser.status === "Active" ? "Deactivate" : "Archive"}
								</B.Button>
							</div>
						</div>
					</div>
				)}

      {emailWarning && (
      <div className="fixed bottom-4 right-4 z-50 animate-in slide-in-from-bottom-5 duration-300">
        <div className="rounded-2xl bg-yellow-50 border border-yellow-200 p-4 max-w-md shadow-xl">
          <div className="flex gap-3">
            <AlertCircle className="h-5 w-5 text-yellow-600 flex-shrink-0" />
            <div>
              <p className="text-sm font-bold text-yellow-800">Email Warning</p>
              <p className="text-xs text-yellow-700 mt-1">{emailWarning}</p>
              <button
								disabled={isSendingEmail}
                onClick={() => {
                  // Option to resend email
                  const lastCreatedUser = generatedCredentials;
                  if (lastCreatedUser) {
                    resendWelcomeEmail(lastCreatedUser.email, lastCreatedUser);
                  }
                }}
                className="mt-3 text-xs font-bold text-yellow-800 underline hover:text-yellow-900 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSendingEmail ? "Sending..." : "Try to resend email"}
              </button>
            </div>
          </div>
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
