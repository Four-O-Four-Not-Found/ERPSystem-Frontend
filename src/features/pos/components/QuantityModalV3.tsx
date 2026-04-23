import React, { useEffect, useRef, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../../app/components/ui/dialog';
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
    const [quantity, setQuantity] = useState<number | null>(null);
    const [inputValue, setInputValue] = useState('');
    const [selectedWarehouseId, setSelectedWarehouseId] = useState<number | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const availableWarehouses = product?.inventory_levels || [];

    useEffect(() => {
        if (!product) return;
        setQuantity(null);
        setInputValue('');
        
        // Auto-select warehouse
        const defaultWH = availableWarehouses.find(w => w.warehouse_id === defaultWarehouseId) || availableWarehouses[0];
        setSelectedWarehouseId(defaultWH?.warehouse_id || defaultWarehouseId || 0);

        window.setTimeout(() => {
            inputRef.current?.focus();
        }, 0);
    }, [product, defaultWarehouseId, availableWarehouses]);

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
        if (quantity === null || !inputValue || !selectedWarehouseId) {
            return;
        }
        const wh = availableWarehouses.find(w => w.warehouse_id === selectedWarehouseId);
        onConfirm(
            product, 
            Math.max(1, quantity), 
            selectedWarehouseId, 
            wh?.warehouse?.warehouse_name || `Warehouse #${selectedWarehouseId}`
        );
    };

    const selectedInventory = availableWarehouses.find(
        (w) => w.warehouse_id === selectedWarehouseId,
    );
    const warehouseCount = availableWarehouses.length;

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
                    <p className="mt-1 text-xs font-bold uppercase tracking-widest text-slate-500">
                        {product.product_name}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[9px] font-black uppercase tracking-[0.16em]">
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-600">
                            {warehouseCount} warehouse{warehouseCount === 1 ? "" : "s"}
                        </span>
                        {selectedInventory && (
                            <span className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-700">
                                Inventory ID #{selectedInventory.inventory_level_id}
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

                    {availableWarehouses.length > 0 && (
                        <div className="mt-6 w-full max-w-[240px]">
                            <label className="mb-2 block text-center text-[10px] font-black uppercase tracking-[0.15em] text-slate-400">
                                Select Source Warehouse
                            </label>
                            <select
                                value={selectedWarehouseId || ''}
                                onChange={(e) => setSelectedWarehouseId(Number(e.target.value))}
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-center text-xs font-bold text-slate-900 outline-none focus:border-[#0b1b33]"
                            >
                                {availableWarehouses.map((inv) => (
                                    <option key={inv.warehouse_id} value={inv.warehouse_id}>
                                        {inv.warehouse?.warehouse_name || `WH #${inv.warehouse_id}`} ({inv.quantity} in stock)
                                    </option>
                                ))}
                            </select>
                            {selectedInventory && (
                                <p className="mt-3 text-center text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                                    Using inventory #{selectedInventory.inventory_level_id} from {selectedInventory.warehouse?.warehouse_name || `warehouse #${selectedInventory.warehouse_id}`}
                                </p>
                            )}
                        </div>
                    )}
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
                        disabled={quantity === null || !inputValue}
                        className="flex-1 rounded-xl bg-black py-4 text-xs font-bold uppercase tracking-widest text-white transition-all hover:bg-[#0b1b33]"
                    >
                        Add to Order
                    </button>
                </div>
            </DialogContent>
        </Dialog>
    );
};
