import { Package, Plus } from "lucide-react";
import { Product } from "../../../core/types/inventory";
import { useEffect, useState } from "react";
import { cn } from "../../../app/components/ui/utils";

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
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-[2rem] overflow-hidden">
      <table className="w-full text-left table-fixed">
        <thead className="bg-slate-800/50 border-b border-slate-800">
          <tr>
            <th className="px-5 py-4 text-[9px] font-black uppercase tracking-widest text-slate-500 w-[15%]">SKU</th>
            <th className="px-5 py-4 text-[9px] font-black uppercase tracking-widest text-slate-500">Product Name</th>
            <th className="px-5 py-4 text-[9px] font-black uppercase tracking-widest text-slate-500 w-[20%] text-right">Unit Price</th>
            <th className="px-5 py-4 text-[9px] font-black uppercase tracking-widest text-slate-500 w-[15%] text-right">Stock</th>
            <th className="px-5 py-4 text-[9px] font-black uppercase tracking-widest text-slate-500 w-[10%] text-center">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/50">
          {products.map(product => {
            const available = getAvailableStocks(product.product_id);
            const isOutOfStock = available <= 0;
            return (
              <tr 
                key={product.product_id} 
                className={cn(
                    "hover:bg-slate-800/30 transition-colors border-b border-slate-800/30 last:border-0",
                    isOutOfStock && "opacity-40"
                )}
              >
                  <td className="px-5 py-4">
                      <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{product.sku}</div>
                  </td>
                  <td className="px-5 py-4">
                      <div className="text-[11px] font-bold text-slate-200 uppercase line-clamp-1">{product.product_name}</div>
                      <div className="text-[9px] font-black text-slate-600 uppercase mt-1">{product.category}</div>
                  </td>
                  <td className="px-5 py-4 text-right">
                      <div className="text-[11px] font-black text-blue-400">₱{(product.price / 100).toFixed(2)}</div>
                  </td>
                  <td className="px-5 py-4 text-right">
                      <div className={cn(
                          "text-[10px] font-bold uppercase",
                          isOutOfStock ? "text-red-500" : "text-slate-500"
                      )}>
                          {available} {product.unit_of_measure}
                      </div>
                  </td>
                  <td className="px-5 py-4 text-center">
                      <button 
                        disabled={isOutOfStock}
                        onClick={() => onAddToCart(product)}
                        className="h-9 w-9 rounded-xl bg-blue-600 border border-blue-500/50 text-white flex items-center justify-center active:scale-95 hover:bg-blue-500 transition-all mx-auto shadow-lg shadow-blue-900/20"
                      >
                          <Plus size={16} />
                      </button>
                  </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
