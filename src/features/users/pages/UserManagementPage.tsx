import { useMemo, useState } from "react";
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
import { useGetAuditLogsQuery } from "../../audit/api/auditApi";
import { DataTable } from "../../../app/components/ui/DataTable";
import CSVImporter from "../../../app/components/ui/CSVImporter";
import { useUploadStaffCsvMutation } from "../api/staffApi";
import { toast } from "sonner";
import { AlertCircle } from "lucide-react";

type AttendanceEntry = {
	timestamp: string;
	activity: "Time In" | "Time Out";
	staffId: string;
	source: string;
	status: "Late" | "On Time" | "Early Out" | "N/A";
};

type AttendanceSummary = {
	staffId: string;
	firstTimeIn: string | null;
	lastTimeOut: string | null;
	sessionCount: number;
	currentStatus: "In" | "Out";
};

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
	const [attendanceDate, setAttendanceDate] = useState("");
	const [uploadStaffCsv, { isLoading: isUploadingStaff }] =
		useUploadStaffCsvMutation();

	const [activeTab, setActiveTab] = useState("registry");

	const { data: auditLogs, isLoading: auditLoading } = useGetAuditLogsQuery({
		tableName: "staffs",
	});

	const attendanceEntries = (auditLogs || [])
		.filter((log) => {
			const action = String(log.action || "").toUpperCase();
			return action === "LOGIN" || action === "LOGOUT";
		})
		.map((log) => {
			const action = String(log.action || "").toUpperCase();
			const timestamp = log.created_at;
			const hour = new Date(timestamp).getHours();
			const status =
				action === "LOGIN"
					? hour >= 9
						? "Late"
						: "On Time"
					: hour < 17
						? "Early Out"
						: "N/A";
			return {
				timestamp,
				activity: action === "LOGIN" ? "Time In" : "Time Out",
				staffId: log.performed_by || "SYSTEM",
				source: log.table_name || "Staff",
				status,
			} satisfies AttendanceEntry;
		});

	const filteredAttendanceEntries = attendanceDate
		? attendanceEntries.filter(
				(entry) =>
					new Date(entry.timestamp).toISOString().slice(0, 10) === attendanceDate,
			)
		: attendanceEntries;

	const attendanceSummary = useMemo(() => {
		const ordered = [...filteredAttendanceEntries].sort(
			(a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
		);

		const grouped = ordered.reduce<Record<string, AttendanceSummary>>(
			(acc, entry) => {
				const current = acc[entry.staffId] ?? {
					staffId: entry.staffId,
					firstTimeIn: null,
					lastTimeOut: null,
					sessionCount: 0,
					currentStatus: "Out",
				};

				if (entry.activity === "Time In") {
					current.firstTimeIn = current.firstTimeIn ?? entry.timestamp;
					current.currentStatus = "In";
					current.sessionCount += 1;
				} else {
					current.lastTimeOut = current.lastTimeOut ?? entry.timestamp;
					current.currentStatus = "Out";
				}

				acc[entry.staffId] = current;
				return acc;
			},
			{},
		);

		return Object.values(grouped).sort(
			(a, b) =>
				(new Date(b.firstTimeIn ?? b.lastTimeOut ?? 0).getTime() -
					new Date(a.firstTimeIn ?? a.lastTimeOut ?? 0).getTime()),
		);
	}, [attendanceEntries]);

	const latestAttendance = attendanceEntries[0];
	const timeInCount = filteredAttendanceEntries.filter(
		(entry) => entry.activity === "Time In",
	).length;
	const timeOutCount = filteredAttendanceEntries.filter(
		(entry) => entry.activity === "Time Out",
	).length;
	const lateCount = filteredAttendanceEntries.filter(
		(entry) => entry.status === "Late",
	).length;
	const earlyOutCount = filteredAttendanceEntries.filter(
		(entry) => entry.status === "Early Out",
	).length;

	const exportAttendanceCsv = () => {
		const headers = [
			"timestamp",
			"activity",
			"staffId",
			"source",
			"status",
		];
		const rows = filteredAttendanceEntries.map((entry) =>
			[
				entry.timestamp,
				entry.activity,
				entry.staffId,
				entry.source,
				entry.status,
			].map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","),
		);
		const csv = [headers.join(","), ...rows].join("\n");
		const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
		const url = URL.createObjectURL(blob);
		const anchor = document.createElement("a");
		anchor.href = url;
		anchor.download = `attendance-${attendanceDate || "all"}.csv`;
		document.body.appendChild(anchor);
		anchor.click();
		anchor.remove();
		URL.revokeObjectURL(url);
	};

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
			label: "Time In / Time Out",
			icon: History,
			content: (
				<div className="h-full overflow-auto custom-scrollbar p-6 space-y-6">
					<div className="flex flex-col gap-3 rounded-[1.5rem] border border-slate-200 bg-white p-4 shadow-[0_18px_44px_rgba(15,23,42,0.08)] lg:flex-row lg:items-center lg:justify-between">
						<div className="space-y-1">
							<div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
								Attendance Filters
							</div>
							<div className="text-sm font-bold text-slate-950">
								Focus the log to a single day or export the current view.
							</div>
						</div>
						<div className="flex flex-col gap-3 sm:flex-row sm:items-center">
							<input
								type="date"
								value={attendanceDate}
								onChange={(e) => setAttendanceDate(e.target.value)}
								className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-medium text-slate-900 outline-none transition-all focus:border-primary/30 focus:bg-white"
							/>
							<B.Button
								variant="outline"
								onClick={() => setAttendanceDate("")}
								className="h-11 px-4 text-[10px] font-black uppercase tracking-widest"
							>
								Clear Filter
							</B.Button>
							<B.Button
								variant="primary"
								onClick={exportAttendanceCsv}
								className="h-11 px-4 text-[10px] font-black uppercase tracking-widest"
							>
								Export CSV
							</B.Button>
						</div>
					</div>

					<div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
						<div className="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-[0_18px_44px_rgba(15,23,42,0.08)]">
							<div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
								Total Sessions
							</div>
							<div className="mt-2 text-2xl font-black tracking-tight text-slate-950">
								{attendanceEntries.length}
							</div>
							<div className="mt-1 text-xs font-medium text-slate-500">
								All recorded time-in and time-out events
							</div>
						</div>
						<div className="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-[0_18px_44px_rgba(15,23,42,0.08)]">
							<div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
								Time In
							</div>
							<div className="mt-2 text-2xl font-black tracking-tight text-emerald-600">
								{timeInCount}
							</div>
							<div className="mt-1 text-xs font-medium text-slate-500">
								Login events captured from the auth log
							</div>
						</div>
						<div className="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-[0_18px_44px_rgba(15,23,42,0.08)]">
							<div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
								Time Out
							</div>
							<div className="mt-2 text-2xl font-black tracking-tight text-rose-600">
								{timeOutCount}
							</div>
							<div className="mt-1 text-xs font-medium text-slate-500">
								Logout events captured from the auth log
							</div>
						</div>
						<div className="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-[0_18px_44px_rgba(15,23,42,0.08)]">
							<div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
								Late Check-ins
							</div>
							<div className="mt-2 text-2xl font-black tracking-tight text-amber-600">
								{lateCount}
							</div>
							<div className="mt-1 text-xs font-medium text-slate-500">
								Check-ins after 9:00 AM local time
							</div>
						</div>
						<div className="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-[0_18px_44px_rgba(15,23,42,0.08)]">
							<div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
								Early Outs
							</div>
							<div className="mt-2 text-2xl font-black tracking-tight text-sky-700">
								{earlyOutCount}
							</div>
							<div className="mt-1 text-xs font-medium text-slate-500">
								Logout before 5:00 PM local time
							</div>
						</div>
					</div>

					<div className="rounded-[1.75rem] border border-slate-200 bg-white shadow-[0_18px_44px_rgba(15,23,42,0.08)]">
						<div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4">
							<div>
								<h3 className="text-sm font-black uppercase tracking-[0.18em] text-slate-950">
									Attendance Summary
								</h3>
								<p className="mt-1 text-xs text-slate-500">
									Grouped by staff ID using the latest available login session data.
								</p>
							</div>
							<div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
								{attendanceSummary.length} staff
							</div>
						</div>
						<DataTable
							data={attendanceSummary}
							columns={[
								{
									header: "STAFF ID",
									accessorKey: "staffId",
									cell: ({ row }: any) => (
										<span className="font-mono text-[10px] font-black uppercase tracking-tight text-primary">
											{row.staffId}
										</span>
									),
								},
								{
									header: "FIRST TIME IN",
									accessorKey: "firstTimeIn",
									cell: ({ row }: any) => (
										<span className="text-[10px] font-bold uppercase text-mutedForeground">
											{row.firstTimeIn
												? new Date(row.firstTimeIn).toLocaleString()
												: "N/A"}
										</span>
									),
								},
								{
									header: "LAST TIME OUT",
									accessorKey: "lastTimeOut",
									cell: ({ row }: any) => (
										<span className="text-[10px] font-bold uppercase text-mutedForeground">
											{row.lastTimeOut
												? new Date(row.lastTimeOut).toLocaleString()
												: "N/A"}
										</span>
									),
								},
								{
									header: "SESSIONS",
									accessorKey: "sessionCount",
									cell: ({ row }: any) => (
										<span className="font-black text-slate-950">
											{row.sessionCount}
										</span>
									),
								},
								{
									header: "LAST EVENT",
									accessorKey: "lastEvent",
									cell: ({ row }: any) => {
										const source = filteredAttendanceEntries.find(
											(entry) => entry.staffId === row.staffId,
										);
										return (
											<span className="text-[10px] font-bold uppercase text-mutedForeground">
												{source
													? `${source.activity} · ${source.status}`
													: "N/A"}
											</span>
										);
									},
								},
								{
									header: "STATUS",
									accessorKey: "currentStatus",
									cell: ({ row }: any) => (
										<span
											className={`rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-widest ${
												row.currentStatus === "In"
													? "border border-emerald-200 bg-emerald-50 text-emerald-700"
													: "border border-slate-200 bg-slate-50 text-slate-500"
											}`}
										>
											{row.currentStatus}
										</span>
									),
								},
							]}
							className="border-none shadow-none"
						/>
					</div>

					<div className="rounded-[1.75rem] border border-slate-200 bg-white shadow-[0_18px_44px_rgba(15,23,42,0.08)]">
						<div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4">
							<div>
								<h3 className="text-sm font-black uppercase tracking-[0.18em] text-slate-950">
									Recent Time Events
								</h3>
								<p className="mt-1 text-xs text-slate-500">
									Latest activity stream for quick attendance review.
								</p>
							</div>
							<div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
								{filteredAttendanceEntries.length} entries
							</div>
						</div>
					<DataTable
						data={filteredAttendanceEntries}
						isLoading={auditLoading}
						columns={[
							{
								header: "TIME",
								accessorKey: "timestamp",
								cell: ({ row }: any) => (
									<span className="text-[10px] font-bold uppercase text-mutedForeground">
										{new Date(row.timestamp).toLocaleString()}
									</span>
								),
							},
							{
								header: "SESSION",
								accessorKey: "activity",
								cell: ({ row }: any) => (
									<span className="rounded-full border border-primary/20 bg-primary/10 px-2 py-0.5 text-[9px] font-black uppercase tracking-widest text-primary">
										{row.activity}
									</span>
								),
							},
							{
								header: "STAFF ID",
								accessorKey: "staffId",
								cell: ({ row }: any) => (
									<span className="font-mono text-[10px] font-black uppercase tracking-tight text-primary">
										{row.staffId}
									</span>
								),
							},
							{
								header: "SOURCE",
								accessorKey: "source",
								cell: ({ row }: any) => (
									<span className="text-[11px] font-black uppercase text-foreground">
										{row.source}
									</span>
								),
							},
							{
								header: "STATUS",
								accessorKey: "status",
								cell: ({ row }: any) => (
									<span
										className={`rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-widest ${
											row.status === "Late"
												? "border border-amber-200 bg-amber-50 text-amber-700"
												: row.status === "Early Out"
													? "border border-sky-200 bg-sky-50 text-sky-700"
													: "border border-slate-200 bg-slate-50 text-slate-500"
										}`}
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

		</HubPageLayout>
	);
}
