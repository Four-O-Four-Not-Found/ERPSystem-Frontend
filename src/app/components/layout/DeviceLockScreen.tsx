import React from 'react';
import { Monitor, Smartphone, LayoutGrid } from 'lucide-react';

interface DeviceLockScreenProps {
  requiredDevice: string;
  currentDevice: string;
}

const DeviceLockScreen: React.FC<DeviceLockScreenProps> = ({ requiredDevice, currentDevice }) => {
  const isDesktopReq = requiredDevice.includes('desktop');
  const isTabletReq = requiredDevice.includes('tablet');

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900 p-6 text-white overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-transparent pointer-events-none" />
      
      <div className="relative max-w-md w-full text-center space-y-8">
        <div className="flex justify-center">
          <div className="relative">
            <div className="absolute inset-0 animate-ping rounded-full bg-blue-500/20" />
            <div className="relative h-24 w-24 rounded-3xl bg-blue-600 flex items-center justify-center shadow-2xl shadow-blue-500/50">
              {isDesktopReq ? <Monitor size={48} /> : <Smartphone size={48} />}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-3xl font-black uppercase tracking-tight">
            Hardware Mismatch
          </h2>
          <p className="text-slate-400 font-medium text-lg leading-relaxed">
            This module is optimized strictly for <span className="text-blue-400 font-bold">{requiredDevice}</span> use.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className={`p-4 rounded-2xl border transition-all ${currentDevice === 'mobile' ? 'border-orange-500/50 bg-orange-500/10' : 'border-slate-700 bg-slate-800/50 opacity-50'}`}>
            <Smartphone size={24} className={currentDevice === 'mobile' ? 'text-orange-500' : 'text-slate-500'} />
            <p className="mt-2 text-xs font-black uppercase tracking-widest">Mobile</p>
          </div>
          <div className={`p-4 rounded-2xl border transition-all ${currentDevice === 'desktop' ? 'border-blue-500/50 bg-blue-500/10' : 'border-slate-700 bg-slate-800/50 opacity-50'}`}>
            <Monitor size={24} className={currentDevice === 'desktop' ? 'text-blue-500' : 'text-slate-500'} />
            <p className="mt-2 text-xs font-black uppercase tracking-widest">Desktop</p>
          </div>
        </div>

        <div className="pt-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-800 border border-slate-700 text-xs font-black text-slate-400 uppercase tracking-widest">
            <LayoutGrid size={14} />
            Hardware Lock Active
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeviceLockScreen;
