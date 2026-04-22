import { X } from "lucide-react";
import { Product, ProductStatus } from "../../../core/types/inventory";
import { Supplier } from "../../../core/types/supplier";
import { Staff } from "../../../core/types/auth";

interface ProductModalProps {
  editingTarget: Product | null;
  productForm: {
    product_id: string;
    sku: string;
    product_name: string;
    category: string;
    stocks: string;
    capacity: string;
    status: ProductStatus;
    price: string;
    added_by: string;
    supplier_id: string;
    unit_of_measure: string;
    weight_kg: string;
  };
  suppliers: Supplier[];
  users: Staff[];
  onSetProductForm: (form: any) => void;
  onStocksChange: (stocks: string) => void;
  onCapacityChange: (capacity: string) => void;
  onSave: () => void;
  onClose: () => void;
}

const getStatusLabel = (s: ProductStatus) =>
  s === "out" ? "Out of Stock" : s === "low" ? "Low Stock" : "In Stock";

export default function ProductModal({
  editingTarget,
  productForm,
  suppliers,
  users,
  onSetProductForm,
  onStocksChange,
  onCapacityChange,
  onSave,
  onClose,
}: ProductModalProps) {
  const selectedSupplierName =
    suppliers.find((s) => String(s.supplier_id) === productForm.supplier_id)
      ?.supplier_name ?? "Not assigned";
  const selectedStaffLabel =
    users.find((s) => s.staff_id === productForm.added_by)?.staff_id ??
    "Not assigned";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3">
      <div className="absolute inset-0 bg-black/45" onClick={onClose} />
      <div className="relative w-full max-w-4xl overflow-hidden rounded-lg border border-white/60 bg-white shadow-[0_30px_80px_rgba(15,23,42,0.24)]">
        <div className="grid lg:grid-cols-[0.95fr_1.35fr]">
          <div className="border-b border-slate-200 bg-gradient-to-br from-emerald-600 via-emerald-500 to-teal-500 p-4 text-white lg:border-b-0 lg:border-r">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-100">
                  Inventory Workspace
                </div>
                <h2 className="mt-2 text-lg font-semibold">
                  {editingTarget ? "Edit Product" : "Add Product"}
                </h2>
                <p className="mt-2 max-w-sm text-xs text-emerald-50/90">
                  {editingTarget
                    ? "Refine product details, stock thresholds, and ownership before saving changes."
                    : "Create a new inventory item with clear stock targets, ownership, and supplier mapping."}
                </p>
              </div>
              <button
                onClick={onClose}
                className="rounded-lg border border-white/20 bg-white/10 p-2 text-white transition hover:bg-white/20"
              >
                <X size={20} />
              </button>
            </div>
            <div className="mt-6 space-y-3">
              <div className="rounded-lg border border-white/15 bg-white/10 p-3">
                <div className="text-xs uppercase tracking-[0.18em] text-emerald-100">
                  Status Preview
                </div>
                <div
                  className={`mt-3 inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${
                    productForm.status === "in_stock"
                      ? "border-emerald-200/50 bg-emerald-50 text-emerald-700"
                      : productForm.status === "low"
                      ? "border-amber-200/50 bg-amber-50 text-amber-700"
                      : "border-red-200/50 bg-red-50 text-red-700"
                  }`}
                >
                  {getStatusLabel(productForm.status)}
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 text-sm text-emerald-50/95">
                  <div className="rounded-lg bg-white/10 p-3">
                    <div className="text-xs uppercase tracking-[0.16em] text-emerald-100">
                      Current Stocks
                    </div>
                    <div className="mt-1 text-lg font-semibold">
                      {productForm.stocks || "0"}
                    </div>
                  </div>
                  <div className="rounded-lg bg-white/10 p-3">
                    <div className="text-xs uppercase tracking-[0.16em] text-emerald-100">
                      Capacity
                    </div>
                    <div className="mt-1 text-lg font-semibold">
                      {productForm.capacity || "0"}
                    </div>
                  </div>
                </div>
              </div>
              <div className="rounded-lg border border-white/15 bg-white/10 p-3">
                <div className="text-xs uppercase tracking-[0.18em] text-emerald-100">
                  Assignment
                </div>
                <div className="mt-3 space-y-2 text-sm text-emerald-50/95">
                  <div className="flex items-center justify-between gap-4">
                    <span>Handled by</span>
                    <span className="font-semibold">{selectedStaffLabel}</span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span>Supplier</span>
                    <span className="text-right font-semibold">
                      {selectedSupplierName}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span>Price</span>
                    <span className="font-semibold">
                      {productForm.price
                        ? `₱ ${Number(productForm.price).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                        : "₱ 0.00"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="bg-white">
            <div className="border-b border-slate-200 px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-base font-semibold text-slate-900">
                    Product Details
                  </div>
                  <div className="mt-1 text-sm text-slate-500">
                    Use complete, readable product information so the inventory
                    list stays clean.
                  </div>
                </div>
                <div className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                  {editingTarget
                    ? `Product #${editingTarget.product_id}`
                    : "New product draft"}
                </div>
              </div>
            </div>
            <div className="max-h-[68vh] overflow-y-auto px-4 py-4">
              <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <label className="space-y-2">
                    <span className="text-sm font-medium text-slate-700">
                      Product ID
                    </span>
                    <input
                      value={
                        productForm.product_id || "Auto-generated on save"
                      }
                      disabled
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500"
                    />
                  </label>
                  <label className="space-y-2">
                    <span className="text-sm font-medium text-slate-700">
                      SKU
                    </span>
                    <input
                      value={productForm.sku}
                      onChange={(e) =>
                        onSetProductForm({ ...productForm, sku: e.target.value })
                      }
                      placeholder="HW-1020"
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-emerald-300 focus:ring-2 focus:ring-emerald-100"
                    />
                  </label>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <label className="space-y-2 md:col-span-2">
                    <span className="text-sm font-medium text-slate-700">
                      Product Name
                    </span>
                    <input
                      value={productForm.product_name}
                      onChange={(e) =>
                        onSetProductForm({
                          ...productForm,
                          product_name: e.target.value,
                        })
                      }
                      placeholder="Industrial Drill Press"
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-emerald-300 focus:ring-2 focus:ring-emerald-100"
                    />
                  </label>
                  <label className="space-y-2">
                    <span className="text-sm font-medium text-slate-700">
                      Category
                    </span>
                    <select
                      value={productForm.category}
                      onChange={(e) =>
                        onSetProductForm({
                          ...productForm,
                          category: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-emerald-300 focus:ring-2 focus:ring-emerald-100"
                    >
                      <option value="">Select Category</option>
                      <option value="Hand Tools">Hand Tools</option>
                      <option value="Power Tools">Power Tools</option>
                      <option value="Fasteners">Fasteners & Hardware</option>
                      <option value="Electrical">Electrical</option>
                      <option value="Plumbing">Plumbing</option>
                      <option value="Structural">Structural & Building</option>
                      <option value="Safety Gear">Safety Gear</option>
                      <option value="Paint">Paint & Adhesives</option>
                    </select>
                  </label>
                  <label className="space-y-2">
                    <span className="text-sm font-medium text-slate-700">
                      Price
                    </span>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">₱</span>
                      <input
                        type="number"
                        value={productForm.price}
                        onChange={(e) =>
                          onSetProductForm({
                            ...productForm,
                            price: e.target.value,
                          })
                        }
                        placeholder="8999"
                        className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-2 text-sm text-slate-900 outline-none transition focus:border-emerald-300 focus:ring-2 focus:ring-emerald-100"
                      />
                    </div>
                  </label>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <label className="space-y-2">
                    <span className="text-sm font-medium text-slate-700">
                      Unit of Measure
                    </span>
                    <select
                      value={productForm.unit_of_measure}
                      onChange={(e) =>
                        onSetProductForm({
                          ...productForm,
                          unit_of_measure: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-emerald-300 focus:ring-2 focus:ring-emerald-100"
                    >
                      <option value="piece">Piece (pc)</option>
                      <option value="pack">Pack</option>
                      <option value="box">Box</option>
                      <option value="kg">Kilogram (kg)</option>
                      <option value="meter">Meter (m)</option>
                      <option value="liter">Liter (L)</option>
                      <option value="roll">Roll</option>
                      <option value="set">Set</option>
                      <option value="pair">Pair</option>
                      <option value="bundle">Bundle</option>
                    </select>
                  </label>
                  <label className="space-y-2">
                    <span className="text-sm font-medium text-slate-700">
                      Weight (kg)
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      value={productForm.weight_kg}
                      onChange={(e) =>
                        onSetProductForm({
                          ...productForm,
                          weight_kg: e.target.value,
                        })
                      }
                      placeholder="0.00"
                      className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-300 focus:ring-4 focus:ring-emerald-100"
                    />
                  </label>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <div className="mb-4 text-sm font-semibold text-slate-900">
                    Stock Configuration
                  </div>
                  <div className="grid gap-4 md:grid-cols-3">
                    <label className="space-y-2">
                      <span className="text-sm font-medium text-slate-700">
                        Current Stocks
                      </span>
                      <input
                        type="number"
                        value={productForm.stocks}
                        onChange={(e) => onStocksChange(e.target.value)}
                        placeholder="145"
                        className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-300 focus:ring-4 focus:ring-emerald-100"
                      />
                    </label>
                    <label className="space-y-2">
                      <span className="text-sm font-medium text-slate-700">
                        Capacity
                      </span>
                      <input
                        type="number"
                        value={productForm.capacity}
                        onChange={(e) => onCapacityChange(e.target.value)}
                        placeholder="50"
                        className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-300 focus:ring-4 focus:ring-emerald-100"
                      />
                    </label>
                    <label className="space-y-2">
                      <span className="text-sm font-medium text-slate-700">
                        Status
                      </span>
                      <select
                        value={productForm.status}
                        onChange={(e) =>
                          onSetProductForm({
                            ...productForm,
                            status: e.target.value as ProductStatus,
                          })
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-300 focus:ring-4 focus:ring-emerald-100"
                      >
                        <option value="in_stock">In Stock</option>
                        <option value="low">Low Stock</option>
                        <option value="out">Out of Stock</option>
                      </select>
                    </label>
                  </div>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <label className="space-y-2">
                    <span className="text-sm font-medium text-slate-700">
                      Added By
                    </span>
                    <select
                      value={productForm.added_by}
                      onChange={(e) =>
                        onSetProductForm({
                          ...productForm,
                          added_by: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-300 focus:ring-4 focus:ring-emerald-100"
                    >
                      {users.map((staff) => (
                        <option key={staff.staff_id} value={staff.staff_id}>
                          {staff.staff_id}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-2">
                    <span className="text-sm font-medium text-slate-700">
                      Supplier
                    </span>
                    <select
                      value={productForm.supplier_id}
                      onChange={(e) =>
                        onSetProductForm({
                          ...productForm,
                          supplier_id: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-300 focus:ring-4 focus:ring-emerald-100"
                    >
                      <option value="">No supplier</option>
                      {suppliers.map((supplier) => (
                        <option
                           key={supplier.supplier_id}
                           value={supplier.supplier_id}
                        >
                           {supplier.supplier_name} (ID: {supplier.supplier_id})
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>
            </div>
            <div className="flex flex-col-reverse gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-end">
              <button
                onClick={onClose}
                className="rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={onSave}
                className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700"
              >
                {editingTarget ? "Save Changes" : "Insert Product"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
