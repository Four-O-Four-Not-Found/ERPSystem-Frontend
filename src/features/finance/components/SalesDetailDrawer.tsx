import React from 'react';
import { 
  Receipt, 
  User, 
  Clock, 
  MapPin, 
  Package, 
  Ban, 
  Printer,
  ChevronRight
} from "lucide-react";
import * as B from "../../../core/styles/BaseComponents.styles";
import SlidePanel from "../../../app/components/ui/SlidePanel";

interface SalesDetailDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  order: any | null;
  products: any[];
  onVoid: (id: string) => void;
}

const SalesDetailDrawer: React.FC<SalesDetailDrawerProps> = ({ 
  isOpen, 
  onClose, 
  order, 
  products,
  onVoid 
}) => {
  if (!order) return null;

  const getProductName = (id: number) => 
    products.find(p => p.product_id === id)?.product_name ?? `Product #${id}`;

  return (
    <SlidePanel 
      isOpen={isOpen} 
      onClose={onClose} 
      title={`Order Receipt: ${order.id}`}
      description={order.is_void ? "VOIDED TRANSACTION" : "Official Sales Record"}
    >
      <div className="space-y-6 pb-20">
        {/* Status Banner */}
        {order.is_void && (
          <div className="bg-rose-50 border border-rose-100 p-4 rounded-xl flex items-center gap-3">
            <Ban className="text-rose-500" size={20} />
            <div>
              <p className="text-xs font-black text-rose-900 uppercase tracking-widest">Transaction Voided</p>
              <p className="text-[10px] font-medium text-rose-600">This order has been cancelled and stock returned.</p>
            </div>
          </div>
        )}

        {/* Core Metadata */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
            <div className="flex items-center gap-2 text-slate-400 mb-1">
              <Clock size={12} />
              <span className="text-[10px] font-black uppercase tracking-widest">Timestamp</span>
            </div>
            <p className="text-xs font-bold text-slate-900">{new Date(order.date_time).toLocaleString()}</p>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
            <div className="flex items-center gap-2 text-slate-400 mb-1">
              <User size={12} />
              <span className="text-[10px] font-black uppercase tracking-widest">Cashier</span>
            </div>
            <p className="text-xs font-bold text-slate-900 truncate">{order.cashier_id}</p>
          </div>
        </div>

        {/* Items List */}
        <div className="space-y-3">
          <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Order Items</h4>
          <div className="border border-slate-100 rounded-xl divide-y divide-slate-100 overflow-hidden">
            {order.items?.map((item: any, idx: number) => (
              <div key={idx} className="p-3 flex items-center justify-between bg-white hover:bg-slate-50/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-black text-xs">
                    {item.quantity}
                  </div>
                  <div>
                    <p className="text-xs font-black text-slate-900">{getProductName(item.product_id)}</p>
                    <p className="text-[10px] font-medium text-slate-400">Unit: ₱{item.unit_price.toLocaleString()}</p>
                  </div>
                </div>
                <p className="text-xs font-black text-slate-900">₱{(item.quantity * item.unit_price).toLocaleString()}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Financial Summary */}
        <div className="bg-slate-900 rounded-2xl p-6 text-white shadow-xl shadow-slate-200">
          <div className="space-y-2 border-b border-slate-800 pb-4 mb-4">
            <div className="flex justify-between text-xs font-medium text-slate-400">
              <span>Subtotal</span>
              <span>₱{(order.total * 0.88).toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-xs font-medium text-slate-400">
              <span>VAT (12%)</span>
              <span>₱{(order.total * 0.12).toLocaleString()}</span>
            </div>
          </div>
          <div className="flex justify-between items-end">
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-blue-400 mb-1">Grand Total</p>
              <h3 className="text-3xl font-black tracking-tighter">₱{order.total.toLocaleString()}</h3>
            </div>
            <div className="bg-white/10 px-3 py-1.5 rounded-lg border border-white/10">
               <span className="text-[10px] font-black uppercase tracking-widest">{order.type}</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-4 pt-4">
          <button className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition-all">
            <Printer size={16} />
            <span className="text-xs">Print Receipt</span>
          </button>
          {!order.is_void && (
            <button 
              onClick={() => onVoid(order.id)}
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-rose-50 text-rose-600 border border-rose-100 font-bold hover:bg-rose-100 transition-all"
            >
              <Ban size={16} />
              <span className="text-xs">Void Order</span>
            </button>
          )}
        </div>
      </div>
    </SlidePanel>
  );
};

export default SalesDetailDrawer;
