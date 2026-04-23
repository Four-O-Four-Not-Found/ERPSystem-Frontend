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
    <div className="bg-white border border-slate-100 rounded-xl overflow-hidden shadow-sm">
      <table className="w-full text-left table-fixed">
        <thead className="bg-slate-50 border-b border-slate-100">
          <tr>
            <th className="px-5 py-4 text-[9px] font-black uppercase tracking-widest text-slate-400 w-[15%]">ID</th>
            <th className="px-5 py-4 text-[9px] font-black uppercase tracking-widest text-slate-400">Product Name</th>
            <th className="px-5 py-4 text-[9px] font-black uppercase tracking-widest text-slate-400 w-[20%] text-right">Unit Price</th>
            <th className="px-5 py-4 text-[9px] font-black uppercase tracking-widest text-slate-400 w-[15%] text-right">Inventory</th>
            <th className="px-5 py-4 text-[9px] font-black uppercase tracking-widest text-slate-400 w-[10%] text-center">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {products.map(product => {
            const available = getAvailableStocks(product.product_id);
            const isOutOfStock = available <= 0;
            const warehouseCount = product.inventory_levels?.length || 0;
            const hasMultipleWarehouses = warehouseCount > 1;
            return (
              <tr 
                key={product.product_id} 
                className={cn(
                    "hover:bg-slate-50/50 transition-colors border-b border-slate-50 last:border-0",
                    isOutOfStock && "opacity-40"
                )}
              >
                  <td className="px-5 py-4">
                      <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">#{product.product_id}</div>
                  </td>
                  <td className="px-5 py-4">
                      <div className="text-[11px] font-bold text-slate-900 uppercase line-clamp-1">{product.product_name}</div>
                      <div className="text-[9px] font-black text-slate-400 uppercase mt-1 tracking-widest">{product.category}</div>
                      <div className="mt-2 flex flex-wrap gap-2">
                          <span className="rounded-full bg-slate-100 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-slate-600">
                              {warehouseCount > 0 ? `${warehouseCount} warehouse${warehouseCount === 1 ? "" : "s"}` : "No inventory linked"}
                          </span>
                          {hasMultipleWarehouses && (
                              <span className="rounded-full bg-amber-100 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-amber-700">
                                  Choose inventory source
                              </span>
                          )}
                      </div>
                  </td>
                  <td className="px-5 py-4 text-right">
                      <div className="text-[11px] font-black text-blue-600">₱{(product.price / 100).toFixed(2)}</div>
                  </td>
                  <td className="px-5 py-4 text-right">
                      <div className={cn(
                          "text-[10px] font-bold uppercase tracking-widest",
                          isOutOfStock ? "text-rose-500" : "text-slate-500"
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
