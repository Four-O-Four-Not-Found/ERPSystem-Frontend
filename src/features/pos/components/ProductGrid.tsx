import { Package } from "lucide-react";
import { Product } from "../../../core/types/inventory";

interface ProductGridProps {
  products: Product[];
  onAddToCart: (product: Product) => void;
  getAvailableStocks: (productId: number) => number;
}

export default function ProductGrid({
  products,
  onAddToCart,
  getAvailableStocks,
}: ProductGridProps) {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {products.map((product) => {
        const available = getAvailableStocks(product.product_id);
        const isOutOfStock = available <= 0;

        return (
          <button
            key={product.product_id}
            onClick={() => onAddToCart(product)}
            disabled={isOutOfStock}
            className="group relative flex flex-col overflow-hidden rounded-[2rem] border border-slate-800 bg-slate-900/40 p-5 transition-all hover:bg-slate-800 hover:border-blue-500/50 hover:shadow-[0_20px_40px_rgba(0,0,0,0.4)] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <div className="mb-4 flex items-start justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-800 text-slate-500 transition-colors group-hover:bg-blue-600/20 group-hover:text-blue-400">
                <Package size={22} />
              </div>
              <div className="text-right">
                <div className={`text-[9px] font-black uppercase tracking-widest ${isOutOfStock ? "text-red-500" : "text-slate-600"}`}>
                  Stock
                </div>
                <div className={`text-xs font-black ${isOutOfStock ? "text-red-400" : "text-slate-200"}`}>
                  {available} {product.unit_of_measure}
                </div>
              </div>
            </div>
            <div className="mb-1 line-clamp-2 min-h-[2.5rem] text-sm font-bold text-slate-200 tracking-tight leading-snug">
              {product.product_name}
            </div>
            <div className="mb-4 text-[10px] font-black uppercase tracking-widest text-slate-600">
              {product.category}
            </div>
            <div className="mt-auto flex items-center justify-between pt-4 border-t border-slate-800">
              <div className="text-lg font-black text-white tracking-tighter">
                ₱{(product.price / 100).toFixed(2)}
              </div>
              <div className="rounded-full bg-blue-600/20 px-3 py-1 text-[9px] font-black uppercase tracking-widest text-blue-400 opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0">
                + Add
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
