import React from 'react';
import { Minus, Plus, ShoppingBag } from 'lucide-react';
import * as S from '../pages/POSTerminalV3.styles';

interface CartItem {
    product_id: number;
    warehouse_id: number;
    warehouse_name?: string;
    product_name: string;
    price: number;
    quantity: number;
}

interface OrderTicketV3Props {
    items: CartItem[];
    subtotal: number;
    tax: number;
    total: number;
    onUpdateQuantity: (id: number, warehouseId: number, delta: number) => void;
    onRemoveItem: (id: number, warehouseId: number) => void;
}

export const OrderTicketV3: React.FC<OrderTicketV3Props> = ({
    items,
    subtotal,
    tax,
    total,
    onUpdateQuantity,
    onRemoveItem
}) => {
    return (
        <S.LeftPanel>
            <S.TicketContainer className="custom-scrollbar">
                {items.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center text-slate-500 opacity-80">
                        <ShoppingBag size={64} strokeWidth={1} />
                        <p className="mt-4 text-[10px] font-semibold uppercase tracking-widest text-slate-500">Order Ticket Empty</p>
                    </div>
                ) : (
                    <table className="w-full text-left">
                        <thead className="sticky top-0 z-10 bg-white">
                            <tr className="border-b border-slate-200">
                                <th className="pb-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">Product</th>
                                <th className="pb-3 text-center text-[10px] font-bold uppercase tracking-wider text-slate-500">Qty</th>
                                <th className="pb-3 text-right text-[10px] font-bold uppercase tracking-wider text-slate-500">Price</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {items.map((item) => (
                                <tr key={item.product_id} className="group hover:bg-slate-50">
                                    <td className="py-4">
                                        <div className="line-clamp-1 text-xs font-bold text-slate-950">{item.product_name}</div>
                                        <div className="flex gap-2 text-[10px] font-medium text-slate-500">
                                            <span className="font-mono uppercase tracking-tighter">ID: #{item.product_id}</span>
                                            <span className="rounded bg-slate-100 px-1 text-slate-600">
                                                Inv: #{item.inventory_id}
                                            </span>
                                            {item.warehouse_name && (
                                                <span className="rounded bg-slate-100 px-1 text-slate-600">WH: {item.warehouse_name}</span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="py-4">
                                        <div className="flex items-center justify-center gap-3">
                                            <button
                                                onClick={() => onUpdateQuantity(item.product_id, item.warehouse_id, -1)}
                                                className="flex h-6 w-6 items-center justify-center rounded border border-slate-300 text-slate-600 hover:border-slate-950 hover:text-slate-950"
                                            >
                                                <Minus size={12} />
                                            </button>
                                            <span className="w-4 text-center text-xs font-bold text-slate-950">{item.quantity}</span>
                                            <button
                                                onClick={() => onUpdateQuantity(item.product_id, item.warehouse_id, 1)}
                                                className="flex h-6 w-6 items-center justify-center rounded border border-slate-300 text-slate-600 hover:border-slate-950 hover:text-slate-950"
                                            >
                                                <Plus size={12} />
                                            </button>
                                        </div>
                                    </td>
                                    <td className="py-4 text-right">
                                        <div className="text-xs font-bold text-slate-950">PHP {((item.price * item.quantity) / 100).toFixed(2)}</div>
                                        <button
                                            onClick={() => onRemoveItem(item.product_id, item.warehouse_id)}
                                            className="text-[10px] font-bold text-slate-500 opacity-0 transition-opacity group-hover:opacity-100 hover:text-black"
                                        >
                                            Void
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </S.TicketContainer>

            <S.TicketFooter>
                <S.TotalRow>
                    <span className="text-slate-500">Subtotal</span>
                    <span>PHP {(subtotal / 100).toFixed(2)}</span>
                </S.TotalRow>
                <S.TotalRow>
                    <span className="text-slate-500">Sales Tax</span>
                    <span>PHP {(tax / 100).toFixed(2)}</span>
                </S.TotalRow>
                <div className="my-4 border-t border-dashed border-slate-300" />
                <S.TotalRow bold primary>
                    <span>Grand Total</span>
                    <span>PHP {(total / 100).toFixed(2)}</span>
                </S.TotalRow>
            </S.TicketFooter>
        </S.LeftPanel>
    );
};
