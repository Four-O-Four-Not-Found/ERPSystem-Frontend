import { ShoppingCart, Trash2, Minus, Plus } from "lucide-react";
import { useEffect, useState } from "react";

interface CartItem {
  product_id: number;
  inventory_id?: string;
  warehouse_id?: string | number;
  warehouse_name?: string;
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
  onUpdateQuantity: (inventoryId: string, delta: number) => void;
  onRemoveItem: (inventoryId: string) => void;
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
            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-xl bg-card border border-border text-mutedForeground">
              <ShoppingCart size={32} />
            </div>
            <h3 className="text-[10px] font-black uppercase tracking-widest text-mutedForeground">Terminal Idle</h3>
            <p className="mt-2 text-[9px] font-bold text-mutedForeground uppercase tracking-tight">Scan items to begin capture</p>
          </div>
        ) : (
          (
            <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm">
                <table className="w-full text-left">
                    <thead className="bg-muted border-b border-border">
                        <tr>
                            <th className="px-5 py-3 text-[9px] font-black uppercase tracking-widest text-mutedForeground">Inventory</th>
                            <th className="px-5 py-3 text-[9px] font-black uppercase tracking-widest text-mutedForeground text-center">Qty</th>
                            <th className="px-5 py-3 text-[9px] font-black uppercase tracking-widest text-mutedForeground text-right">Net</th>
                            <th className="px-5 py-3 text-[9px] font-black uppercase tracking-widest text-mutedForeground text-center w-[10%]"></th>
                        </tr>
                    </thead>
                        <tbody className="divide-y divide-border/50">
                        {cart.map((item) => (
                            <tr key={item.inventory_id || item.product_id} className="hover:bg-muted/50 transition-colors">
                                <td className="px-5 py-3">
                                    <div className="text-[10px] font-bold text-foreground uppercase truncate max-w-[120px]">{item.product_name}</div>
                                    <div className="text-[8px] font-black text-mutedForeground uppercase tracking-widest">ID: #{item.product_id}</div>
                                    <div className="mt-1 flex flex-wrap gap-2">
                                        {item.inventory_id && (
                                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[8px] font-black uppercase tracking-[0.14em] text-slate-600">
                                                Inv #{item.inventory_id}
                                            </span>
                                        )}
                                        {item.warehouse_name ? (
                                            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[8px] font-black uppercase tracking-[0.14em] text-emerald-700">
                                                {item.warehouse_name}
                                            </span>
                                        ) : item.warehouse_id ? (
                                            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[8px] font-black uppercase tracking-[0.14em] text-emerald-700">
                                                WH #{item.warehouse_id}
                                            </span>
                                        ) : null}
                                    </div>
                                </td>
                                <td className="px-5 py-3">
                                    <div className="flex items-center justify-center gap-2">
                                        <button onClick={() => item.inventory_id && onUpdateQuantity(item.inventory_id, -1)} className="text-mutedForeground hover:text-foreground active:scale-90"><Minus size={10} /></button>
                                        <span className="text-[10px] font-black text-foreground w-4 text-center">{item.quantity}</span>
                                        <button onClick={() => item.inventory_id && onUpdateQuantity(item.inventory_id, 1)} className="text-mutedForeground hover:text-foreground active:scale-90"><Plus size={10} /></button>
                                    </div>
                                </td>
                                <td className="px-5 py-3 text-right">
                                    <div className="text-[10px] font-black text-primary">₱{((item.price * item.quantity) / 100).toFixed(2)}</div>
                                </td>
                                <td className="px-5 py-4 text-center">
                                    <button 
                                      onClick={() => item.inventory_id && onRemoveItem(item.inventory_id)}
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

      <div className="p-8 border-t border-border space-y-3 bg-muted/30">
        <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest">
          <span className="text-mutedForeground">Net Ledger (Subtotal)</span>
          <span className="text-foreground">₱{(subtotal / 100).toFixed(2)}</span>
        </div>
        <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest">
          <span className="text-mutedForeground">Fiscal Contribution ({taxPercentage}%)</span>
          <span className="text-foreground">₱{(tax / 100).toFixed(2)}</span>
        </div>
        {deliveryFee > 0 && (
          <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest">
            <span className="text-mutedForeground">Logistics Levy</span>
            <span className="text-foreground">₱{(deliveryFee / 100).toFixed(2)}</span>
          </div>
        )}
      </div>
    </div>
  );
}
