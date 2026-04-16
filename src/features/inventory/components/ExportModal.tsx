import { X } from "lucide-react";
import { Supplier } from "../../../core/types/supplier";
import { Product } from "../../../core/types/inventory";

interface ExportModalProps {
  exportFilters: any;
  categories: string[];
  suppliers: Supplier[];
  products: Product[];
  previewRows: any[];
  onSetExportFilters: (filters: any) => void;
  onReset: () => void;
  onExport: () => void;
  onClose: () => void;
  getStatusColor: (s: any) => string;
  getStatusLabel: (s: any) => string;
}

export default function ExportModal({
  exportFilters,
  categories,
  suppliers,
  products,
  previewRows,
  onSetExportFilters,
  onReset,
  onExport,
  onClose,
  getStatusColor,
  getStatusLabel,
}: ExportModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/45" onClick={onClose} />
      <div className="relative flex max-h-[86vh] w-full max-w-6xl flex-col overflow-hidden rounded-[2rem] bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Export Inventory Report</h2>
            <p className="mt-1 text-sm text-slate-500">Filter what to export, preview the results, then generate a PDF report.</p>
          </div>
          <button onClick={onClose} className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
            <X size={20} />
          </button>
        </div>
        <div className="grid min-h-0 flex-1 lg:grid-cols-[22rem_minmax(0,1fr)]">
          <div className="border-b border-slate-200 bg-slate-50/70 p-6 lg:border-b-0 lg:border-r">
            <div className="space-y-5 overflow-y-auto lg:max-h-[68vh]">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Report Type</label>
                <select
                  value={exportFilters.dataset}
                  onChange={(e) => onSetExportFilters({ ...exportFilters, dataset: e.target.value })}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="products">Products</option>
                  <option value="inventory_history">Inventory History</option>
                  <option value="restock_requests">Restock Requests</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Search</label>
                <input
                  value={exportFilters.search}
                  onChange={(e) => onSetExportFilters({ ...exportFilters, search: e.target.value })}
                  placeholder="Search name, SKU, PO, request..."
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              {exportFilters.dataset === "products" && (
                <>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Stock Status</label>
                    <select
                      value={exportFilters.status}
                      onChange={(e) => onSetExportFilters({ ...exportFilters, status: e.target.value })}
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="all">All Status</option>
                      <option value="in_stock">In Stock</option>
                      <option value="low">Low Stock</option>
                      <option value="out">Out of Stock</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Category</label>
                    <select
                      value={exportFilters.category}
                      onChange={(e) => onSetExportFilters({ ...exportFilters, category: e.target.value })}
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      {categories.map((category) => (
                        <option key={category} value={category}>
                          {category === "all" ? "All Categories" : category}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}
              {/* Other filters for history and requests... (Simplified for brevity or can be expanded) */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Supplier</label>
                <select
                  value={exportFilters.supplierId}
                  onChange={(e) => onSetExportFilters({ ...exportFilters, supplierId: e.target.value })}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="all">All Suppliers</option>
                  {suppliers.map((supplier) => (
                    <option key={supplier.supplier_id} value={supplier.supplier_id}>
                      {supplier.supplier_name}
                    </option>
                  ))}
                </select>
              </div>
              <button onClick={onReset} className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-100">Reset Filters</button>
            </div>
          </div>
          <div className="flex min-h-0 flex-col bg-white">
            <div className="border-b border-slate-200 px-6 py-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-lg font-semibold text-slate-900">Preview</div>
                  <div className="mt-1 text-sm text-slate-500">Showing {previewRows.length} matching records for the current export.</div>
                </div>
              </div>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
              <div className="overflow-hidden rounded-3xl border border-slate-200">
                <table className="min-w-full">
                  <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                    {/* Simplified head based on dataset */}
                    <tr>
                    <th className="px-4 py-3">Record Info</th>
                    <th className="px-4 py-3">Status/Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {previewRows.slice(0, 10).map((row, idx) => (
                      <tr key={idx}>
                        <td className="px-4 py-3 text-sm">{row.product_name || row.request_id || row.id}</td>
                        <td className="px-4 py-3 text-sm">{row.status || row.action}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="flex flex-col gap-3 border-t border-slate-200 px-6 py-5 sm:flex-row sm:items-center sm:justify-end">
              <button onClick={onClose} className="rounded-2xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">Cancel</button>
              <button onClick={onExport} disabled={previewRows.length === 0} className="rounded-2xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300">Export PDF</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
