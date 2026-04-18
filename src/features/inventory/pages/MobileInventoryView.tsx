import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  RotateCcw, 
  Package, 
  ArrowLeft,
  ChevronRight,
  ShieldCheck,
  AlertTriangle,
  History,
  X,
  Check,
  ArrowRightLeft,
  ClipboardCheck,
  PackagePlus
} from "lucide-react";
import * as B from "../../../core/styles/BaseComponents.styles";
import DeviceGuard from "../../../app/components/layout/DeviceGuard";
import { WarehouseCardSkeleton } from "../../../app/components/ui/SkeletonLoaders";
import FloatingActionButton from "../../../app/components/ui/FloatingActionButton";
import { cn } from "../../../app/components/ui/utils";

interface InventoryItem {
  id: number;
  name: string;
  sku: string;
  quantity: number;
  status: 'healthy' | 'low' | 'out';
  lastAudit: string;
}

export default function MobileInventoryView() {
  const [view, setView] = useState<'list' | 'actions' | 'catalog'>('list');
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<InventoryItem[]>([]);

  useEffect(() => {
    // Simulate loading inventory
    const timer = setTimeout(() => {
      setItems([
        { id: 1, name: "Industrial Pipe Fitting 20mm", sku: "PIPE-20-FE", quantity: 840, status: 'healthy', lastAudit: "2h ago" },
        { id: 2, name: "Galvanized Steel Bolt M12", sku: "BOLT-M12-GS", quantity: 12, status: 'low', lastAudit: "4h ago" },
        { id: 3, name: "Heavy Duty Caster Wheel", sku: "WHEEL-HD-01", quantity: 0, status: 'out', lastAudit: "1d ago" },
        { id: 4, name: "Welding Rods E6013", sku: "ROD-6013-5KG", quantity: 45, status: 'healthy', lastAudit: "3h ago" },
      ]);
      setLoading(false);
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  const renderActiveInventory = () => (
    <div className="flex-1 p-6 space-y-4">
      <div className="flex items-center justify-between mb-4">
         <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Current Stock Levels</span>
         <History size={16} className="text-slate-400" />
      </div>
      {loading ? (
         <WarehouseCardSkeleton />
      ) : (
        items.filter(i => i.name.toLowerCase().includes(search.toLowerCase())).map((item) => (
          <div key={item.id} className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm active:scale-[0.98] transition-all">
            <div className="flex justify-between items-start mb-3">
               <div className="min-w-0 pr-4">
                  <h3 className="text-xs font-black text-slate-900 leading-tight uppercase truncate">{item.name}</h3>
                  <p className="text-[9px] font-bold text-slate-400 mt-1 uppercase tracking-widest">{item.sku}</p>
               </div>
               <div className={cn(
                  "h-8 w-8 rounded-xl flex items-center justify-center shrink-0",
                  item.status === 'healthy' ? 'bg-emerald-50 text-emerald-600' : 
                  item.status === 'low' ? 'bg-amber-50 text-amber-600' : 'bg-rose-50 text-rose-600'
               )}>
                  {item.status === 'healthy' ? <Check size={16} /> : <AlertTriangle size={16} />}
               </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                <div className="flex flex-col">
                   <span className="text-[8px] font-black uppercase tracking-widest text-slate-400 mb-0.5">Quantity</span>
                   <span className="text-xl font-black text-slate-900 tracking-tighter">{item.quantity} units</span>
                </div>
                <button className="flex items-center gap-1 text-[9px] font-black text-blue-600 uppercase tracking-widest">
                   Adjust <ChevronRight size={14} />
                </button>
            </div>
          </div>
        ))
      )}
    </div>
  );

  const renderOperationsMenu = () => (
    <div className="flex-1 p-6 flex flex-col gap-4">
       <div className="mb-4">
          <h2 className="text-xl font-black text-slate-900 uppercase tracking-tighter">Inventory Ops</h2>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Select a task to begin</p>
       </div>
       
       <button 
         onClick={() => setView('catalog')}
         className="w-full bg-blue-600 p-6 rounded-[2rem] flex items-center justify-between text-white shadow-xl shadow-blue-900/20 active:scale-95 transition-all"
       >
          <div className="flex items-center gap-4">
             <div className="h-12 w-12 bg-white/20 rounded-2xl flex items-center justify-center">
                <PackagePlus size={24} />
             </div>
             <div className="text-left">
                <p className="font-black text-sm uppercase tracking-widest">Restock Items</p>
                <p className="text-[10px] opacity-70 font-bold uppercase">Add stock from P.O.</p>
             </div>
          </div>
          <ChevronRight size={20} />
       </button>

       <button className="w-full bg-white p-6 rounded-[2rem] border border-slate-100 flex items-center justify-between text-slate-900 shadow-sm active:scale-95 transition-all">
          <div className="flex items-center gap-4">
             <div className="h-12 w-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-600">
                <ArrowRightLeft size={24} />
             </div>
             <div className="text-left">
                <p className="font-black text-sm uppercase tracking-widest">Stock Transfer</p>
                <p className="text-[10px] text-slate-400 font-bold uppercase">Move between nodes</p>
             </div>
          </div>
          <ChevronRight size={20} />
       </button>

       <button className="w-full bg-white p-6 rounded-[2rem] border border-slate-100 flex items-center justify-between text-slate-900 shadow-sm active:scale-95 transition-all">
          <div className="flex items-center gap-4">
             <div className="h-12 w-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-600">
                <ClipboardCheck size={24} />
             </div>
             <div className="text-left">
                <p className="font-black text-sm uppercase tracking-widest">Manual Audit</p>
                <p className="text-[10px] text-slate-400 font-bold uppercase">Verify physical stock</p>
             </div>
          </div>
          <ChevronRight size={20} />
       </button>
    </div>
  );

  return (
    <DeviceGuard allowed="mobile">
      <div className="min-h-screen bg-slate-50 flex flex-col pb-20">
        {/* Mobile Header */}
        <div className="bg-white p-6 pt-12 pb-8 border-b border-slate-100 sticky top-0 z-50">
           <div className="flex items-center justify-between mb-6">
               <div className="flex items-center gap-3">
                  {view !== 'list' && (
                    <button onClick={() => setView('list')} className="p-2 -ml-2">
                       <ArrowLeft size={20} className="text-slate-900" />
                    </button>
                  )}
                  <h1 className="text-2xl font-black text-slate-900 tracking-tighter uppercase line-clamp-1">
                    {view === 'list' ? 'Floor Inventory' : view === 'actions' ? 'Operations' : 'Catalog Select'}
                  </h1>
               </div>
               {view === 'list' && (
                  <div className="h-10 w-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400">
                     <RotateCcw size={18} />
                  </div>
               )}
           </div>
           
           {view === 'list' && (
              <div className="relative">
                 <Search size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" />
                 <input 
                   type="text"
                   placeholder="Search SKU or Name..."
                   value={search}
                   onChange={(e) => setSearch(e.target.value)}
                   className="w-full h-14 pl-14 pr-6 bg-slate-100 border-none rounded-2xl text-[11px] font-black uppercase tracking-wider focus:ring-2 focus:ring-blue-500/20 transition-all placeholder:text-slate-400"
                 />
              </div>
           )}
        </div>

        {/* Dynamic View Content */}
        {view === 'list' ? renderActiveInventory() : renderOperationsMenu()}

        {/* FAB: Open Ops Menu */}
        {view === 'list' && (
          <FloatingActionButton 
            onClick={() => setView('actions')}
            icon={<ShieldCheck size={28} strokeWidth={2.5} />}
          />
        )}
      </div>
    </DeviceGuard>
  );
}
