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
    <div className="flex h-full flex-col bg-white border-l border-slate-200 shadow-2xl">
      <div className="border-b border-slate-100 p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <ShoppingCart size={20} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Current Order</h2>
            <p className="text-xs font-medium text-slate-400">
              {cart.reduce((sum, i) => sum + i.quantity, 0)} items in basket
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {cart.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center p-8">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-50 text-slate-300">
              <ShoppingCart size={32} />
            </div>
            <h3 className="text-sm font-semibold text-slate-900">Your cart is empty</h3>
            <p className="mt-1 text-xs text-slate-500">Pick some products from the grid to start a new order.</p>
          </div>
        ) : (
          cart.map((item) => (
            <div key={item.product_id} className="group rounded-3xl border border-slate-100 bg-slate-50/50 p-4 transition-colors hover:bg-white hover:border-blue-100">
              <div className="mb-3 flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="text-sm font-semibold text-slate-900">{item.product_name}</div>
                  <div className="text-[11px] font-medium text-slate-400">{item.sku}</div>
                </div>
                <button 
                  onClick={() => onRemoveItem(item.product_id)}
                  className="rounded-xl p-2 text-slate-300 transition-colors hover:bg-red-50 hover:text-red-500"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1 rounded-2xl border border-slate-200 bg-white p-1">
                  <button 
                    onClick={() => onUpdateQuantity(item.product_id, -1)}
                    className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-50"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="w-8 text-center text-sm font-bold text-slate-900">{item.quantity}</span>
                  <button 
                    onClick={() => onUpdateQuantity(item.product_id, 1)}
                    className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-50"
                  >
                    <Plus size={14} />
                  </button>
                </div>
                <div className="text-sm font-bold text-slate-900">
                  {((item.price * item.quantity) / 100).toFixed(2)}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="border-t border-slate-100 bg-white p-6">
        <div className="mb-6 space-y-3">
          <div className="flex justify-between text-sm">
            <span className="font-medium text-slate-500">Subtotal</span>
            <span className="font-bold text-slate-900">{(subtotal / 100).toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="font-medium text-slate-500">Tax ({taxPercentage}%)</span>
            <span className="font-bold text-slate-900">{(tax / 100).toFixed(2)}</span>
          </div>
          {deliveryFee > 0 && (
            <div className="flex justify-between text-sm">
              <span className="font-medium text-slate-500">Delivery Fee</span>
              <span className="font-bold text-slate-900">{(deliveryFee / 100).toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between pt-4 border-t border-slate-100">
            <span className="text-sm font-bold text-slate-900 uppercase tracking-wider">Total</span>
            <span className="text-2xl font-black text-slate-900">{(total / 100).toFixed(2)}</span>
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <button
            disabled={cart.length === 0}
            onClick={onCheckout}
            className="w-full rounded-2xl bg-blue-600 py-4 text-sm font-bold text-white shadow-lg shadow-blue-200 transition-all hover:bg-blue-700 hover:shadow-blue-300 disabled:bg-slate-200 disabled:shadow-none disabled:cursor-not-allowed"
          >
            Checkout Order
          </button>
          <button
            disabled={cart.length === 0}
            onClick={onClearCart}
            className="w-full rounded-2xl bg-slate-50 py-3 text-xs font-bold text-slate-500 transition-colors hover:bg-red-50 hover:text-red-500 disabled:opacity-50"
          >
            Clear Basket
          </button>
        </div>
      </div>
    </div>
  );
}
