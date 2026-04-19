import { ShoppingCart, Trash2, Minus, Plus } from "lucide-react";
import { useEffect, useState } from "react";

interface CartItem {
  product_id: number;
  sku: string;
  product_name: string;
  price: number;
  quantity: number;
}

interface CartSidebarProps {
  cart: CartItem[];
  subtotal: number;
  tax: number;
  deliveryFee?: number;
  taxPercentage: number;
  onUpdateQuantity: (productId: number, delta: number) => void;
  onRemoveItem: (productId: number) => void;
  onClearCart: () => void;
  onCheckout: () => void;
}

export default function CartSidebar({
  cart,
  subtotal,
  tax,
  deliveryFee = 0,
  taxPercentage,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onCheckout,
}: CartSidebarProps) {
  const total = subtotal + tax + deliveryFee;
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const checkMobile = () => window.innerWidth < 1024;
    setIsMobile(checkMobile());
    window.addEventListener('resize', () => setIsMobile(checkMobile()));
  }, []);

  return (
    <div className="flex h-full flex-col bg-transparent">
      <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
        {cart.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center p-8 opacity-40">
            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-xl bg-slate-50 border border-slate-100 text-slate-400">
              <ShoppingCart size={32} />
            </div>
            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Terminal Idle</h3>
            <p className="mt-2 text-[9px] font-bold text-slate-400 uppercase tracking-tight">Scan items to begin capture</p>
          </div>
        ) : (
          (
            <div className="bg-white border border-slate-100 rounded-xl overflow-hidden shadow-sm">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-100">
                        <tr>
                            <th className="px-5 py-3 text-[9px] font-black uppercase tracking-widest text-slate-400">Inventory</th>
                            <th className="px-5 py-3 text-[9px] font-black uppercase tracking-widest text-slate-400 text-center">Qty</th>
                            <th className="px-5 py-3 text-[9px] font-black uppercase tracking-widest text-slate-400 text-right">Net</th>
                            <th className="px-5 py-3 text-[9px] font-black uppercase tracking-widest text-slate-400 text-center w-[10%]"></th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {cart.map((item) => (
                            <tr key={item.product_id} className="hover:bg-slate-50/50 transition-colors">
                                <td className="px-5 py-3">
                                    <div className="text-[10px] font-bold text-slate-900 uppercase truncate max-w-[120px]">{item.product_name}</div>
                                    <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{item.sku}</div>
                                </td>
                                <td className="px-5 py-3">
                                    <div className="flex items-center justify-center gap-2">
                                        <button onClick={() => onUpdateQuantity(item.product_id, -1)} className="text-slate-400 hover:text-slate-900 active:scale-90"><Minus size={10} /></button>
                                        <span className="text-[10px] font-black text-slate-900 w-4 text-center">{item.quantity}</span>
                                        <button onClick={() => onUpdateQuantity(item.product_id, 1)} className="text-slate-400 hover:text-slate-900 active:scale-90"><Plus size={10} /></button>
                                    </div>
                                </td>
                                <td className="px-5 py-3 text-right">
                                    <div className="text-[10px] font-black text-blue-600">₱{((item.price * item.quantity) / 100).toFixed(2)}</div>
                                </td>
                                <td className="px-5 py-4 text-center">
                                    <button 
                                      onClick={() => onRemoveItem(item.product_id)}
                                      className="text-slate-600 hover:text-rose-500 transition-colors"
                                    >
                                      <Trash2 size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
          )
        )}
      </div>

      <div className="p-8 border-t border-slate-100 space-y-3 bg-slate-50/50">
        <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest">
          <span className="text-slate-400">Net Ledger (Subtotal)</span>
          <span className="text-slate-900">₱{(subtotal / 100).toFixed(2)}</span>
        </div>
        <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest">
          <span className="text-slate-400">Fiscal Contribution ({taxPercentage}%)</span>
          <span className="text-slate-900">₱{(tax / 100).toFixed(2)}</span>
        </div>
        {deliveryFee > 0 && (
          <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest">
            <span className="text-slate-400">Logistics Levy</span>
            <span className="text-slate-900">₱{(deliveryFee / 100).toFixed(2)}</span>
          </div>
        )}
      </div>
    </div>
  );
}
