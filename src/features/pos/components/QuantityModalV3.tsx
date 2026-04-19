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
            <DialogContent className="sm:max-w-md bg-white p-0 overflow-hidden border-none rounded-2xl">
                <DialogHeader className="p-8 bg-slate-50 border-b border-slate-100 flex flex-col items-center text-center">
                    <div className="h-16 w-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-4">
                        <ShoppingCart size={32} />
                    </div>
                    <DialogTitle className="text-xl font-bold text-slate-900 uppercase tracking-tighter">
                        Set Quantity
                    </DialogTitle>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">
                        {product.product_name}
                    </p>
                </DialogHeader>

                <div className="p-10 flex flex-col items-center">
                    <div className="flex items-center gap-12">
                        <button 
                            onClick={() => setQuantity(Math.max(1, quantity - 1))}
                            className="h-14 w-14 rounded-full border-2 border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-900 hover:border-slate-900 transition-all font-bold text-2xl"
                        >
                            <Minus size={24} />
                        </button>
                        
                        <span className="text-6xl font-black text-slate-900 tabular-nums w-20 text-center">
                            {quantity}
                        </span>

                        <button 
                            onClick={() => setQuantity(quantity + 1)}
                            className="h-14 w-14 rounded-full border-2 border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-900 hover:border-slate-900 transition-all font-bold text-2xl"
                        >
                            <Plus size={24} />
                        </button>
                    </div>

                    <p className="mt-8 text-[10px] font-black uppercase tracking-[0.2em] text-slate-300">
                        Price Per Unit: ₱{(product.price / 100).toFixed(2)}
                    </p>
                </div>

                <div className="p-6 bg-slate-50 flex gap-3">
                    <button 
                        onClick={onClose}
                        className="flex-1 py-4 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-500 uppercase tracking-widest hover:bg-slate-100 transition-colors"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={() => onConfirm(product, quantity)}
                        className="flex-1 py-4 bg-blue-600 rounded-xl text-xs font-bold text-white uppercase tracking-widest shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all"
                    >
                        Add to Order
                    </button>
                </div>
            </DialogContent>
        </Dialog>
    );
};
