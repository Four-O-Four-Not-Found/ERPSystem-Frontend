import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../../app/components/ui/dialog';
import { Minus, Plus, ShoppingCart } from 'lucide-react';
import { Product } from '../../../core/types/inventory';

interface QuantityModalV3Props {
    product: Product | null;
    onConfirm: (product: Product, quantity: number) => void;
    onClose: () => void;
}

export const QuantityModalV3: React.FC<QuantityModalV3Props> = ({
    product,
    onConfirm,
    onClose
}) => {
    const [quantity, setQuantity] = useState(1);

    if (!product) return null;

    return (
        <Dialog open={!!product} onOpenChange={onClose}>
            <DialogContent className="overflow-hidden rounded-2xl border border-slate-800 bg-[#081120] p-0 text-white sm:max-w-md">
                <DialogHeader className="flex flex-col items-center border-b border-white/10 bg-[#0b1b33] p-8 text-center">
                    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-white text-black">
                        <ShoppingCart size={32} />
                    </div>
                    <DialogTitle className="text-xl font-bold uppercase tracking-tighter text-white">
                        Set Quantity
                    </DialogTitle>
                    <p className="mt-1 text-xs font-bold uppercase tracking-widest text-slate-400">
                        {product.product_name}
                    </p>
                </DialogHeader>

                <div className="flex flex-col items-center p-10">
                    <div className="flex items-center gap-12">
                        <button
                            onClick={() => setQuantity(Math.max(1, quantity - 1))}
                            className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-white/15 text-slate-300 transition-all hover:border-white hover:text-white"
                        >
                            <Minus size={24} />
                        </button>

                        <span className="w-20 text-center text-6xl font-black tabular-nums text-white">
                            {quantity}
                        </span>

                        <button
                            onClick={() => setQuantity(quantity + 1)}
                            className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-white/15 text-slate-300 transition-all hover:border-white hover:text-white"
                        >
                            <Plus size={24} />
                        </button>
                    </div>

                    <p className="mt-8 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                        Price Per Unit: PHP {(product.price / 100).toFixed(2)}
                    </p>
                </div>

                <div className="flex gap-3 bg-black/30 p-6">
                    <button
                        onClick={onClose}
                        className="flex-1 rounded-xl border border-white/15 bg-transparent py-4 text-xs font-bold uppercase tracking-widest text-slate-300 transition-colors hover:border-white hover:bg-white/5 hover:text-white"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={() => onConfirm(product, quantity)}
                        className="flex-1 rounded-xl bg-white py-4 text-xs font-bold uppercase tracking-widest text-black transition-all hover:bg-slate-200"
                    >
                        Add to Order
                    </button>
                </div>
            </DialogContent>
        </Dialog>
    );
};
