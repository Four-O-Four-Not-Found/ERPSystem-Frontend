import { TrendingUp, Clock, Mail, Phone, Package, ExternalLink } from "lucide-react";

interface SupplierDetailsProps {
  supplier: any;
  performance: any;
  linkedProductsCount: number;
}

export default function SupplierDetails({
  supplier,
  performance,
  linkedProductsCount,
}: SupplierDetailsProps) {
  if (!supplier) return null;

  return (
    <div className="space-y-8">
      <div className="group relative overflow-hidden rounded-[2.5rem] border border-slate-200 bg-white p-10 shadow-sm transition-all hover:border-blue-400">
        <div className="relative z-10 flex items-start justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
                <span className={`rounded-full px-4 py-1 text-[10px] font-black uppercase tracking-[0.2em] shadow-sm ${
                    supplier.status === 'active' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-slate-100 text-slate-400'
                }`}>
                    {supplier.status} Partner
                </span>
            </div>
            <h2 className="text-4xl font-black text-slate-900 tracking-tighter leading-none">{supplier.supplier_name}</h2>
            <div className="flex items-center gap-2 font-mono text-xs font-black text-slate-400 uppercase tracking-widest">
                UID-{supplier.supplier_id}
            </div>
          </div>
          <button className="flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-100 text-slate-300 transition-colors hover:bg-blue-50 hover:text-blue-600">
            <ExternalLink size={24} />
          </button>
        </div>

        <div className="relative z-10 mt-10 grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="space-y-1.5 border-l-2 border-slate-100 pl-4">
            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400">
                <Mail size={12} />
                Contact Email
            </div>
            <div className="text-sm font-bold text-slate-900 break-all">{supplier.email}</div>
          </div>
          <div className="space-y-1.5 border-l-2 border-slate-100 pl-4">
            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400">
                <Phone size={12} />
                Support Line
            </div>
            <div className="text-sm font-bold text-slate-900">{supplier.phone_number}</div>
          </div>
          <div className="space-y-1.5 border-l-2 border-slate-100 pl-4">
            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400">
                <Package size={12} />
                Specialization
            </div>
            <div className="text-sm font-bold text-slate-900">{supplier.categories}</div>
          </div>
          <div className="space-y-1.5 border-l-2 border-slate-100 pl-4">
            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400">
                <TrendingUp size={12} />
                Linked Assets
            </div>
            <div className="text-sm font-bold text-slate-900">{linkedProductsCount} SKUs</div>
          </div>
        </div>
        
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-slate-50 opacity-20" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="group rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm transition-all hover:border-blue-400">
          <div className="flex items-start justify-between mb-2">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1">Response Latency</p>
              <h4 className="text-3xl font-black text-slate-900">{performance?.lead_time ?? 0} <span className="text-sm text-slate-400">Days</span></h4>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 transition-colors group-hover:bg-blue-600 group-hover:text-white">
              <Clock size={24} />
            </div>
          </div>
          <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-50">
            <div className={`h-full bg-blue-500 transition-all duration-1000`} style={{ width: `${Math.min(100, (performance?.lead_time || 0) * 10)}%` }} />
          </div>
        </div>

        <div className="group rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm transition-all hover:border-emerald-400">
          <div className="flex items-start justify-between mb-2">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1">Consistency Score</p>
              <h4 className="text-3xl font-black text-slate-900">{performance?.on_time_delivery ?? 0}%</h4>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 transition-colors group-hover:bg-emerald-600 group-hover:text-white">
              <TrendingUp size={24} />
            </div>
          </div>
          <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-50">
            <div className={`h-full bg-emerald-500 transition-all duration-1000`} style={{ width: `${performance?.on_time_delivery ?? 0}%` }} />
          </div>
        </div>
      </div>
    </div>
  );
}
