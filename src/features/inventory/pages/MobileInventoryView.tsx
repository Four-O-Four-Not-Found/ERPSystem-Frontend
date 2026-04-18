import React, { useState } from 'react';
import { 
  QrCode, 
  Search, 
  RotateCcw, 
  Package, 
  ArrowLeft,
  ChevronRight,
  ShieldCheck,
  AlertTriangle,
  History
} from "lucide-react";
import * as B from "../../../core/styles/BaseComponents.styles";
import DeviceGuard from "../../../app/components/layout/DeviceGuard";

type ViewState = 'landing' | 'scanning' | 'audit' | 'logs';

export default function MobileInventoryView() {
  const [view, setView] = useState<ViewState>('landing');

  const renderLanding = () => (
    <div className="space-y-6 pt-12 pb-24">
      {/* Header Stat Area */}
      <div className="px-6 space-y-4">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase leading-none">
          Floor <br/>Operations
        </h1>
        <div className="flex gap-4">
            <div className="p-4 bg-emerald-50 rounded-2xl flex-1 border border-emerald-100">
                <p className="text-[10px] font-black uppercase text-emerald-600 mb-1">Stock Health</p>
                <p className="text-xl font-black text-emerald-900">98.2%</p>
            </div>
            <div className="p-4 bg-rose-50 rounded-2xl flex-1 border border-rose-100">
                <p className="text-[10px] font-black uppercase text-rose-600 mb-1">Out Items</p>
                <p className="text-xl font-black text-rose-900">12</p>
            </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="px-6 space-y-4 pt-4">
        <button 
          onClick={() => setView('scanning')}
          className="w-full h-24 bg-slate-900 text-white rounded-[2rem] flex items-center justify-between px-8 shadow-2xl shadow-slate-200 active:scale-[0.98] transition-all"
        >
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 bg-white/10 rounded-2xl flex items-center justify-center">
                <QrCode size={28} />
            </div>
            <div className="text-left">
                <p className="text-sm font-black uppercase tracking-widest">Scan to Adjust</p>
                <p className="text-[10px] font-medium text-slate-400">Barcode / SKU Scanner</p>
            </div>
          </div>
          <ChevronRight size={20} className="text-slate-600" />
        </button>

        <button 
          onClick={() => setView('audit')}
          className="w-full h-24 bg-white border border-slate-200 text-slate-900 rounded-[2rem] flex items-center justify-between px-8 shadow-sm active:scale-[0.98] transition-all"
        >
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 bg-slate-100 rounded-2xl flex items-center justify-center">
                <Package size={28} className="text-slate-600" />
            </div>
            <div className="text-left">
                <p className="text-sm font-black uppercase tracking-widest">Floor Audit</p>
                <p className="text-[10px] font-medium text-slate-400">Warehouse Cycle Counts</p>
            </div>
          </div>
          <ChevronRight size={20} className="text-slate-300" />
        </button>

        <button 
          onClick={() => setView('logs')}
          className="w-full h-24 bg-white border border-slate-200 text-slate-900 rounded-[2rem] flex items-center justify-between px-8 shadow-sm active:scale-[0.98] transition-all"
        >
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 bg-slate-100 rounded-2xl flex items-center justify-center">
                <History size={28} className="text-slate-600" />
            </div>
            <div className="text-left">
                <p className="text-sm font-black uppercase tracking-widest">Sync Logs</p>
                <p className="text-[10px] font-medium text-slate-400">Recent Transactions</p>
            </div>
          </div>
          <ChevronRight size={20} className="text-slate-300" />
        </button>
      </div>

      <div className="px-10 py-6 text-center">
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-300">Auth Status: Kyle Borja (Whp-01)</p>
      </div>
    </div>
  );

  const renderScanningView = () => (
    <div className="flex flex-col h-full bg-slate-900 text-white relative">
      <div className="p-6 flex items-center gap-4 absolute top-0 left-0 right-0 z-20">
         <button onClick={() => setView('landing')} className="p-2 bg-white/10 rounded-xl">
             <ArrowLeft size={24} />
         </button>
         <h2 className="text-sm font-black uppercase tracking-widest">Live Scanner</h2>
      </div>

      {/* Camera Mock Viewfinder */}
      <div className="flex-1 flex items-center justify-center relative">
         <div className="h-64 w-64 border-2 border-white/20 rounded-3xl relative">
            <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-blue-500 rounded-tl-xl -translate-x-1 -translate-y-1" />
            <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-blue-500 rounded-tr-xl translate-x-1 -translate-y-1" />
            <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-blue-500 rounded-bl-xl -translate-x-1 translate-y-1" />
            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-blue-500 rounded-br-xl translate-x-1 translate-y-1" />
            
            {/* Scanning line animation */}
            <div className="absolute left-0 right-0 h-1 bg-blue-500/50 shadow-[0_0_15px_blue] animate-pulse" style={{ top: '50%' }} />
         </div>
      </div>

      {/* Controls Overlay */}
      <div className="bg-slate-900/90 backdrop-blur-md p-8 pt-0 space-y-4">
         <div className="bg-white/10 p-4 rounded-2xl border border-white/10 flex items-center justify-between">
            <div className="flex flex-col">
                <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Positioning Mode</span>
                <span className="text-xs font-black">Center Item in Box</span>
            </div>
            <div className="h-8 w-8 rounded-lg bg-blue-500 text-white flex items-center justify-center">
                <ShieldCheck size={18} />
            </div>
         </div>
         <B.Input 
            placeholder="Manual Entry / Barcode..." 
            className="h-16 bg-white/5 border-white/10 text-white rounded-2xl text-center font-black uppercase text-sm"
         />
      </div>
    </div>
  );

  return (
    <DeviceGuard allowed="mobile">
      <B.PageContainer className="p-0 bg-slate-50/50 min-h-screen">
        {view === 'landing' && renderLanding()}
        {view === 'scanning' && renderScanningView()}
        {(view === 'audit' || view === 'logs') && (
           <div className="p-8 pt-24 text-center space-y-4">
             <button onClick={() => setView('landing')} className="text-blue-600 font-bold text-sm">Return Home</button>
             <h1 className="text-xl font-black uppercase tracking-tighter">Under Maintenance</h1>
             <p className="text-slate-400 text-xs">Standardized operational node {view.toUpperCase()} coming soon.</p>
           </div>
        )}
      </B.PageContainer>
    </DeviceGuard>
  );
}
