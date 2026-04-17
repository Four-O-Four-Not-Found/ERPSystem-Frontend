import { Package, RotateCcw, Pencil, Trash2, ArrowUpDown } from "lucide-react";
import { Product } from "../../../core/types/inventory";
import { ProductStatus } from "../../../core/types/inventory";

interface InventoryTableProps {
  products: Product[];
  isAdmin: boolean;
  isInventoryManager: boolean;
  onOpenRestockModal: (product: Product) => void;
  onOpenEditModal: (product: Product) => void;
  onDeleteProduct: (product: Product) => void;
  loading?: boolean;
}

import { SkeletonBase } from "../../../app/components/ui/skeleton";

const getStatusColor = (s: ProductStatus) =>
  s === "out" ? "bg-red-50 text-red-700 border-red-200" :
  s === "low" ? "bg-orange-50 text-orange-700 border-orange-200" :
  "bg-green-50 text-green-700 border-green-200";

const getStatusLabel = (s: ProductStatus) =>
  s === "out" ? "Out of Stock" :
  s === "low" ? "Low Stock" :
  "In Stock";

export default function InventoryTable({
  products,
  isAdmin,
  isInventoryManager,
  onOpenRestockModal,
  onOpenEditModal,
  onDeleteProduct,
  loading,
}: InventoryTableProps) {
  return (
    <div className="min-h-0 max-h-[70vh] overflow-auto rounded-lg border border-gray-200 bg-white shadow-sm scrollbar-thin scrollbar-thumb-gray-200">
      <table className="w-full border-collapse">
        <thead className="sticky top-0 z-20 bg-gray-50/95 backdrop-blur-sm border-b border-gray-200">
          <tr>
            {["product_name", "category", "unit_of_measure", "location_aisle", "stocks", "status"].map((l: string) => (
              <th key={l} className="px-5 py-3 text-left">
                <button className="flex items-center gap-1 whitespace-nowrap text-xs font-bold text-slate-500 hover:text-slate-900 uppercase tracking-wider">
                  {l === "unit_of_measure" ? "UOM" : l === "location_aisle" ? "LOCATION" : l.split('_').join(' ').toUpperCase()}
                  <ArrowUpDown size={14} className="opacity-30" />
                </button>
              </th>
            ))}
            <th className="px-5 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {loading ? (
            [1, 2, 3, 4, 5, 6, 7, 8].map((i: number) => (
              <tr key={i}>
                {[1, 2, 3, 4, 5, 6, 7].map((j: number) => (
                  <td key={j} className="px-5 py-4">
                    <SkeletonBase width="80%" height="16px" borderRadius="4px" />
                  </td>
                ))}
              </tr>
            ))
          ) : (
            products.map((product: Product) => {
              const pid = product.product_id || (product as any).productId;
              return (
                <tr key={pid} className="hover:bg-gray-50 group">

              <td className="px-5 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded bg-gray-100">
                    <Package size={16} className="text-gray-500" />
                  </div>
                  <div>
                    <span className="block text-sm font-bold text-slate-900 leading-none">
                      {product.product_name}
                    </span>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{product.sku}</span>
                  </div>
                </div>
              </td>
              <td className="px-5 py-4 text-xs font-bold text-slate-500">
                {product.category}
              </td>
              <td className="px-5 py-4 text-xs font-bold text-slate-500 uppercase">
                {product.unit_of_measure}
              </td>
              <td className="px-5 py-4 text-xs font-medium text-slate-400">
                {product.location_aisle}
              </td>
              <td className="px-5 py-4 text-sm font-black text-slate-900">
                {product.stocks} <span className="text-slate-300 font-medium">/ {product.stock_maximum}</span>
              </td>
              <td className="px-5 py-4">
                <span
                  className={`inline-flex rounded-lg border px-2.5 py-1 text-[10px] font-black uppercase tracking-wider ${getStatusColor(
                    product.status
                  )}`}
                >
                  {getStatusLabel(product.status)}
                </span>
              </td>
              <td className="px-5 py-4">
                <div className="flex flex-wrap items-center gap-2">
                  {(isAdmin || isInventoryManager) && (
                    <button
                      onClick={() => onOpenRestockModal(product)}
                      title="Restock via SMS"
                      className="group flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition-all hover:bg-blue-600 hover:text-white"
                    >
                      <RotateCcw size={14} className="transition-transform group-hover:-rotate-45" />
                    </button>
                  )}
                  <button
                    onClick={() => onOpenEditModal(product)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600 transition-all hover:bg-amber-600 hover:text-white"
                  >
                    <Pencil size={14} />
                  </button>
                  {isAdmin && (
                    <button
                      onClick={() => onDeleteProduct(product)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-600 transition-all hover:bg-red-600 hover:text-white"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </td>
              </tr>
            );
          })
        )}
        </tbody>
      </table>
    </div>
  );
}
