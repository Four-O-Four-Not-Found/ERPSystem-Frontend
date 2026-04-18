import { Package, RotateCcw, Pencil, Trash2, ArrowUpDown, Plus } from "lucide-react";
import { Product, ProductView, ProductStatus } from "../../../core/types/inventory";

import { InventoryTableProps } from "./InventoryTable.types";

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
  onOpenAddModal,
  loading,
}: InventoryTableProps & { onOpenAddModal: () => void }) {
  return (
    <div className="flex-1 flex flex-col min-h-0 rounded-[1.5rem] border border-gray-200 bg-white shadow-sm overflow-hidden border-t-4 border-t-emerald-600">
      <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-gray-50/30">
        <div>
          <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest">Catalog Overview</h2>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Manage enterprise product definitions.</p>
        </div>
        <button 
          onClick={onOpenAddModal}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 text-white text-[10px] font-black uppercase tracking-widest shadow-lg shadow-emerald-100 active:scale-95 transition-all"
        >
          <Plus size={16} />
          Provision Product
        </button>
      </div>
      <div className="flex-1 overflow-auto scrollbar-thin scrollbar-thumb-gray-200">
        <table className="w-full border-separate border-spacing-0">
          <thead className="sticky top-0 z-20 bg-gray-50/95 backdrop-blur-sm shadow-[0_1px_0_0_rgba(226,232,240,1)]">
            <tr>
              {[
                { label: "Product Info", key: "product_name" },
                { label: "Category", key: "category" },
                { label: "UOM", key: "unit_of_measure" },
                { label: "Location", key: "location_aisle" },
                { label: "Stocks", key: "stocks" },
                { label: "Status", key: "status" }
              ].map((col) => (
                <th key={col.key} className="px-6 py-4">
                  <button className="flex items-center gap-1 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-slate-900 transition-colors">
                    {col.label}
                    <ArrowUpDown size={12} className="opacity-30" />
                  </button>
                </th>
              ))}
              <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              [1, 2, 3, 4, 5, 6, 7, 8].map((i: number) => (
                <tr key={i}>
                  {[1, 2, 3, 4, 5, 6, 7].map((j: number) => (
                    <td key={j} className="px-6 py-4">
                      <SkeletonBase width="80%" height="16px" borderRadius="4px" />
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              products.map((product: ProductView) => {
                return (
                  <tr key={product.product_id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded bg-gray-100">
                          <Package size={16} className="text-gray-500" />
                        </div>
                        <div>
                          <span className="block text-sm font-black text-slate-900 group-hover:text-emerald-600 transition-colors">
                            {product.product_name}
                          </span>
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{product.sku}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      {product.category}
                    </td>
                    <td className="px-6 py-4 text-[10px] font-black text-slate-700 uppercase tracking-widest">
                      {product.unit_of_measure}
                    </td>
                    <td className="px-6 py-4 text-xs font-bold text-slate-400">
                      {product.location_aisle}
                    </td>
                    <td className="px-6 py-4 text-sm font-black text-slate-900">
                      {product.stocks} <span className="text-slate-300 font-medium">/ {product.stock_maximum}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-widest border ${getStatusColor(product.status)}`}>
                        {getStatusLabel(product.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-end items-center gap-2">
                        {(isAdmin || isInventoryManager) && (
                          <button
                            onClick={() => onOpenRestockModal(product)}
                            className="flex h-9 w-9 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 transition-all hover:bg-blue-600 hover:text-white"
                          >
                            <RotateCcw size={14} />
                          </button>
                        )}
                        <button
                          onClick={() => onOpenEditModal(product)}
                          className="flex h-9 w-9 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 transition-all hover:bg-amber-600 hover:text-white"
                        >
                          <Pencil size={14} />
                        </button>
                        {isAdmin && (
                          <button
                            onClick={() => onDeleteProduct(product)}
                            className="flex h-9 w-9 items-center justify-center rounded-2xl bg-rose-50 text-rose-400 transition-all hover:bg-rose-600 hover:text-white"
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
    </div>
  );
}
