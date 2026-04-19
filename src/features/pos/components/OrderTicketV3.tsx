import React from 'react';
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import * as S from '../pages/POSTerminalV3.styles';

interface CartItem {
    product_id: number;
    sku: string;
    product_name: string;
    price: number;
    quantity: number;
}

interface OrderTicketV3Props {
    items: CartItem[];
    subtotal: number;
    tax: number;
    total: number;
    onUpdateQuantity: (id: number, delta: number) => void;
    onRemoveItem: (id: number) => void;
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
                    <div className="flex flex-col items-center justify-center h-full text-slate-300 opacity-60">
                        <ShoppingBag size={64} strokeWidth={1} />
                        <p className="mt-4 font-semibold uppercase tracking-widest text-[10px]">Order Ticket Empty</p>
                    </div>
                ) : (
                    <table className="w-full text-left">
                        <thead className="sticky top-0 bg-white z-10">
                            <tr className="border-b border-slate-100">
                                <th className="pb-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Product</th>
                                <th className="pb-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-center">Qty</th>
                                <th className="pb-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right">Price</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {items.map((item) => (
                                <tr key={item.product_id} className="group hover:bg-slate-50/50">
                                    <td className="py-4">
                                        <div className="text-xs font-bold text-slate-800 line-clamp-1">{item.product_name}</div>
                                        <div className="text-[10px] text-slate-400 font-medium">{item.sku}</div>
                                    </td>
                                    <td className="py-4">
                                        <div className="flex items-center justify-center gap-3">
                                            <button 
                                                onClick={() => onUpdateQuantity(item.product_id, -1)}
                                                className="h-6 w-6 rounded flex items-center justify-center text-slate-400 hover:text-slate-900 border border-slate-200"
                                            >
                                                <Minus size={12} />
                                            </button>
                                            <span className="text-xs font-bold w-4 text-center">{item.quantity}</span>
                                            <button 
                                                onClick={() => onUpdateQuantity(item.product_id, 1)}
                                                className="h-6 w-6 rounded flex items-center justify-center text-slate-400 hover:text-slate-900 border border-slate-200"
                                            >
                                                <Plus size={12} />
                                            </button>
                                        </div>
                                    </td>
                                    <td className="py-4 text-right">
                                        <div className="text-xs font-bold text-slate-900">₱{((item.price * item.quantity) / 100).toFixed(2)}</div>
                                        <button 
                                            onClick={() => onRemoveItem(item.product_id)}
                                            className="text-[10px] text-red-400 font-bold opacity-0 group-hover:opacity-100 transition-opacity"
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
                    <span className="text-slate-400">Subtotal</span>
                    <span>₱{(subtotal / 100).toFixed(2)}</span>
                </S.TotalRow>
                <S.TotalRow>
                    <span className="text-slate-400">Sales Tax</span>
                    <span>₱{(tax / 100).toFixed(2)}</span>
                </S.TotalRow>
                <div className="my-4 border-t border-slate-200 border-dashed" />
                <S.TotalRow bold primary>
                    <span>Grand Total</span>
                    <span>₱{(total / 100).toFixed(2)}</span>
                </S.TotalRow>
            </S.TicketFooter>
        </S.LeftPanel>
    );
};
