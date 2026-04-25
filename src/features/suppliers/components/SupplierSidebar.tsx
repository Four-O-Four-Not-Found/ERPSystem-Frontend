import {
	faMagnifyingGlass,
	faClock,
	faPlus,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import { SupplierSidebarProps } from "./SupplierSidebar.types";

export default function SupplierSidebar({
  suppliers,
  selectedSupplierId,
  onSelectSupplier,
  searchQuery,
  onSearchChange,
  getLeadTime,
  onAddSupplier,
}: SupplierSidebarProps & { onAddSupplier: () => void }) {
  return (
    <div className="flex h-full flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className="group relative flex-1">
          <FontAwesomeIcon icon={faMagnifyingGlass} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" style={{ fontSize: "18px" }} />
          <input 
            type="text" 
            placeholder="Search partners..." 
            value={searchQuery} 
            onChange={(e) => onSearchChange(e.target.value)} 
            className="w-full rounded-2xl border border-slate-200 bg-white py-3.5 pl-12 pr-4 text-sm font-bold outline-none transition-all focus:border-blue-400 focus:ring-4 focus:ring-blue-400/5 placeholder:text-slate-300" 
          />
        </div>
        <button 
          onClick={onAddSupplier}
          className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-white shadow-lg active:scale-95 transition-all"
        >
          <FontAwesomeIcon icon={faPlus} style={{ fontSize: "20px" }} />
        </button>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto pr-2 custom-scrollbar">
        {suppliers.map((supplier) => {
          const sid = supplier.supplierId || supplier.supplier_id;
          const isActive = selectedSupplierId === sid;
          const isLive = supplier.status === "active";
          
          return (
            <button 
              key={sid} 
              onClick={() => onSelectSupplier(sid)} 
              className={`w-full rounded-[2rem] border p-5 text-left transition-all ${
                isActive 
                  ? "border-blue-400 bg-blue-50/50 shadow-lg shadow-blue-900/5 ring-4 ring-blue-400/5" 
                  : "border-slate-100 bg-white hover:border-slate-300 hover:bg-slate-50/50"
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1 overflow-hidden">
                  <div className={`text-sm font-black truncate transition-colors ${isActive ? 'text-blue-900' : 'text-slate-900'}`}>
                    {supplier.supplierName || supplier.supplier_name}
                  </div>
                  <div className="mt-0.5 text-[10px] font-black uppercase tracking-tighter text-slate-400">
                    ID-{sid}
                  </div>
                </div>
                <div className={`h-2 w-2 rounded-full ${isLive ? 'bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.5)]' : 'bg-slate-300'}`} />
              </div>
              <div className="flex items-center gap-4 border-t border-slate-100/50 pt-4">
                <div className="flex items-center gap-1.5 rounded-full bg-slate-50 px-2.5 py-1">
                  <FontAwesomeIcon icon={faClock} style={{ fontSize: "12px" }} className="text-slate-400" />
                  <span className="text-[10px] font-black text-slate-700">{getLeadTime(sid)}D LEAD</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
