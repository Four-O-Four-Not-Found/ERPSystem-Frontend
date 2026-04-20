import React, { useState, useMemo } from 'react';
import { CreditCard, Banknote, CheckCircle2 } from 'lucide-react';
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
            <DialogContent className="overflow-hidden rounded-2xl border border-slate-800 bg-[#081120] p-0 text-white sm:max-w-2xl">
                <div className="flex">
                    <div className="w-1/2 border-r border-white/10 bg-[#0b1b33] p-8">
                        <DialogHeader className="mb-8">
                            <DialogTitle className="text-xl font-bold uppercase tracking-tighter text-white">
                                Payment Settlement
                            </DialogTitle>
                        </DialogHeader>

                        <div className="space-y-4">
                            <button
                                onClick={() => setMethod('cash')}
                                className={`flex w-full items-center justify-between rounded-xl border-2 p-4 transition-all ${method === 'cash' ? 'border-white bg-white text-black' : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/25'}`}
                            >
                                <div className="flex items-center gap-3">
                                    <Banknote size={24} />
                                    <span className="text-xs font-bold uppercase tracking-widest">Cash Tender</span>
                                </div>
                                {method === 'cash' && <CheckCircle2 size={16} />}
                            </button>

                            <button
                                onClick={() => setMethod('card')}
                                className={`flex w-full items-center justify-between rounded-xl border-2 p-4 transition-all ${method === 'card' ? 'border-white bg-white text-black' : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/25'}`}
                            >
                                <div className="flex items-center gap-3">
                                    <CreditCard size={24} />
                                    <span className="text-xs font-bold uppercase tracking-widest">Credit / Debit</span>
                                </div>
                                {method === 'card' && <CheckCircle2 size={16} />}
                            </button>
                        </div>

                        {method === 'cash' && (
                            <div className="mt-8">
                                <p className="mb-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Quick Tender Keys</p>
                                <div className="grid grid-cols-3 gap-2">
                                    {denominations.map(d => (
                                        <button
                                            key={d}
                                            onClick={() => handleDenomination(d)}
                                            className="rounded-lg border border-white/12 bg-white px-3 py-3 text-xs font-bold text-black transition-all hover:bg-slate-200 active:scale-95"
                                        >
                                            +PHP {d}
                                        </button>
                                    ))}
                                    <button
                                        onClick={() => setTendered("")}
                                        className="col-span-3 mt-2 rounded-lg border border-white/14 bg-black py-3 text-[10px] font-black uppercase tracking-widest text-white hover:bg-slate-900"
                                    >
                                        Reset Input
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="flex w-1/2 flex-col bg-[#081120] p-8">
                        <div className="flex-1 space-y-8">
                            <div>
                                <p className="mb-1 text-[10px] font-black uppercase tracking-widest text-slate-400">Amount Due</p>
                                <p className="text-4xl font-black tabular-nums text-white">PHP {(total / 100).toFixed(2)}</p>
                            </div>

                            {method === 'cash' && (
                                <>
                                    <div>
                                        <p className="mb-1 text-[10px] font-black uppercase tracking-widest text-slate-400">Tendered</p>
                                        <div className="relative rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-3xl font-black text-white">PHP</span>
                                            <input
                                                type="number"
                                                value={tendered}
                                                onChange={(e) => setTendered(e.target.value)}
                                                className="w-full bg-transparent border-none pl-16 text-4xl font-black tabular-nums text-white focus:ring-0"
                                                placeholder="0.00"
                                                autoFocus
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <p className="mb-1 text-[10px] font-black uppercase tracking-widest text-slate-400">Change to Return</p>
                                        <p className="text-4xl font-black tabular-nums text-white">PHP {(change / 100).toFixed(2)}</p>
                                    </div>
                                </>
                            )}
                        </div>

                        <button
                            onClick={onFinalize}
                            disabled={method === 'cash' && change < 0}
                            className="w-full rounded-2xl bg-white py-5 text-sm font-black uppercase tracking-[0.2em] text-black shadow-xl transition-all hover:bg-slate-200 active:scale-95 disabled:opacity-50"
                        >
                            Finalize Sale
                        </button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};
