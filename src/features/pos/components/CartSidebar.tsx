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
          <div className="flex h-full flex-col items-center justify-center text-center p-8 opacity-20">
            <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-slate-800 text-slate-500">
              <ShoppingCart size={40} />
            </div>
            <h3 className="text-sm font-black uppercase tracking-widest text-slate-400">Empty Basket</h3>
            <p className="mt-2 text-[10px] font-bold text-slate-600 uppercase tracking-tight">Scan items to begin terminal session</p>
          </div>
        ) : (
          (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-slate-800/50 border-b border-slate-800">
                        <tr>
                            <th className="px-5 py-4 text-[9px] font-black uppercase tracking-widest text-slate-500">Inventory Item</th>
                            <th className="px-5 py-4 text-[9px] font-black uppercase tracking-widest text-slate-500 text-center">Qty</th>
                            <th className="px-5 py-4 text-[9px] font-black uppercase tracking-widest text-slate-500 text-right">Extended</th>
                            <th className="px-5 py-4 text-[9px] font-black uppercase tracking-widest text-slate-500 text-center w-[10%]"></th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50">
                        {cart.map((item) => (
                            <tr key={item.product_id} className="hover:bg-slate-800/20 transition-colors">
                                <td className="px-5 py-4">
                                    <div className="text-[11px] font-bold text-white uppercase truncate max-w-[150px]">{item.product_name}</div>
                                    <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{item.sku}</div>
                                </td>
                                <td className="px-5 py-4">
                                    <div className="flex items-center justify-center gap-3">
                                        <button onClick={() => onUpdateQuantity(item.product_id, -1)} className="text-slate-500 hover:text-white active:scale-90"><Minus size={12} /></button>
                                        <span className="text-[11px] font-black text-white w-4 text-center">{item.quantity}</span>
                                        <button onClick={() => onUpdateQuantity(item.product_id, 1)} className="text-slate-500 hover:text-white active:scale-90"><Plus size={12} /></button>
                                    </div>
                                </td>
                                <td className="px-5 py-4 text-right">
                                    <div className="text-[11px] font-black text-blue-400">₱{((item.price * item.quantity) / 100).toFixed(2)}</div>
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

      <div className="p-8 border-t border-slate-800 space-y-3 bg-slate-900/20">
        <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
          <span className="text-slate-600">Subtotal</span>
          <span className="text-slate-400">₱{(subtotal / 100).toFixed(2)}</span>
        </div>
        <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
          <span className="text-slate-600">Tax ({taxPercentage}%)</span>
          <span className="text-slate-400">₱{(tax / 100).toFixed(2)}</span>
        </div>
        {deliveryFee > 0 && (
          <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
            <span className="text-slate-600">Delivery Fee</span>
            <span className="text-slate-400">₱{(deliveryFee / 100).toFixed(2)}</span>
          </div>
        )}
      </div>
    </div>
  );
}
