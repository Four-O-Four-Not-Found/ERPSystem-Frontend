import { Package, RotateCcw, Pencil, Trash2, ArrowUpDown } from "lucide-react";
import { Product } from "../../../core/types/inventory";
import { ProductStatus } from "../../../core/types/inventory";

interface InventoryTableProps {
  products: Product[];
  isAdmin: boolean;
  isInventoryManager: boolean;
  onOpenRequestModal: (product: Product) => void;
  onOpenEditModal: (product: Product) => void;
  onDeleteProduct: (product: Product) => void;
}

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
  onOpenRequestModal,
  onOpenEditModal,
  onDeleteProduct,
}: InventoryTableProps) {
  return (
    <div className="min-h-0 overflow-auto rounded-lg border border-gray-200 bg-white">
      <table className="w-full">
        <thead className="sticky top-0 z-10 bg-gray-50">
          <tr className="border-b border-gray-200">
            {["product_name", "category", "stocks", "status"].map((l) => (
              <th key={l} className="px-5 py-3 text-left">
                <button className="flex items-center gap-1 whitespace-nowrap text-xs font-medium text-gray-600 hover:text-gray-900">
                  {l}
                  <ArrowUpDown size={14} />
                </button>
              </th>
            ))}
            {!isAdmin && (
              <th className="px-5 py-3 text-left text-xs font-medium text-gray-600">
                Actions
              </th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {products.map((product) => (
            <tr key={product.product_id} className="hover:bg-gray-50">
              <td className="px-5 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded bg-gray-100">
                    <Package size={16} className="text-gray-500" />
                  </div>
                  <span className="text-sm text-gray-900">
                    {product.product_name}
                  </span>
                </div>
              </td>
              <td className="px-5 py-4 text-sm text-gray-600">
                {product.category}
              </td>
              <td className="px-5 py-4 text-sm text-gray-900">
                {product.stocks} / {product.stock_maximum}
              </td>
              <td className="px-5 py-4">
                <span
                  className={`inline-flex rounded border px-2 py-1 text-xs font-medium ${getStatusColor(
                    product.status
                  )}`}
                >
                  {getStatusLabel(product.status)}
                </span>
              </td>
              {!isAdmin && (
                <td className="px-5 py-4">
                  <div className="flex flex-wrap items-center gap-3">
                    {isInventoryManager && (
                      <button
                        onClick={() => onOpenRequestModal(product)}
                        className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700"
                      >
                        <RotateCcw size={14} />
                      </button>
                    )}
                    <button
                      onClick={() => onOpenEditModal(product)}
                      className="inline-flex items-center gap-1 text-sm font-medium text-amber-600 hover:text-amber-700"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => onDeleteProduct(product)}
                      className="inline-flex items-center gap-1 text-sm font-medium text-red-600 hover:text-red-700"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
