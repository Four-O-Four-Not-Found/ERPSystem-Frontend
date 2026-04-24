import { useState, useMemo } from "react";
import {
	Pencil,
	Trash2,
	UserX,
	UserCog,
	Search,
	ArrowUpDown,
	Plus,
	UserPlus,
	FileUp,
	RotateCcw,
} from "lucide-react";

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
}: UsersTableProps & { onAdd: () => void; onImport: () => void }) {
	const [searchTerm, setSearchTerm] = useState("");
	const [sortConfig, setSortConfig] = useState<{
		key: string;
		direction: "asc" | "desc";
	} | null>(null);
	const [roleFilter, setRoleFilter] = useState("all");

	const handleSort = (key: string) => {
		let direction: "asc" | "desc" = "asc";
		if (
			sortConfig &&
			sortConfig.key === key &&
			sortConfig.direction === "asc"
		) {
			direction = "desc";
		}
		setSortConfig({ key, direction });
	};

	const processedUsers = useMemo(() => {
		let filtered = users.filter(
			(u) =>
				u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
				u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
				u.id.toLowerCase().includes(searchTerm.toLowerCase()),
		);

		if (roleFilter !== "all") {
			filtered = filtered.filter(
				(u) =>
					u.roleKey === roleFilter ||
					(roleFilter === "logistics" && u.roleKey === "driver"),
			);
		}

		if (sortConfig) {
			filtered.sort((a: any, b: any) => {
				const aValue = a[sortConfig.key];
				const bValue = b[sortConfig.key];
				if (aValue < bValue) return sortConfig.direction === "asc" ? -1 : 1;
				if (aValue > bValue) return sortConfig.direction === "asc" ? 1 : -1;
				return 0;
			});
		}
		return filtered;
	}, [users, searchTerm, roleFilter, sortConfig]);

	return (
		<div className="flex-1 flex flex-col min-h-0 bg-white overflow-hidden">
			{/* Compact Header */}
			<div className="border-b border-slate-100 px-4 py-2 flex items-center justify-between gap-3 bg-slate-50/30 shrink-0">
				<div className="flex items-center gap-3 flex-1 min-w-0">
					<div className="relative flex-1 max-w-xs">
						<Search
							size={12}
							className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
						/>
						<input
							type="text"
							placeholder="Search personnel..."
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
							className="pl-9 pr-3 h-8 rounded-lg border border-slate-200 bg-white text-[10px] font-bold text-slate-900 outline-none focus:border-blue-400 transition-all w-full"
						/>
					</div>

					<div className="flex items-center gap-2">
						<select
							value={roleFilter}
							onChange={(e) => setRoleFilter(e.target.value)}
							className="px-3 h-8 rounded-lg border border-slate-200 bg-white text-[10px] font-black uppercase tracking-widest text-slate-600 outline-none focus:border-blue-400 cursor-pointer appearance-none"
						>
							<option value="all">ALL ROLES</option>
							<option value="admin">ADMINS</option>
							<option value="inventory_manager">MANAGERS</option>
							<option value="logistics">DRIVERS</option>
							<option value="cashier">CASHIERS</option>
						</select>

						<select
							onChange={(e) => {
								const [key, direction] = e.target.value.split(":");
								setSortConfig({ key, direction: direction as any });
							}}
							className="px-3 h-8 rounded-lg border border-slate-200 bg-white text-[10px] font-black uppercase tracking-widest text-slate-600 outline-none focus:border-blue-400 cursor-pointer appearance-none"
						>
							<option value="name:asc">SORT: A-Z</option>
							<option value="name:desc">SORT: Z-A</option>
							<option value="role:asc">SORT: ROLE</option>
							<option value="status:asc">SORT: STATUS</option>
						</select>
					</div>
				</div>

				<div className="flex items-center gap-1 border-l border-slate-200 pl-3">
					<button
						onClick={() => {
							setSearchTerm("");
							setRoleFilter("all");
							setSortConfig(null);
						}}
						className="flex items-center justify-center h-8 w-8 rounded-lg bg-white border border-slate-200 text-slate-400 hover:text-blue-600 hover:border-blue-200 transition-all"
						title="Reset Filters"
					>
						<RotateCcw size={14} />
					</button>
					<button
						onClick={onImport}
						className="flex items-center justify-center h-8 w-8 rounded-lg bg-white border border-slate-200 text-slate-400 hover:text-blue-600 hover:border-blue-200 transition-all"
						title="Import CSV"
					>
						<FileUp size={14} />
					</button>
					<button
						onClick={onAdd}
						className="flex items-center justify-center h-8 w-8 rounded-lg bg-blue-600 text-white shadow-sm hover:bg-blue-700 active:scale-95 transition-all"
						title="Add Staff"
					>
						<UserPlus size={14} />
					</button>
				</div>
			</div>

			<div className="flex-1 overflow-auto scrollbar-thin scrollbar-thumb-slate-200">
				<table className="min-w-full border-separate border-spacing-0">
					<thead className="sticky top-0 z-20 bg-slate-50/95 backdrop-blur-sm shadow-[0_1px_0_0_rgba(226,232,240,1)]">
						<tr className="text-left">
							{[
								{ label: "Identity", key: "name" },
								{ label: "Email", key: "email" },
								{ label: "Role", key: "role" },
								{ label: "Status", key: "status" },
							].map((col) => (
								<th key={col.key} className="px-5 py-3">
									<button
										onClick={() => handleSort(col.key)}
										className="group flex items-center gap-1 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-slate-900 transition-colors"
									>
										{col.label}
										<ArrowUpDown
											size={12}
											className={`transition-opacity ${sortConfig?.key === col.key ? "opacity-100" : "opacity-30 group-hover:opacity-60"}`}
										/>
									</button>
								</th>
							))}
						</tr>
					</thead>
					<tbody className="divide-y divide-slate-100">
						{isLoading ? (
							<tr>
								<td colSpan={4} className="px-5 py-14 text-center">
									<div className="flex flex-col items-center gap-3">
										<div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />
										<span className="text-sm font-bold text-slate-400 uppercase tracking-widest">
											Fetching Staff...
										</span>
									</div>
								</td>
							</tr>
						) : processedUsers.length === 0 ? (
							<tr>
								<td
									colSpan={4}
									className="px-5 py-14 text-center text-sm font-bold text-slate-400 uppercase tracking-widest"
								>
									No personnel found.
								</td>
							</tr>
						) : (
							processedUsers.map((user: any) => {
								const isActive = user.status === "Active";

								return (
									<tr
										key={user.id}
										onClick={() => onSelect(user)}
										className="group transition-colors hover:bg-slate-50/50 cursor-pointer"
									>
										<td className="px-5 py-3.5">
											<div className="font-black text-slate-900 group-hover:text-blue-600 transition-colors">
												{user.name}
											</div>
											<div className="font-mono text-[10px] font-black text-slate-400 uppercase tracking-tighter mt-0.5">
												{user.id}
											</div>
										</td>
										<td className="px-5 py-3.5 text-sm font-bold text-slate-600">
											{user.email}
										</td>
										<td className="px-5 py-3.5">
											<span className="inline-flex rounded-lg bg-slate-100 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-slate-700">
												{user.role}
											</span>
										</td>
										<td className="px-5 py-3.5">
											<span
												className={`inline-flex rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-widest ${isActive ? "bg-emerald-50 text-emerald-600 border border-emerald-100" : "bg-slate-100 text-slate-400 border border-slate-200"}`}
											>
												{user.status}
											</span>
										</td>
									</tr>
								);
							})
						)}
					</tbody>
				</table>
			</div>
		</div>
	);
}
