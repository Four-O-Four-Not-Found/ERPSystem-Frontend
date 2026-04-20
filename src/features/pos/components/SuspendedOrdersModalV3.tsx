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
            <DialogContent className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-0 text-slate-950 sm:max-w-lg">
                <DialogHeader className="border-b border-slate-200 bg-[#f7fafe] p-6">
                    <DialogTitle className="flex items-center gap-2 font-bold uppercase tracking-tighter text-slate-950">
                        <Clock size={20} className="text-[#0b1b33]" />
                        Suspended Transactions
                    </DialogTitle>
                </DialogHeader>

                <div className="custom-scrollbar max-h-[400px] space-y-3 overflow-y-auto p-4">
                    {orders.length === 0 ? (
                        <div className="py-12 text-center text-slate-500">
                            <p className="text-xs font-bold uppercase tracking-widest">No transactions on hold</p>
                        </div>
                    ) : (
                        orders.map((order) => (
                            <div key={order.id} className="group flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 transition-all hover:border-[#1a4677] hover:bg-[#f7fafe]">
                                <div className="flex flex-col">
                                    <span className="text-xs font-black text-slate-950">{order.id}</span>
                                    <span className="flex items-center gap-1 text-[10px] font-bold text-slate-500">
                                        <Clock size={10} />
                                        {new Date(order.timestamp).toLocaleTimeString()} • {order.cart.length} Items
                                    </span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => onRemove(order.id)}
                                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-950 bg-black text-white transition-colors hover:bg-[#0b1b33]"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                    <button
                                        onClick={() => onResume(order.id)}
                                        className="flex h-9 items-center gap-2 rounded-lg bg-[#0b1b33] px-4 text-xs font-bold uppercase text-white transition-all hover:bg-[#1a4677]"
                                    >
                                        <Play size={14} fill="currentColor" />
                                        Resume
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <div className="flex justify-end bg-[#f7fafe] p-4">
                    <button
                        onClick={onClose}
                        className="rounded-lg border border-slate-300 bg-white px-6 py-2 text-xs font-bold uppercase text-slate-700 hover:border-[#0b1b33] hover:text-slate-950"
                    >
                        Close
                    </button>
                </div>
            </DialogContent>
        </Dialog>
    );
};
