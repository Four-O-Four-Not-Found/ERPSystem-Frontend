import React from 'react';
import { Play, Trash2, X, Clock } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../../app/components/ui/dialog';

interface SuspendedOrder {
    id: string;
    cart: any[];
    timestamp: string;
}

interface SuspendedOrdersModalV3Props {
    isOpen: boolean;
    onClose: () => void;
    orders: SuspendedOrder[];
    onResume: (id: string) => void;
    onRemove: (id: string) => void;
}

export const SuspendedOrdersModalV3: React.FC<SuspendedOrdersModalV3Props> = ({
    isOpen,
    onClose,
    orders,
    onResume,
    onRemove
}) => {
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-lg bg-white p-0 overflow-hidden border-none rounded-2xl">
                <DialogHeader className="p-6 bg-slate-50 border-b border-slate-100">
                    <DialogTitle className="flex items-center gap-2 text-slate-800 font-bold uppercase tracking-tighter">
                        <Clock size={20} className="text-blue-600" />
                        Suspended Transactions
                    </DialogTitle>
                </DialogHeader>

                <div className="max-h-[400px] overflow-y-auto p-4 space-y-3 custom-scrollbar">
                    {orders.length === 0 ? (
                        <div className="py-12 text-center text-slate-400">
                            <p className="text-xs font-bold uppercase tracking-widest">No transactions on hold</p>
                        </div>
                    ) : (
                        orders.map((order) => (
                            <div key={order.id} className="group flex items-center justify-between p-4 bg-white border border-slate-200 rounded-xl hover:border-blue-400 transition-all">
                                <div className="flex flex-col">
                                    <span className="text-xs font-black text-slate-900">{order.id}</span>
                                    <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                                        <Clock size={10} />
                                        {new Date(order.timestamp).toLocaleTimeString()} • {order.cart.length} Items
                                    </span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button 
                                        onClick={() => onRemove(order.id)}
                                        className="h-9 w-9 flex items-center justify-center rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                    <button 
                                        onClick={() => onResume(order.id)}
                                        className="h-9 px-4 flex items-center gap-2 rounded-lg bg-blue-600 text-white font-bold text-xs uppercase hover:bg-blue-700 transition-all"
                                    >
                                        <Play size={14} fill="currentColor" />
                                        Resume
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <div className="p-4 bg-slate-50 flex justify-end">
                    <button 
                        onClick={onClose}
                        className="px-6 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-600 uppercase hover:bg-white/80"
                    >
                        Close
                    </button>
                </div>
            </DialogContent>
        </Dialog>
    );
};
