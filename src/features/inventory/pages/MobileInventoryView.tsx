import React, { useState, useEffect } from 'react';
import { 
  QrCode, 
  Search, 
  RotateCcw, 
  Package, 
  ArrowLeft,
  ChevronRight,
  ShieldCheck,
  AlertTriangle,
  History,
  X,
  Check
} from "lucide-react";
import { Html5QrcodeScanner } from "html5-qrcode";
import * as B from "../../../core/styles/BaseComponents.styles";
import DeviceGuard from "../../../app/components/layout/DeviceGuard";
import { WarehouseCardSkeleton } from "../../../app/components/ui/SkeletonLoaders";

interface InventoryItem {
  id: number;
  name: string;
  sku: string;
  quantity: number;
  status: 'healthy' | 'low' | 'out';
  lastAudit: string;
}

export default function MobileInventoryView() {
  const [view, setView] = useState<'list' | 'scanning'>('list');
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
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (view === 'scanning') {
      const scanner = new Html5QrcodeScanner("reader", { 
        fps: 10, 
        qrbox: { width: 250, height: 250 },
        rememberLastUsedCamera: true
      }, false);

      scanner.render((decodedText) => {
        console.log("Scanned:", decodedText);
        setSearch(decodedText);
        setView('list');
        scanner.clear();
      }, (error) => {
        // console.warn(error);
      });

      return () => {
        scanner.clear().catch(e => console.log(e));
      };
    }
  }, [view]);

  const renderScanner = () => (
    <div className="fixed inset-0 z-[100] bg-slate-900 flex flex-col">
      <div className="p-6 flex items-center justify-between">
        <h2 className="text-sm font-black uppercase tracking-widest text-white">Live Operations</h2>
        <button onClick={() => setView('list')} className="p-2 bg-white/10 rounded-xl text-white">
          <X size={24} />
        </button>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center p-6">
        <div id="reader" className="w-full max-w-sm rounded-3xl overflow-hidden border-2 border-slate-800 bg-black"></div>
        <p className="mt-8 text-xs font-black uppercase tracking-widest text-slate-500 text-center">
          Position Barcode or QR Code <br/>Within Frame
        </p>
      </div>
    </div>
  );

  return (
    <DeviceGuard allowed="mobile">
      <div className="min-h-screen bg-slate-50 flex flex-col pb-32">
        {/* Mobile Header */}
        <div className="bg-white p-6 pt-12 pb-8 border-b border-slate-100 sticky top-0 z-50">
           <div className="flex items-center justify-between mb-6">
               <h1 className="text-2xl font-black text-slate-900 tracking-tighter uppercase line-clamp-1">Floor Inventory</h1>
               <div className="h-10 w-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400">
                  <RotateCcw size={18} />
               </div>
           </div>
           
           <div className="relative">
              <Search size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text"
                placeholder="Search Item or SKU..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full h-14 pl-14 pr-6 bg-slate-100 border-none rounded-2xl text-xs font-black uppercase tracking-wider focus:ring-2 focus:ring-blue-500/20 transition-all"
              />
           </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 p-6 space-y-4">
          {loading ? (
             <WarehouseCardSkeleton />
          ) : (
            items.map((item) => (
              <div key={item.id} className="bg-white rounded-[2.5rem] border border-slate-100 p-6 shadow-sm active:scale-[0.98] transition-all">
                <div className="flex justify-between items-start mb-4">
                   <div>
                      <h3 className="text-sm font-bold text-slate-900 leading-tight mb-1">{item.name}</h3>
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{item.sku}</p>
                   </div>
                   <div className={`h-8 w-8 rounded-xl flex items-center justify-center ${
                      item.status === 'healthy' ? 'bg-emerald-50 text-emerald-600' : 
                      item.status === 'low' ? 'bg-amber-50 text-amber-600' : 'bg-rose-50 text-rose-600'
                   }`}>
                      {item.status === 'healthy' ? <Check size={18} /> : <AlertTriangle size={18} />}
                   </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                    <div className="flex flex-col">
                       <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">Available Quantity</span>
                       <span className="text-2xl font-black text-slate-900 tracking-tighter">{item.quantity} units</span>
                    </div>
                    <div className="text-right">
                       <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">Last Audit</span>
                       <p className="text-[10px] font-bold text-slate-900 uppercase">{item.lastAudit}</p>
                    </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Float Action Button (FAB) */}
        <button 
          onClick={() => setView('scanning')}
          className="fixed bottom-8 right-8 h-20 w-20 bg-slate-900 text-white rounded-full flex items-center justify-center shadow-2xl shadow-slate-400 active:scale-95 transition-all z-[90]"
        >
          <QrCode size={32} />
        </button>

        {view === 'scanning' && renderScanner()}
      </div>
    </DeviceGuard>
  );
}
