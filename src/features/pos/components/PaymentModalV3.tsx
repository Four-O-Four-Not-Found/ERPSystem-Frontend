import React, { useState, useMemo } from 'react';
import { CreditCard, Banknote, X, CheckCircle2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../../app/components/ui/dialog';

interface PaymentModalV3Props {
    isOpen: boolean;
    onClose: () => void;
    total: number;
    onFinalize: () => void;
}

export const PaymentModalV3: React.FC<PaymentModalV3Props> = ({
    isOpen,
    onClose,
    total,
    onFinalize
}) => {
    const [tendered, setTendered] = useState("");
    const [method, setMethod] = useState<'cash' | 'card'>('cash');

    const denominations = [20, 50, 100, 200, 500, 1000];
    
    const change = useMemo(() => {
        const t = parseFloat(tendered) * 100;
        return Math.max(0, t - total);
    }, [tendered, total]);

    const handleDenomination = (val: number) => {
        const current = parseFloat(tendered || "0");
        setTendered((current + val).toString());
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-2xl bg-white p-0 overflow-hidden border-none rounded-2xl">
                <div className="flex">
                    {/* Left: Tender Options */}
                    <div className="w-1/2 p-8 border-r border-slate-100">
                        <DialogHeader className="mb-8">
                            <DialogTitle className="text-xl font-bold text-slate-900 uppercase tracking-tighter">
                                Payment Settlement
                            </DialogTitle>
                        </DialogHeader>

                        <div className="space-y-4">
                            <button 
                                onClick={() => setMethod('cash')}
                                className={`w-full p-4 rounded-xl border-2 flex items-center justify-between transition-all ${method === 'cash' ? 'border-blue-600 bg-blue-50 text-blue-600' : 'border-slate-100 hover:border-slate-200 text-slate-500'}`}
                            >
                                <div className="flex items-center gap-3">
                                    <Banknote size={24} />
                                    <span className="font-bold uppercase text-xs tracking-widest">Cash Tender</span>
                                </div>
                                {method === 'cash' && <CheckCircle2 size={16} />}
                            </button>

                            <button 
                                onClick={() => setMethod('card')}
                                className={`w-full p-4 rounded-xl border-2 flex items-center justify-between transition-all ${method === 'card' ? 'border-blue-600 bg-blue-50 text-blue-600' : 'border-slate-100 hover:border-slate-200 text-slate-500'}`}
                            >
                                <div className="flex items-center gap-3">
                                    <CreditCard size={24} />
                                    <span className="font-bold uppercase text-xs tracking-widest">Credit / Debit</span>
                                </div>
                                {method === 'card' && <CheckCircle2 size={16} />}
                            </button>
                        </div>

                        {method === 'cash' && (
                            <div className="mt-8">
                                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-4">Quick Tender Keys</p>
                                <div className="grid grid-cols-3 gap-2">
                                    {denominations.map(d => (
                                        <button 
                                            key={d}
                                            onClick={() => handleDenomination(d)}
                                            className="py-3 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-100 active:scale-95 transition-all"
                                        >
                                            +₱{d}
                                        </button>
                                    ))}
                                    <button 
                                        onClick={() => setTendered("")}
                                        className="col-span-3 py-3 bg-red-50 border border-red-100 rounded-lg text-[10px] font-black text-red-600 uppercase tracking-widest hover:bg-red-100 mt-2"
                                    >
                                        Reset Input
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right: Calculations */}
                    <div className="w-1/2 p-8 bg-slate-50/50 flex flex-col">
                        <div className="flex-1 space-y-8">
                            <div>
                                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Amount Due</p>
                                <p className="text-4xl font-black text-slate-900 tabular-nums">₱{(total / 100).toFixed(2)}</p>
                            </div>

                            {method === 'cash' && (
                                <>
                                    <div>
                                        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Tendered</p>
                                        <div className="relative">
                                            <span className="absolute left-0 top-1/2 -translate-y-1/2 text-4xl font-black text-slate-900">₱</span>
                                            <input 
                                                type="number"
                                                value={tendered}
                                                onChange={(e) => setTendered(e.target.value)}
                                                className="w-full bg-transparent border-none text-4xl font-black text-slate-900 tabular-nums focus:ring-0 pl-8 p-0"
                                                placeholder="0.00"
                                                autoFocus
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <p className="text-[10px] font-black uppercase text-blue-400 tracking-widest mb-1">Change to Return</p>
                                        <p className="text-4xl font-black text-blue-600 tabular-nums">₱{(change / 100).toFixed(2)}</p>
                                    </div>
                                </>
                            )}
                        </div>

                        <button 
                            onClick={onFinalize}
                            disabled={method === 'cash' && change < 0}
                            className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black text-sm uppercase tracking-[0.2em] shadow-xl hover:bg-black transition-all active:scale-95 disabled:opacity-50"
                        >
                            Finalize Sale
                        </button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};
