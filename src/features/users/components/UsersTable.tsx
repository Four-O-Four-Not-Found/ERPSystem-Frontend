import { useState, useMemo } from "react";
import {
	faUserPlus,
	faFileImport,
	faRotateLeft,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { DataTable } from "../../../app/components/ui/DataTable";
import { Badge } from "../../../core/styles/Surfaces.styles";
import * as B from "../../../core/styles/BaseComponents.styles";
import { cn } from "../../../app/components/ui/utils";
import { UsersTableProps } from "./UsersTable.types";

export default function UsersTable({
	users,
	isLoading,
	onEdit,
	onStatusToggle,
	onDelete,
	onAdd,
	onImport,
	onSelect,
	currentPage,
	onPageChange,
	pageSize,
	onPageSizeChange,
	totalPages,
	searchTerm,
	onSearchChange,
}: UsersTableProps & { onAdd: () => void; onImport: () => void }) {
	const [roleFilter, setRoleFilter] = useState("all");

	const processedUsers = useMemo(() => {
		let filtered = users;

		if (roleFilter !== "all") {
			filtered = filtered.filter(
				(u) =>
					u.roleKey === roleFilter ||
					(roleFilter === "logistics" && u.roleKey === "driver"),
			);
		}
		return filtered;
	}, [users, roleFilter]);

	const columns = [
		{
			header: "Identity",
			accessorKey: "name",
			sortable: true,
			tooltip: "Unique system identifier and employee name.",
			cell: ({ row }: any) => (
				<div className="flex flex-col">
					<span className="font-black text-slate-900 group-hover:text-blue-600 transition-colors">
						{row.username}
					</span>
					<span className="font-mono text-[9px] font-black text-slate-400 uppercase tracking-tighter">
						{row.name}
					</span>
				</div>
			),
		},
		{
			header: "Email",
			accessorKey: "email",
			sortable: true,
			responsiveHidden: true,
			tooltip: "Primary contact address for system dispatches.",
			cell: ({ row }: any) => (
				<span className="text-[11px] font-bold text-slate-600">
					{row.email}
				</span>
			),
		},
		{
			header: "Role",
			accessorKey: "role",
			sortable: true,
			tooltip: "Security clearance level and system permissions.",
			cell: ({ row }: any) => (
				<Badge
					variant="info"
					className="text-[9px] font-black uppercase tracking-widest px-2 py-0.5"
				>
					{row.role}
				</Badge>
			),
		},
		{
			header: "Status",
			accessorKey: "status",
			sortable: true,
			tooltip: "Current account standing and operational eligibility.",
			cell: ({ row }: any) => (
				<Badge
					variant={row.status === "Active" ? "success" : "info"}
					className={cn(
						"text-[9px] font-black uppercase tracking-widest px-2 py-0.5",
						row.status !== "Active" && "opacity-50",
					)}
				>
					{row.status}
				</Badge>
			),
		},
	];

	return (
		<DataTable
			data={processedUsers}
			columns={columns}
			isLoading={isLoading}
			searchQuery={searchTerm}
			onSearchChange={onSearchChange}
			searchPlaceholder="Search..."
			onRowClick={onSelect}
			currentPage={currentPage}
			onPageChange={onPageChange}
			pageSize={pageSize}
			onPageSizeChange={onPageSizeChange}
			totalPages={totalPages}
			filterActions={
				<div className="flex items-center gap-2">
					<select
						value={roleFilter}
						onChange={(e) => setRoleFilter(e.target.value)}
						className="h-9 px-3 rounded-xl border border-slate-200 bg-white text-[10px] font-black uppercase tracking-widest text-slate-600 outline-none focus:border-blue-400 cursor-pointer appearance-none"
					>
						<option value="all">ALL</option>
						<option value="admin">ADMINS</option>
						<option value="inventory_manager">MANAGERS</option>
						<option value="logistics">DRIVERS</option>
						<option value="cashier">CASHIERS</option>
					</select>
				</div>
			}
			rightActions={
				<div className="flex items-center gap-1.5">
					<B.Button
						variant="secondary"
						size="sm"
						onClick={() => {
							onSearchChange?.("");
							setRoleFilter("all");
						}}
						className="h-9 w-9 p-0"
						title="Reset"
					>
						<FontAwesomeIcon icon={faRotateLeft} style={{ fontSize: "14px" }} />
					</B.Button>
					<B.Button
						variant="secondary"
						size="sm"
						onClick={onImport}
						className="h-9 w-9 p-0"
						title="Import"
					>
						<FontAwesomeIcon icon={faFileImport} style={{ fontSize: "14px" }} />
					</B.Button>
					<B.Button
						variant="primary"
						size="sm"
						onClick={onAdd}
						className="h-9 px-4 gap-2 text-[10px] font-black uppercase tracking-widest"
					>
						<FontAwesomeIcon icon={faUserPlus} style={{ fontSize: "14px" }} />
						Add
					</B.Button>
				</div>
			}
			className="border-none shadow-none"
		/>
	);
}
