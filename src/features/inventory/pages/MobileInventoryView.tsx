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
import { DataTable } from "../../../app/components/ui/DataTable";

interface InventoryItem {
  id: number;
  name: string;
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
        { id: 1, name: "Industrial Pipe Fitting 20mm", quantity: 840, status: 'healthy', lastAudit: "2h ago" },
        { id: 2, name: "Galvanized Steel Bolt M12", quantity: 12, status: 'low', lastAudit: "4h ago" },
        { id: 3, name: "Heavy Duty Caster Wheel", quantity: 0, status: 'out', lastAudit: "1d ago" },
        { id: 4, name: "Welding Rods E6013", quantity: 45, status: 'healthy', lastAudit: "3h ago" },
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
      <div className="h-[500px]">
        <DataTable 
            data={items}
            isLoading={loading}
            searchQuery={search}
            onSearchChange={setSearch}
            columns={[
                { header: "ID", accessorKey: "id", cell: ({row}) => <span className="font-mono text-[9px] font-bold text-slate-400">#{row.id}</span> },
                { header: "Item Name", accessorKey: "name" },
                { header: "Qty", accessorKey: "quantity" },
                { header: "Status", accessorKey: "status", cell: ({row}) => (
                    <span className={cn(
                        "text-[10px] font-black uppercase",
                        row.status === "healthy" ? "text-emerald-500" : row.status === "low" ? "text-amber-500" : "text-rose-500"
                    )}>
                        {row.status}
                    </span>
                )}
            ]}
        />
      </div>
    </div>
  );

  const renderOperationsMenu = () => (
    <div className="flex-1 p-6 flex flex-col gap-4">
       <div className="mb-4">
          <h2 className="text-xl font-black text-slate-900 uppercase tracking-tighter">Inventory Ops</h2>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Select a task to begin</p>
       </div>
       
       <div className="bg-white rounded-xl border border-slate-100 overflow-hidden shadow-sm">
            <table className="w-full">
                <tbody className="divide-y divide-slate-100">
                    <tr onClick={() => setView('catalog')} className="active:bg-slate-50 transition-colors cursor-pointer">
                        <td className="p-5 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="h-10 w-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                                    <PackagePlus size={20} />
                                </div>
                                <div className="text-left">
                                    <p className="font-black text-[11px] uppercase tracking-widest text-slate-900">Restock Items</p>
                                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tight">Add stock from P.O.</p>
                                </div>
                            </div>
                            <ChevronRight size={16} className="text-slate-300" />
                        </td>
                    </tr>
                    <tr className="active:bg-slate-50 transition-colors cursor-pointer">
                        <td className="p-5 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="h-10 w-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
                                    <ArrowRightLeft size={20} />
                                </div>
                                <div className="text-left">
                                    <p className="font-black text-[11px] uppercase tracking-widest text-slate-900">Stock Transfer</p>
                                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tight">Move between nodes</p>
                                </div>
                            </div>
                            <ChevronRight size={16} className="text-slate-300" />
                        </td>
                    </tr>
                    <tr className="active:bg-slate-50 transition-colors cursor-pointer">
                        <td className="p-5 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="h-10 w-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center">
                                    <ClipboardCheck size={20} />
                                </div>
                                <div className="text-left">
                                    <p className="font-black text-[11px] uppercase tracking-widest text-slate-900">Manual Audit</p>
                                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tight">Verify physical stock</p>
                                </div>
                            </div>
                            <ChevronRight size={16} className="text-slate-300" />
                        </td>
                    </tr>
                </tbody>
            </table>
       </div>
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
                   placeholder="Search Resource Name..."
                   value={search}
                   onChange={(e) => setSearch(e.target.value)}
                   className="w-full h-12 pl-14 pr-6 bg-slate-100 border-none rounded-lg text-[10px] font-black uppercase tracking-wider focus:ring-2 focus:ring-blue-500/20 transition-all placeholder:text-slate-400"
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
