import { useState, useMemo } from "react";
import { Pencil, Trash2, UserX, UserCog, Search, ArrowUpDown, Plus, MoreVertical } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/app/components/ui/dropdown-menu";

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
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: "asc" | "desc" } | null>(null);

  const handleSort = (key: string) => {
    let direction: "asc" | "desc" = "asc";
    if (sortConfig && sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const [roleFilter, setRoleFilter] = useState("all");

  const processedUsers = useMemo(() => {
    let filtered = users.filter((u) => 
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.id.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (roleFilter !== "all") {
      filtered = filtered.filter(u => 
        u.roleKey === roleFilter || 
        (roleFilter === "logistics" && u.roleKey === "driver")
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
    <div className="flex-1 flex flex-col min-h-0 rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden border-t-4 border-t-blue-600">
      <div className="border-b border-slate-100 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50">
        <div className="flex items-center gap-3 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text"
              placeholder="Filter by name, email, or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-3 py-2 rounded-lg border border-slate-200 bg-white text-[11px] font-bold text-slate-900 outline-none focus:border-blue-400 transition-all w-full"
            />
          </div>
          
          <div className="flex items-center gap-2">
            <select 
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-[11px] font-black uppercase tracking-widest text-slate-600 outline-none focus:border-blue-400 cursor-pointer"
            >
              <option value="all">Every Role</option>
              <option value="admin">Admins</option>
              <option value="inventory_manager">Managers</option>
              <option value="logistics">Drivers</option>
              <option value="cashier">Cashiers</option>
            </select>

            <select 
              onChange={(e) => {
                const [key, direction] = e.target.value.split(":");
                setSortConfig({ key, direction: direction as any });
              }}
              className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-[11px] font-black uppercase tracking-widest text-slate-600 outline-none focus:border-blue-400 cursor-pointer"
            >
              <option value="name:asc">Sort: A-Z</option>
              <option value="name:desc">Sort: Z-A</option>
              <option value="role:asc">Sort: Role</option>
              <option value="status:asc">Sort: Status</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2">
            <button 
                onClick={onImport}
                className="flex items-center justify-center p-2 rounded-lg bg-white border border-slate-200 text-slate-400 hover:text-blue-600 hover:border-blue-200 transition-all h-9 w-9"
                title="Import CSV"
            >
                <Plus size={14} className="rotate-45" />
            </button>
            <button 
                onClick={onAdd}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-white text-[11px] font-black uppercase tracking-widest shadow-lg shadow-slate-100 active:scale-95 transition-all h-9 whitespace-nowrap"
            >
                <Plus size={14} />
                Add Staff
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
                { label: "Status", key: "status" }
              ].map((col) => (
                <th key={col.key} className="px-5 py-3">
                  <button 
                    onClick={() => handleSort(col.key)}
                    className="group flex items-center gap-1 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-slate-900 transition-colors"
                  >
                    {col.label}
                    <ArrowUpDown size={12} className={`transition-opacity ${sortConfig?.key === col.key ? "opacity-100" : "opacity-30 group-hover:opacity-60"}`} />
                  </button>
                </th>
              ))}
              <th className="sticky right-0 z-20 bg-slate-50/95 px-5 py-3 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr>
                <td colSpan={5} className="px-5 py-14 text-center">
                  <div className="flex flex-col items-center gap-3">
                    <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />
                    <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">Fetching Staff...</span>
                  </div>
                </td>
              </tr>
            ) : processedUsers.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-14 text-center text-sm font-bold text-slate-400 uppercase tracking-widest">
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
                      <div className="font-black text-slate-900 group-hover:text-blue-600 transition-colors">{user.name}</div>
                      <div className="font-mono text-[10px] font-black text-slate-400 uppercase tracking-tighter mt-0.5">{user.id}</div>
                    </td>
                    <td className="px-5 py-3.5 text-sm font-bold text-slate-600">{user.email}</td>
                    <td className="px-5 py-3.5">
                        <span className="inline-flex rounded-lg bg-slate-100 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-slate-700">
                            {user.role}
                        </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-widest ${isActive ? "bg-emerald-50 text-emerald-600 border border-emerald-100" : "bg-slate-100 text-slate-400 border border-slate-200"}`}>
                        {user.status}
                      </span>
                    </td>
                    <td className="sticky right-0 z-10 bg-card px-5 py-3.5">
                      <div className="flex justify-end">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button
                              type="button"
                              onClick={(e) => e.stopPropagation()}
                              className="p-1.5 rounded-md text-slate-400 hover:text-blue-600 hover:bg-slate-100 transition-colors"
                              aria-label="Row actions"
                            >
                              <MoreVertical size={16} />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="min-w-40">
                            <DropdownMenuItem
                              onSelect={(e) => {
                                e.preventDefault();
                                onEdit(user);
                              }}
                            >
                              <Pencil className="size-4" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onSelect={(e) => {
                                e.preventDefault();
                                onStatusToggle(user);
                              }}
                            >
                              {isActive ? <UserX className="size-4" /> : <UserCog className="size-4" />}
                              {isActive ? "Deactivate" : "Activate"}
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              variant="destructive"
                              onSelect={(e) => {
                                e.preventDefault();
                                onDelete(user);
                              }}
                            >
                              <Trash2 className="size-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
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
