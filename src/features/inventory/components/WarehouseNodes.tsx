import { MapPin, User, CheckCircle2, XCircle, Building2, Package, Activity } from "lucide-react";
import { Warehouse } from "../../../core/types/inventory";

interface WarehouseNodesProps {
  warehouses: Warehouse[];
  loading?: boolean;
}

export default function WarehouseNodes({ warehouses, loading }: WarehouseNodesProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-64 rounded-[2.5rem] bg-slate-100 animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {warehouses.map((warehouse) => (
        <div 
          key={warehouse.warehouse_id} 
          className="group relative flex flex-col justify-between p-8 bg-white border border-slate-100 rounded-[2.5rem] shadow-sm hover:shadow-xl hover:border-blue-100 transition-all duration-500 overflow-hidden"
        >
          {/* Decorative Background Icon */}
          <div className="absolute -right-8 -top-8 p-12 opacity-[0.03] group-hover:opacity-[0.08] group-hover:scale-110 transition-all duration-700 text-slate-900">
            <Building2 size={160} />
          </div>

          <div className="relative z-10">
            <div className="flex items-start justify-between mb-6">
              <div className="h-14 w-14 flex items-center justify-center rounded-2xl bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors duration-500">
                <Building2 size={28} />
              </div>
              <div className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                warehouse.is_active 
                  ? "bg-emerald-50 text-emerald-600 border border-emerald-100" 
                  : "bg-rose-50 text-rose-600 border border-rose-100"
              }`}>
                <Activity size={12} className={warehouse.is_active ? "animate-pulse" : ""} />
                {warehouse.is_active ? "Operational" : "Offline"}
              </div>
            </div>

            <div>
              <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight mb-2 group-hover:text-blue-600 transition-colors">
                {warehouse.warehouse_name}
              </h3>
              <div className="flex items-center gap-2 text-slate-500 mb-6">
                <MapPin size={14} className="shrink-0" />
                <span className="text-xs font-bold leading-relaxed">{warehouse.location_address}</span>
              </div>
            </div>
          </div>

          <div className="relative z-10 pt-6 border-t border-slate-50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-slate-50 text-slate-400">
                <User size={18} />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.1em] text-slate-400">Warehouse Manager</p>
                <p className="text-xs font-black text-slate-700">{warehouse.manager_id || "Unassigned"}</p>
              </div>
            </div>
            
            <button className="h-10 px-4 rounded-xl bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest hover:bg-blue-600 transition-colors">
              Manage Warehouse
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
