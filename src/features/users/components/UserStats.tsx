interface UserStatsProps {
  stats: {
    total: number;
    active: number;
    inactive: number;
  };
}

export default function UserStats({ stats }: UserStatsProps) {
  return (
    <div className="flex gap-4 h-full">
      <div className="flex-1 group relative overflow-hidden rounded-[1.5rem] border border-emerald-100 bg-emerald-50/50 p-4 transition-all hover:bg-white hover:border-emerald-400 hover:shadow-xl hover:shadow-emerald-900/5">
        <p className="text-[9px] font-black uppercase tracking-[0.2em] text-emerald-600/60 font-mono">Total Registry</p>
        <p className="mt-1 text-3xl font-black text-slate-900">{stats.total}</p>
        <div className="absolute -bottom-4 -right-4 h-16 w-16 rounded-full bg-emerald-100/50 opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>
      <div className="flex-1 group relative overflow-hidden rounded-[1.5rem] border border-sky-100 bg-sky-50/50 p-4 transition-all hover:bg-white hover:border-sky-400 hover:shadow-xl hover:shadow-sky-900/5">
        <p className="text-[9px] font-black uppercase tracking-[0.2em] text-sky-600/60 font-mono">Active Workforce</p>
        <p className="mt-1 text-3xl font-black text-slate-900">{stats.active}</p>
        <div className="absolute -bottom-4 -right-4 h-16 w-16 rounded-full bg-sky-100/50 opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>
    </div>
  );
}
