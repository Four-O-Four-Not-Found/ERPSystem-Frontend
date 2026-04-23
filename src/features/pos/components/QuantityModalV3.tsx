import React, { useEffect, useRef, useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../../../app/components/ui/dialog';
import { Minus, Plus, ShoppingCart } from 'lucide-react';
import { Product } from '../../../core/types/inventory';

interface QuantityModalV3Props {
    product: Product | null;
    defaultWarehouseId?: number;
    onConfirm: (product: Product, quantity: number, warehouseId: number, warehouseName: string) => void;
    onClose: () => void;
}

export const QuantityModalV3: React.FC<QuantityModalV3Props> = ({
    product,
    defaultWarehouseId,
    onConfirm,
    onClose
}) => {
    const [quantity, setQuantity] = useState<number>(1);
    const [inputValue, setInputValue] = useState('1');
    const inputRef = useRef<HTMLInputElement>(null);

    const selectedInventory = product?.inventory || null;

    useEffect(() => {
        if (!product) return;
        setQuantity(1);
        setInputValue('1');

        window.setTimeout(() => {
            inputRef.current?.focus();
        }, 0);
    }, [product, defaultWarehouseId]);

    if (!product) return null;

    const syncQuantity = (nextQuantity: number) => {
        const safeQuantity = Math.max(1, nextQuantity);
        setQuantity(safeQuantity);
        setInputValue(String(safeQuantity));
    };

    const handleInputChange = (value: string) => {
        const digitsOnly = value.replace(/\D/g, '');
        setInputValue(digitsOnly);

        if (!digitsOnly) {
            return;
        }

        syncQuantity(parseInt(digitsOnly, 10));
    };

    const handleInputBlur = () => {
        if (!inputValue) return;
        syncQuantity(parseInt(inputValue, 10));
    };

    const handleConfirm = () => {
        const warehouseId = Number(selectedInventory?.warehouse_id || defaultWarehouseId || 0);
        if (!inputValue || !selectedInventory || !warehouseId) {
            return;
        }
        onConfirm(
            product, 
            Math.max(1, quantity), 
            warehouseId, 
            selectedInventory?.warehouse?.warehouse_name || `Warehouse #${warehouseId}`
        );
    };

    return (
        <Dialog open={!!product} onOpenChange={onClose}>
            <DialogContent className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-0 text-slate-950 sm:max-w-md">
                <DialogHeader className="flex flex-col items-center border-b border-slate-200 bg-[#f7fafe] p-8 text-center">
                    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#0b1b33] text-white">
                        <ShoppingCart size={32} />
                    </div>
                    <DialogTitle className="text-xl font-bold uppercase tracking-tighter text-slate-950">
                        Set Quantity
                    </DialogTitle>
                    <DialogDescription className="mt-1 text-xs font-bold uppercase tracking-widest text-slate-500">
                        Confirm the quantity before adding this item to the order.
                    </DialogDescription>
                    <p className="mt-1 text-xs font-bold uppercase tracking-widest text-slate-500">
                        {product.product_name}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[9px] font-black uppercase tracking-[0.16em]">
                        {selectedInventory && (
                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-700">
                                Inventory ID #{selectedInventory.inventory_id}
                    </span>
                        )}
                    </div>
                </DialogHeader>

                <div className="flex flex-col items-center p-10">
                    <div className="flex items-center gap-12">
                        <button
                            onClick={() => syncQuantity((quantity ?? 1) - 1)}
                            className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-slate-300 text-slate-600 transition-all hover:border-slate-950 hover:text-slate-950"
                        >
                            <Minus size={24} />
                        </button>

                        <input
                            ref={inputRef}
                            type="text"
                            inputMode="numeric"
                            value={inputValue}
                            onChange={(e) => handleInputChange(e.target.value)}
                            onBlur={handleInputBlur}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    e.preventDefault();
                                    handleConfirm();
                                }
                            }}
                            className="w-24 border-none bg-transparent text-center text-6xl font-black tabular-nums text-slate-950 outline-none"
                            aria-label="Product quantity"
                        />

                        <button
                            onClick={() => syncQuantity((quantity ?? 0) + 1)}
                            className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-slate-300 text-slate-600 transition-all hover:border-slate-950 hover:text-slate-950"
                        >
                            <Plus size={24} />
                        </button>
                    </div>

                    <p className="mt-8 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
                        Price Per Unit: PHP {(product.price / 100).toFixed(2)}
                    </p>

                    <div className="mt-6 w-full max-w-[240px] text-center">
                        {selectedInventory ? (
                            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                                Using inventory #{selectedInventory.inventory_id} from {selectedInventory.warehouse?.warehouse_name || `warehouse #${selectedInventory.warehouse_id}`}
                            </p>
                        ) : (
                            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-rose-500">
                                No inventory record linked.
                            </p>
                        )}
                    </div>
                </div>

                <div className="flex gap-3 bg-[#f7fafe] p-6">
                    <button
                        onClick={onClose}
                        className="flex-1 rounded-xl border border-slate-300 bg-white py-4 text-xs font-bold uppercase tracking-widest text-slate-700 transition-colors hover:border-[#0b1b33] hover:text-slate-950"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleConfirm}
                        disabled={!inputValue}
                        className="flex-1 rounded-xl bg-black py-4 text-xs font-bold uppercase tracking-widest text-white transition-all hover:bg-[#0b1b33]"
                    >
                        Add to Order
                    </button>
                </div>
            </DialogContent>
        </Dialog>
    );
};
