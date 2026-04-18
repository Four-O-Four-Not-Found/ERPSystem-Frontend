import { ShoppingCart, Trash2, Minus, Plus } from "lucide-react";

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
          cart.map((item) => (
            <div key={item.product_id} className="group rounded-[1.5rem] border border-slate-800 bg-slate-900/20 p-5 transition-all hover:bg-slate-800/40 hover:border-slate-700">
              <div className="mb-4 flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="text-xs font-black uppercase tracking-tight text-white line-clamp-2">{item.product_name}</div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-slate-600 mt-1">{item.sku}</div>
                </div>
                <button 
                  onClick={() => onRemoveItem(item.product_id)}
                  className="rounded-xl p-2 text-slate-700 transition-colors hover:bg-red-500/10 hover:text-red-400"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-900 p-1">
                  <button 
                    onClick={() => onUpdateQuantity(item.product_id, -1)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-800 hover:text-white"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="w-8 text-center text-xs font-black text-white">{item.quantity}</span>
                  <button 
                    onClick={() => onUpdateQuantity(item.product_id, 1)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-800 hover:text-white"
                  >
                    <Plus size={14} />
                  </button>
                </div>
                <div className="text-sm font-black text-white tracking-widest">
                  ₱{((item.price * item.quantity) / 100).toFixed(2)}
                </div>
              </div>
            </div>
          ))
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
