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
            className="group relative flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white p-4 transition-all hover:border-blue-400 hover:shadow-[0_12px_24px_rgba(15,23,42,0.08)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <div className="mb-4 flex items-start justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-50 text-slate-400 transition-colors group-hover:bg-blue-50 group-hover:text-blue-500">
                <Package size={24} />
              </div>
              <div className="text-right">
                <div className={`text-[10px] font-bold uppercase tracking-wider ${isOutOfStock ? "text-red-500" : "text-slate-400"}`}>
                  Stocks
                </div>
                <div className={`text-sm font-bold ${isOutOfStock ? "text-red-600" : "text-slate-900"}`}>
                  {available}
                </div>
              </div>
            </div>
            <div className="mb-1 line-clamp-2 min-h-[2.5rem] text-sm font-semibold text-slate-900">
              {product.product_name}
            </div>
            <div className="mb-4 text-xs font-medium text-slate-400">
              {product.category}
            </div>
            <div className="mt-auto flex items-center justify-between pt-3 border-t border-slate-100">
              <div className="text-lg font-bold text-slate-900">
                {(product.price / 100).toFixed(2)}
              </div>
              <div className="rounded-full bg-blue-50 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity">
                Add to Cart
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
