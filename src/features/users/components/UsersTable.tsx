import { Pencil, Trash2, UserX, UserCog } from "lucide-react";
import { Staff } from "../../../core/types/auth";

interface UsersTableProps {
  users: any[];
  isLoading: boolean;
  onEdit: (user: any) => void;
  onStatusToggle: (user: any) => void;
  onDelete: (user: any) => void;
}

export default function UsersTable({
  users,
  isLoading,
  onEdit,
  onStatusToggle,
  onDelete,
}: UsersTableProps) {
  return (
    <div className="overflow-hidden rounded-[2.5rem] border border-slate-200 bg-white shadow-sm transition-all hover:border-blue-400">
      <div className="border-b border-slate-100 p-8 bg-slate-50/30">
        <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">Staff Directory</h2>
        <p className="text-sm font-medium text-slate-500">Search and manage system access for all personnel.</p>
      </div>

      <div className="max-h-[60vh] overflow-auto scrollbar-thin scrollbar-thumb-slate-200">
        <table className="min-w-full border-separate border-spacing-0">
          <thead className="sticky top-0 z-20 bg-slate-50/95 backdrop-blur-sm shadow-[0_1px_0_0_rgba(226,232,240,1)]">
            <tr className="text-left">
              <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Identity</th>
              <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Email</th>
              <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Phone</th>
              <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Role</th>
              <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Status</th>
              <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr>
                <td colSpan={6} className="px-8 py-20 text-center">
                  <div className="flex flex-col items-center gap-3">
                    <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />
                    <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">Fetching Staff...</span>
                  </div>
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-8 py-20 text-center text-sm font-bold text-slate-400 uppercase tracking-widest">
                  No personnel found in directory.
                </td>
              </tr>
            ) : (
              users.map((user) => {
                const isActive = user.status === "Active";
                
                return (
                  <tr key={user.id} className="group transition-colors hover:bg-slate-50/50">
                    <td className="px-8 py-5">
                      <div className="font-black text-slate-900 group-hover:text-blue-600 transition-colors">{user.name}</div>
                      <div className="font-mono text-[10px] font-black text-slate-400 uppercase tracking-tighter mt-0.5">{user.id}</div>
                    </td>
                    <td className="px-8 py-5 text-sm font-bold text-slate-600">{user.email}</td>
                    <td className="px-8 py-5 text-sm font-bold text-slate-600">{user.phone || "-"}</td>
                    <td className="px-8 py-5">
                        <span className="inline-flex rounded-xl bg-slate-100 px-3 py-1.5 text-[11px] font-black uppercase tracking-wider text-slate-700">
                            {user.role}
                        </span>
                    </td>
                    <td className="px-8 py-5">
                      <span className={`inline-flex rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-widest ${isActive ? "bg-emerald-50 text-emerald-600 border border-emerald-100" : "bg-slate-100 text-slate-400 border border-slate-200"}`}>
                        {user.status}
                      </span>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex gap-2">
                        <button
                          onClick={() => onEdit(user)}
                          className="flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-400 transition-all hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 active:scale-95"
                        >
                          <Pencil size={18} />
                        </button>
                        <button
                          onClick={() => onStatusToggle(user)}
                          className={`flex h-10 w-10 items-center justify-center rounded-2xl transition-all active:scale-95 ${isActive ? "bg-slate-100 text-slate-400 hover:bg-amber-50 hover:text-amber-600" : "bg-emerald-600 text-white shadow-lg shadow-emerald-200 hover:bg-emerald-700"}`}
                        >
                          {isActive ? <UserX size={18} /> : <UserCog size={18} />}
                        </button>
                        <button
                          onClick={() => onDelete(user)}
                          className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-50 text-rose-400 transition-all hover:bg-rose-600 hover:text-white shadow-sm hover:shadow-rose-200 active:scale-95"
                        >
                          <Trash2 size={18} />
                        </button>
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
