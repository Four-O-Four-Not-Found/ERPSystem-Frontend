import React from 'react';
import { 
  FileText, 
  Truck, 
  Calendar, 
  User, 
  PackageCheck, 
  Download,
  Trash2,
  Package
} from "lucide-react";
import * as B from "../../../core/styles/BaseComponents.styles";
import SlidePanel from "../../../app/components/ui/SlidePanel";

interface PODetailDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  order: any | null;
  onStatusChange: (id: string, newStatus: string) => void;
}

const PODetailDrawer: React.FC<PODetailDrawerProps> = ({ 
  isOpen, 
  onClose, 
  order, 
  onStatusChange 
}) => {
  if (!order) return null;

  return (
    <SlidePanel 
      isOpen={isOpen} 
      onClose={onClose} 
      title={`Purchase Order: ${order.po_id}`}
      description={`Vendor: ${order.supplier?.supplier_name || order.supplier_id}`}
    >
      <div className="space-y-8 pb-20">
        {/* Progress Tracker */}
        <div className="flex items-center justify-between px-2">
            {[
                { id: 'draft', label: 'Draft', icon: FileText },
                { id: 'ordered', label: 'In Transit', icon: Truck },
                { id: 'received', label: 'Received', icon: PackageCheck }
            ].map((step, idx) => {
                const isCompleted = ['draft', 'ordered', 'received'].indexOf(order.status) >= idx;
                const isCurrent = order.status === step.id;
                
                return (
                    <React.Fragment key={step.id}>
                        <div className="flex flex-col items-center gap-2 group">
                            <div className={`h-10 w-10 rounded-full flex items-center justify-center transition-all border ${
                                isCompleted ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-100' : 'bg-slate-50 border-slate-100 text-slate-300'
                            }`}>
                                <step.icon size={18} />
                            </div>
                            <span className={`text-[9px] font-black uppercase tracking-widest ${
                                isCompleted ? 'text-slate-900' : 'text-slate-300'
                            }`}>{step.label}</span>
                        </div>
                        {idx < 2 && (
                            <div className={`flex-1 h-0.5 mx-2 rounded-full ${
                                ['draft', 'ordered', 'received'].indexOf(order.status) > idx ? 'bg-emerald-600' : 'bg-slate-100'
                            }`} />
                        )}
                    </React.Fragment>
                );
            })}
        </div>

        {/* Financial High-Level */}
        <div className="bg-slate-900 rounded-2xl p-6 text-white shadow-xl shadow-slate-200 overflow-hidden relative">
            <div className="absolute top-0 right-0 p-4 opacity-10">
                <FileText size={80} />
            </div>
            <div className="relative z-10">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-400 mb-2">Total Contract Value</p>
                <h3 className="text-4xl font-black tracking-tighter mb-4">₱{(order.total_amount / 100).toLocaleString()}</h3>
                <div className="flex gap-4">
                    <div className="flex flex-col">
                        <span className="text-[9px] font-bold text-slate-500 uppercase">Items Counts</span>
                        <span className="text-sm font-black">{order.order_items?.length || 0} SKUs</span>
                    </div>
                    <div className="h-8 w-px bg-slate-800" />
                    <div className="flex flex-col">
                        <span className="text-[9px] font-bold text-slate-500 uppercase">Est. Arrival</span>
                        <span className="text-sm font-black">4-7 Days</span>
                    </div>
                </div>
            </div>
        </div>

        {/* PO Items Table */}
        <div className="space-y-4">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                <Package size={14} />
                Manifest Details
            </h4>
            <div className="border border-slate-100 rounded-2xl overflow-hidden divide-y divide-slate-100">
                {order.order_items?.map((item: any, idx: number) => (
                    <div key={idx} className="p-4 bg-white flex items-center justify-between hover:bg-slate-50/50 transition-colors">
                        <div>
                            <p className="text-xs font-black text-slate-900 uppercase tracking-tight">{item.product?.product_name || `Product #${item.product_id}`}</p>
                            <p className="text-[10px] font-medium text-slate-400">Qty: {item.quantity} units @ ₱{(item.unit_cost / 100).toLocaleString()}</p>
                        </div>
                        <div className="text-right">
                             <p className="text-xs font-black text-slate-900">₱{(item.total_cost / 100).toLocaleString()}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>

        {/* Dispatch Metadata */}
        <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="flex items-center gap-2 text-slate-400 mb-2">
                    <User size={14} />
                    <span className="text-[9px] font-black uppercase tracking-widest">Authorized By</span>
                </div>
                <p className="text-xs font-bold text-slate-900">Kyle Borja</p>
            </div>
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="flex items-center gap-2 text-slate-400 mb-2">
                    <Calendar size={14} />
                    <span className="text-[9px] font-black uppercase tracking-widest">Ordered Date</span>
                </div>
                <p className="text-xs font-bold text-slate-900">Oct 24, 2026</p>
            </div>
        </div>

        {/* Actions Contextual */}
        <div className="grid grid-cols-1 gap-4 pt-6">
            {order.status === 'ordered' && (
                <button 
                    onClick={() => onStatusChange(order.po_id, 'received')}
                    className="w-full py-4 rounded-2xl bg-emerald-600 text-white font-black text-xs uppercase tracking-[0.2em] shadow-lg shadow-emerald-100 hover:bg-emerald-700 transition-all active:scale-[0.98]"
                >
                    Confirm & Receive Goods
                </button>
            )}
            {order.status === 'draft' && (
                <button 
                    onClick={() => onStatusChange(order.po_id, 'ordered')}
                    className="w-full py-4 rounded-2xl bg-blue-600 text-white font-black text-xs uppercase tracking-[0.2em] shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all"
                >
                    Dispatch Purchase Order
                </button>
            )}
            <div className="grid grid-cols-2 gap-4">
                <button className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition-all">
                    <Download size={16} />
                    <span className="text-xs">Export PDF</span>
                </button>
                <button className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-rose-100 text-rose-500 font-bold hover:bg-rose-50 transition-all">
                    <Trash2 size={16} />
                    <span className="text-xs">Void Voucher</span>
                </button>
            </div>
        </div>
      </div>
    </SlidePanel>
  );
};

export default PODetailDrawer;
