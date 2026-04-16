interface UserStatsProps {
  stats: {
    total: number;
    active: number;
    inactive: number;
  };
}

export default function UserStats({ stats }: UserStatsProps) {
  return (
    <div className="grid gap-6 sm:grid-cols-3">
      <div className="group relative overflow-hidden rounded-[2rem] border border-emerald-100 bg-emerald-50/50 p-6 transition-all hover:bg-white hover:border-emerald-400 hover:shadow-xl hover:shadow-emerald-900/5">
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600/60">Total Staff</p>
        <p className="mt-2 text-4xl font-black text-slate-900">{stats.total}</p>
        <div className="absolute -bottom-4 -right-4 h-24 w-24 rounded-full bg-emerald-100/50 opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>
      <div className="group relative overflow-hidden rounded-[2rem] border border-sky-100 bg-sky-50/50 p-6 transition-all hover:bg-white hover:border-sky-400 hover:shadow-xl hover:shadow-sky-900/5">
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-sky-600/60">Active Sessions</p>
        <p className="mt-2 text-4xl font-black text-slate-900">{stats.active}</p>
        <div className="absolute -bottom-4 -right-4 h-24 w-24 rounded-full bg-sky-100/50 opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>
      <div className="group relative overflow-hidden rounded-[2rem] border border-amber-100 bg-amber-50/50 p-6 transition-all hover:bg-white hover:border-amber-400 hover:shadow-xl hover:shadow-amber-900/5">
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-600/60">Currently Inactive</p>
        <p className="mt-2 text-4xl font-black text-slate-900">{stats.inactive}</p>
        <div className="absolute -bottom-4 -right-4 h-24 w-24 rounded-full bg-amber-100/50 opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>
    </div>
  );
}
