import React from 'react';
import { Play, Trash2, Clock } from 'lucide-react';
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
            <DialogContent className="overflow-hidden rounded-2xl border border-slate-800 bg-[#081120] p-0 text-white sm:max-w-lg">
                <DialogHeader className="border-b border-white/10 bg-[#0b1b33] p-6">
                    <DialogTitle className="flex items-center gap-2 font-bold uppercase tracking-tighter text-white">
                        <Clock size={20} className="text-white" />
                        Suspended Transactions
                    </DialogTitle>
                </DialogHeader>

                <div className="custom-scrollbar max-h-[400px] space-y-3 overflow-y-auto p-4">
                    {orders.length === 0 ? (
                        <div className="py-12 text-center text-slate-400">
                            <p className="text-xs font-bold uppercase tracking-widest">No transactions on hold</p>
                        </div>
                    ) : (
                        orders.map((order) => (
                            <div key={order.id} className="group flex items-center justify-between rounded-xl border border-white/10 bg-white/5 p-4 transition-all hover:border-white/25 hover:bg-white/10">
                                <div className="flex flex-col">
                                    <span className="text-xs font-black text-white">{order.id}</span>
                                    <span className="flex items-center gap-1 text-[10px] font-bold text-slate-400">
                                        <Clock size={10} />
                                        {new Date(order.timestamp).toLocaleTimeString()} • {order.cart.length} Items
                                    </span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => onRemove(order.id)}
                                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 bg-black text-white transition-colors hover:bg-slate-900"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                    <button
                                        onClick={() => onResume(order.id)}
                                        className="flex h-9 items-center gap-2 rounded-lg bg-white px-4 text-xs font-bold uppercase text-black transition-all hover:bg-slate-200"
                                    >
                                        <Play size={14} fill="currentColor" />
                                        Resume
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <div className="flex justify-end bg-black/30 p-4">
                    <button
                        onClick={onClose}
                        className="rounded-lg border border-white/15 bg-transparent px-6 py-2 text-xs font-bold uppercase text-slate-300 hover:border-white hover:bg-white/5 hover:text-white"
                    >
                        Close
                    </button>
                </div>
            </DialogContent>
        </Dialog>
    );
};
