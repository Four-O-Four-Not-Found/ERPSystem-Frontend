import React, { useMemo, useState, useEffect } from "react";
import { useSearchParams } from "react-router";
import {
	faUser,
	faShieldHalved,
	faPhone,
	faEnvelope,
	faClockRotateLeft,
	faUsers,
	faTableCellsLarge,
	faDownload,
	faRightToBracket,
	faUserSlash,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import UsersTable from "../components/UsersTable";
import UserFormModal from "../components/UserFormModal";
import UserCredentialsModal from "../components/UserCredentialsModal";
import DeactivateUserModal from "../components/DeactivateUserModal";
import { useUsersPage } from "../hooks/useUsersPage";
import * as B from "../../../core/styles/BaseComponents.styles";
import RightDrawer from "../../../app/components/ui/RightDrawer";
import HubPageLayout from "../../../app/components/layout/HubPageLayout";
import { DataTable } from "../../../app/components/ui/DataTable";
import { useUploadStaffCsvMutation } from "../api/staffApi";
import UserLogManager from "../components/UserLogManager";
import { toast } from "sonner";
import { exportService } from "../../../core/services/exportService";
import { cn } from "../../../app/components/ui/utils";
import { useExportWithSigner } from "../../../core/hooks/useExportWithSigner";
import ExportSignerModal from "../../../core/components/ExportSignerModal";

export default function UserManagementPage(): React.ReactElement {
	const { startExport, signerModalProps } = useExportWithSigner();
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
		setErrors,
		generatedCredentials,
		setGeneratedCredentials,
		handleFieldChange,
		handleSubmit,
		onStatusToggle,
		onArchiveUser,
		onRestoreUser,
		resendWelcomeEmail,
		onResetPassword,
		pageNumber,
		setPageNumber,
		pageSize,
		setPageSize,
		totalPages,
		searchTerm,
		setSearchTerm,
	} = useUsersPage();

	const [selectedUser, setSelectedUser] = useState<any>(null);
	const [isImportOpen, setIsImportOpen] = useState(false);
	const [searchParams] = useSearchParams();
	const [activeTab, setActiveTab] = useState("registry");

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
		setFormValues({
			firstname: user.firstname || "",
			lastname: user.lastname || "",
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

	const tabs = useMemo(
		() => [
			{
				id: "overview",
				label: "Overview",
				icon: faTableCellsLarge,
				content: (
					<div className="h-full flex flex-col bg-background/5 overflow-auto custom-scrollbar">
						<div className="px-6 py-8 space-y-8 max-w-6xl mx-auto w-full">
							{/* Stats Cards Row */}
							<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
								<div className="bg-card border border-border rounded-2xl p-5 shadow-sm group hover:border-primary/20 transition-all">
									<div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
										<FontAwesomeIcon
											icon={faUsers}
											style={{ fontSize: "20px" }}
										/>
									</div>
									<p className="text-[10px] font-black uppercase tracking-widest text-mutedForeground">
										Total
									</p>
									<p className="text-2xl font-black text-foreground mt-1">
										{stats.total}
									</p>
								</div>
								<div className="bg-card border border-border rounded-2xl p-5 shadow-sm group hover:border-emerald-500/20 transition-all">
									<div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center mb-4">
										<FontAwesomeIcon
											icon={faRightToBracket}
											className="text-lg"
										/>
									</div>
									<p className="text-[10px] font-black uppercase tracking-widest text-mutedForeground">
										Online
									</p>
									<div className="flex items-center gap-2 mt-1">
										<p className="text-2xl font-black text-emerald-600">
											{onlineUsersCount}
										</p>
										<div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
									</div>
								</div>
								<div className="bg-card border border-border rounded-2xl p-5 shadow-sm group hover:border-primary/20 transition-all">
									<div className="h-10 w-10 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center mb-4">
										<FontAwesomeIcon
											icon={faShieldHalved}
											className="text-lg"
										/>
									</div>
									<p className="text-[10px] font-black uppercase tracking-widest text-mutedForeground">
										Active
									</p>
									<p className="text-2xl font-black text-blue-600 mt-1">
										{stats.active}
									</p>
								</div>
								<div className="bg-card border border-border rounded-2xl p-5 shadow-sm group hover:border-rose-500/20 transition-all">
									<div className="h-10 w-10 rounded-xl bg-rose-500/10 text-rose-600 flex items-center justify-center mb-4">
										<FontAwesomeIcon icon={faUserSlash} className="text-lg" />
									</div>
									<p className="text-[10px] font-black uppercase tracking-widest text-mutedForeground">
										Inactive
									</p>
									<p className="text-2xl font-black text-rose-600 mt-1">
										{stats.inactive}
									</p>
								</div>
							</div>

							{/* Detail Table */}
							<div className="space-y-4">
								<div className="flex items-center justify-between border-b border-border pb-2">
									<h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-mutedForeground flex items-center gap-2">
										<FontAwesomeIcon
											icon={faTableCellsLarge}
											className="text-[10px]"
										/>
										Breakdown
									</h3>
								</div>
								<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
									{overviewRows.map((item, idx) => (
										<div
											key={idx}
											className="bg-card border border-border rounded-2xl p-5 shadow-sm group hover:border-primary/20 transition-all flex flex-col justify-between min-h-[100px]"
										>
											<div>
												<p className="text-[9px] font-black uppercase tracking-widest text-mutedForeground mb-1">
													{item.metric}
												</p>
												<p className="text-xl font-black text-foreground">
													{item.value}
												</p>
											</div>
											<div className="mt-4 flex items-center gap-2">
												<div
													className={cn(
														"h-1.5 w-1.5 rounded-full",
														item.status === "Live Sessions"
															? "bg-emerald-500 animate-pulse"
															: "bg-primary",
													)}
												/>
												<span
													className={cn(
														"text-[9px] font-black uppercase tracking-wider",
														item.status === "Live Sessions"
															? "text-emerald-500"
															: "text-primary",
													)}
												>
													{item.status}
												</span>
											</div>
										</div>
									))}
								</div>
							</div>
						</div>
					</div>
				),
			},
			{
				id: "registry",
				label: "Staff",
				icon: faUsers,
				content: (
					<div className="h-full flex flex-col overflow-hidden">
						<UsersTable
							users={users}
							isLoading={isLoading}
							onEdit={handleOpenEditModal}
							onStatusToggle={onStatusToggle}
							onDelete={(user) => setDeleteTarget(user)}
							onAdd={handleOpenAddModal}
							onImport={() => setIsImportOpen(true)}
							onSelect={(user) => {
								setSelectedUser(user);
								setEditingUserId(user.id);
								setFormValues({
									firstname: user.firstname || "",
									lastname: user.lastname || "",
									phone: user.phone || "",
									email: user.email || "",
									username: user.username || "",
									password: "",
									role: user.roleKey || "cashier",
								});
							}}
							currentPage={pageNumber}
							onPageChange={setPageNumber}
							pageSize={pageSize}
							onPageSizeChange={setPageSize}
							totalPages={totalPages}
							searchTerm={searchTerm}
							onSearchChange={setSearchTerm}
						/>
					</div>
				),
			},
			{
				id: "governance",
				label: "Stats",
				icon: faShieldHalved,
				content: (
					<div className="h-full flex flex-col bg-background/5">
						<div className="px-4 py-2 border-b border-border bg-card/50">
							<h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-mutedForeground flex items-center gap-2">
								<FontAwesomeIcon
									icon={faShieldHalved}
									className="text-[10px]"
								/>
								Governance
							</h3>
						</div>
						<div className="flex-1 overflow-auto custom-scrollbar p-4 space-y-8">
							<div className="space-y-4">
								<h3 className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 pl-2 flex items-center gap-2">
									<div className="h-1 w-1 rounded-full bg-slate-400" />
									Metrics
								</h3>
								<div className="grid grid-cols-2 md:grid-cols-4 gap-4">
									{[
										{
											metric: "Active Rate",
											value: `${stats.total > 0 ? Math.round((stats.active / stats.total) * 100) : 0}%`,
											status: "ACTIVE",
										},
										{
											metric: "Active",
											value: stats.active,
											status: "ACTIVE",
										},
										{
											metric: "Total",
											value: stats.total,
											status: "TOTAL",
										},
										{
											metric: "Inactive",
											value: stats.inactive,
											status: "INACTIVE",
										},
									].map((item, idx) => (
										<div
											key={idx}
											className="bg-card border border-border rounded-2xl p-5 shadow-sm group hover:border-primary/20 transition-all"
										>
											<p className="text-[9px] font-black uppercase tracking-widest text-mutedForeground mb-1">
												{item.metric}
											</p>
											<p className="text-xl font-black text-foreground">
												{item.value}
											</p>
											<p className="text-[8px] font-black text-primary mt-2 uppercase tracking-tighter">
												{item.status}
											</p>
										</div>
									))}
								</div>
							</div>
							<div className="space-y-4">
								<h3 className="text-[9px] font-black uppercase tracking-[0.2em] text-mutedForeground pl-2 flex items-center gap-2">
									<div className="h-1 w-1 rounded-full bg-mutedForeground" />
									Roles
								</h3>
								<div className="grid grid-cols-2 md:grid-cols-4 gap-4">
									{[
										{
											label: "Admins",
											value: users.filter((user: any) => user.role === "Admin")
												.length,
											icon: faShieldHalved,
										},
										{
											label: "Cashiers",
											value: users.filter(
												(user: any) => user.role === "Cashier",
											).length,
											icon: faUser,
										},
										{
											label: "Managers",
											value: users.filter(
												(user: any) => user.role === "Inventory Manager",
											).length,
											icon: faTableCellsLarge,
										},
										{
											label: "Logistics",
											value: users.filter(
												(user: any) => user.role === "Logistics Driver",
											).length,
											icon: faClockRotateLeft,
										},
									].map((item, idx) => (
										<div
											key={idx}
											className="bg-card border border-border rounded-2xl p-5 shadow-sm group hover:border-primary/20 transition-all flex items-center gap-4"
										>
											<div className="h-10 w-10 rounded-xl bg-primary/5 text-primary flex items-center justify-center shrink-0">
												<FontAwesomeIcon
													icon={item.icon}
													style={{ fontSize: "18px" }}
												/>
											</div>
											<div>
												<p className="text-[9px] font-black uppercase tracking-widest text-mutedForeground mb-0.5">
													{item.label}
												</p>
												<p className="text-xl font-black text-foreground leading-none">
													{item.value}
												</p>
											</div>
										</div>
									))}
								</div>
							</div>
						</div>
					</div>
				),
			},
			{
				id: "audit",
				label: "Logs",
				icon: faClockRotateLeft,
				content: <UserLogManager />,
			},
		],
		[
			stats,
			onlineUsersCount,
			users,
			isLoading,
			pageNumber,
			pageSize,
			totalPages,
			searchTerm,
			onStatusToggle,
			setDeleteTarget,
			setSelectedUser,
			setPageNumber,
			setPageSize,
			setSearchTerm,
		],
	);

	const exportPersonnelRegistry = () => {
		startExport(exportService.exportStaffToPDF, users);
	};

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
						resendWelcomeEmail(generatedCredentials.email, generatedCredentials)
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
				onClose={() => {
					setSelectedUser(null);
					if (setErrors) setErrors({});
				}}
				title="Details"
				description="Employee context and security overview"
			>
				{selectedUser && (
					<div className="space-y-8">
						<div className="flex flex-col items-center text-center p-8 bg-background/20 rounded-xl border border-border">
							<div className="h-24 w-24 rounded-xl bg-card border border-border flex items-center justify-center text-mutedForeground mb-6 shadow-sm">
								<FontAwesomeIcon icon={faUser} className="text-5xl" />
							</div>
							<div className="flex flex-col gap-1">
								<h3 className="text-xl font-black text-foreground uppercase tracking-tight">
									{selectedUser.firstname} {selectedUser.lastname}
								</h3>
								<div className="flex items-center justify-center gap-2">
									<span className="text-[10px] font-black uppercase tracking-widest text-primary">
										{selectedUser.username}
									</span>
									<div className="h-1 w-1 rounded-full bg-slate-300" />
									<span className="text-[10px] font-black uppercase tracking-widest text-mutedForeground">
										{selectedUser.role}
									</span>
								</div>
							</div>
						</div>

						<div className="space-y-6">
							<div className="space-y-2">
								<label className="text-[9px] font-black uppercase tracking-widest text-mutedForeground px-1">
									First Name
								</label>
								<input
									value={formValues.firstname}
									onChange={(e) =>
										handleFieldChange("firstname", e.target.value)
									}
									className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm font-bold focus:border-primary outline-none transition-all"
								/>
							</div>

							<div className="space-y-2">
								<label className="text-[9px] font-black uppercase tracking-widest text-mutedForeground px-1">
									Last Name
								</label>
								<input
									value={formValues.lastname}
									onChange={(e) =>
										handleFieldChange("lastname", e.target.value)
									}
									className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm font-bold focus:border-primary outline-none transition-all"
								/>
							</div>

							<div className="space-y-2">
								<label className="text-[9px] font-black uppercase tracking-widest text-mutedForeground px-1">
									Email Address
								</label>
								<div className="relative">
									<FontAwesomeIcon
										icon={faEnvelope}
										className="absolute left-4 top-1/2 -translate-y-1/2 text-mutedForeground"
									/>
									<input
										value={formValues.email}
										onChange={(e) => handleFieldChange("email", e.target.value)}
										className="w-full bg-background border border-border rounded-xl pl-11 pr-4 py-3 text-sm font-bold focus:border-primary outline-none transition-all"
									/>
								</div>
							</div>

							<div className="space-y-2">
								<label className="text-[9px] font-black uppercase tracking-widest text-mutedForeground px-1">
									Mobile Number
								</label>
								<div className="relative">
									<FontAwesomeIcon
										icon={faPhone}
										className="absolute left-4 top-1/2 -translate-y-1/2 text-mutedForeground"
									/>
									<input
										value={formValues.phone}
										onChange={(e) => handleFieldChange("phone", e.target.value)}
										className="w-full bg-background border border-border rounded-xl pl-11 pr-4 py-3 text-sm font-bold focus:border-primary outline-none transition-all"
										placeholder="09## ### ####"
									/>
								</div>
							</div>

							<div className="space-y-2">
								<label className="text-[9px] font-black uppercase tracking-widest text-mutedForeground px-1">
									Access Role
								</label>
								<select
									value={formValues.role}
									onChange={(e) => handleFieldChange("role", e.target.value)}
									className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm font-bold focus:border-primary outline-none transition-all appearance-none cursor-pointer"
								>
									<option value="admin">Admin</option>
									<option value="inventory_manager">Inventory Manager</option>
									<option value="logistics">Logistics Driver</option>
									<option value="cashier">Cashier</option>
								</select>
							</div>
						</div>

						<div className="pt-8 flex flex-col gap-3">
							<B.Button
								variant="primary"
								onClick={async (e) => {
									await handleSubmit(e as any);
									setSelectedUser(null);
								}}
								className="w-full py-4 text-[11px] font-black uppercase tracking-widest shadow-xl shadow-primary/20"
								disabled={isSaving}
							>
								Save Profile Changes
							</B.Button>

							<div className="grid grid-cols-2 gap-3">
								<B.Button
									variant="secondary"
									onClick={() => onResetPassword(selectedUser)}
									className="py-3.5 text-[10px] font-black uppercase tracking-widest"
									disabled={isSaving || selectedUser.status === "Inactive"}
									title={selectedUser.status === "Inactive" ? "Cannot reset password for archived users" : ""}
								>
									Reset Password
								</B.Button>
								{selectedUser.status === "Inactive" ? (
									<B.Button
										variant="success"
										onClick={async () => {
											try {
												await onRestoreUser(selectedUser.id);
												setSelectedUser(null);
											} catch (err: any) {
												if (err?.data?.message?.toLowerCase().includes("email address is currently in use")) {
													const newEmail = window.prompt(
														"The current email is already taken by an active member. Please enter a new email to unarchive this user:",
														selectedUser.email
													);
													if (newEmail && newEmail.trim() !== "") {
														try {
															await onRestoreUser(selectedUser.id, newEmail.trim());
															setSelectedUser(null);
														} catch (restoreErr) {
															// Error already toasted by hook
														}
													}
												}
											}
										}}
										className="py-3.5 text-[10px] font-black uppercase tracking-widest"
										disabled={isSaving}
									>
										Unarchive
									</B.Button>
								) : (
									<B.Button
										variant="danger"
										onClick={() => {
											setSelectedUser(null);
											setDeleteTarget(selectedUser);
										}}
										className="py-3.5 text-[10px] font-black uppercase"
									>
										Deactivate
									</B.Button>
								)}
							</div>
						</div>
					</div>
				)}
			</RightDrawer>
		</HubPageLayout>
	);
}
