import React, { useState } from "react";
import { X, Smartphone, ShoppingBag, Calculator } from "lucide-react";
import { ProductView } from "../../../core/types/inventory";
import { Supplier } from "../../../core/types/supplier";

interface RestockModalProps {
  product: ProductView;
  suppliers: Supplier[];
  onClose: () => void;
  onSubmit: (data: {
    supplierId: string;
    quantity: number;
    unitCost: number;
    warehouseId?: string;
    notes?: string;
  }) => void;
}

export default function RestockModal({
  product,
  suppliers,
  onClose,
  onSubmit,
}: RestockModalProps) {
  const [selectedSupplierId, setSelectedSupplierId] = useState<string>(
    product.supplier_id ? String(product.supplier_id) : ""
  );
  const [selectedWarehouseId, setSelectedWarehouseId] = useState<string>(
    product.inventory_levels?.[0]?.warehouse_id ? String(product.inventory_levels[0].warehouse_id) : ""
  );
  const [quantity, setQuantity] = useState<string>("100");
  const [unitCost, setUnitCost] = useState<string>((product.price / 100).toFixed(2));
  const [notes, setNotes] = useState<string>("");

  const totalCost = Number(quantity) * Number(unitCost);
  const selectedInventoryLevel = product.inventory_levels?.find(
    (level) => String(level.warehouse_id) === String(selectedWarehouseId),
  ) || product.inventory_levels?.[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSupplierId || !quantity || !unitCost) return;
    if (!product.inventory_levels?.length) return;

    onSubmit({
      supplierId: selectedSupplierId,
      quantity: Number(quantity),
      unitCost: Number(unitCost) * 100, // Convert back to cents
      warehouseId: selectedWarehouseId || undefined,
      notes,
    });
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center p-2 bg-slate-900/40 backdrop-blur-sm sm:items-center sm:p-3 animate-in fade-in duration-300">
      <div className="w-full max-w-lg rounded-t-[1.5rem] bg-white p-4 shadow-2xl shadow-slate-200/50 animate-in zoom-in-95 duration-300 sm:rounded-[1.25rem] sm:p-5">
        <div className="mb-4 flex items-center justify-between sm:mb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <ShoppingBag size={20} />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-900 leading-none">Create Request Order</h2>
              <p className="mt-1 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Submit for Admin Approval</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-50 hover:text-slate-900"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mb-4 rounded-lg border border-slate-100 bg-slate-50 p-4 sm:mb-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <div>
                    <h3 className="text-sm font-bold text-slate-900">{product.product_name}</h3>
                    <p className="text-[11px] font-bold text-slate-400 mt-0.5">ID: #{product.product_id}</p>
                    {selectedInventoryLevel && (
                      <div className="mt-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2">
                        <p className="text-[10px] font-black uppercase tracking-[0.16em] text-emerald-700">
                          Selected Inventory Source
                        </p>
                        <p className="mt-1 text-[11px] font-bold text-emerald-700">
                          Inventory: #{selectedInventoryLevel.inventory_level_id}
                        </p>
                        <p className="text-[11px] font-bold text-emerald-700">
                          Warehouse: #{selectedInventoryLevel.warehouse_id}
                          {selectedInventoryLevel.warehouse?.warehouse_name
                            ? ` | ${selectedInventoryLevel.warehouse.warehouse_name}`
                            : ""}
                        </p>
                      </div>
                    )}
                    {!product.inventory_levels?.length && (
                      <p className="text-[11px] font-bold text-rose-600 mt-0.5">
                        Select a warehouse inventory row first.
                      </p>
                    )}
                </div>
                <div className="text-right">
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">Current Stock</p>
                    <span className={`inline-flex rounded-xl px-2.5 py-1 text-xs font-black ${
                        product.stocks <= 10 ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'
                    }`}>
                        {product.stocks} units
                    </span>
                </div>
            </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">
              Select Target Supplier
            </label>
            <select
              value={selectedSupplierId}
              onChange={(e) => setSelectedSupplierId(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-900 outline-none transition-all focus:border-blue-400 focus:ring-2 focus:ring-blue-400/5"
              required
            >
              <option value="">Choose a supplier...</option>
              {suppliers.map((s) => (
                <option key={s.supplier_id} value={s.supplier_id}>
                  {s.supplier_name}
                </option>
              ))}
            </select>
          </div>

          {product.inventory_levels?.length > 1 && (
            <div className="space-y-2">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">
                Select Inventory Row
              </label>
                <select
                  value={selectedWarehouseId}
                  onChange={(e) => setSelectedWarehouseId(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-900 outline-none transition-all focus:border-blue-400 focus:ring-2 focus:ring-blue-400/5"
                  required
                >
                  {product.inventory_levels.map((level) => (
                    <option key={level.inventory_level_id} value={level.warehouse_id}>
                      {level.warehouse?.warehouse_name || `Warehouse #${level.warehouse_id}`} | Inv #{level.inventory_level_id} ({level.quantity} in stock)
                    </option>
                  ))}
                </select>
                {selectedInventoryLevel && (
                  <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                    Using {selectedInventoryLevel.quantity} units from this inventory row
                  </p>
                )}
              </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">
                Requested Quantity
              </label>
              <div className="relative">
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-900 outline-none transition-all focus:border-blue-400 focus:ring-2 focus:ring-blue-400/5 placeholder:text-slate-300"
                  required
                  min="1"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">
                Unit Cost (Each)
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">₱</span>
                <input
                  type="number"
                  step="0.01"
                  value={unitCost}
                  onChange={(e) => setUnitCost(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-4 py-3 text-sm font-bold text-slate-900 outline-none transition-all focus:border-blue-400 focus:ring-2 focus:ring-blue-400/5 placeholder:text-slate-300"
                  required
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">
              Procurement Notes
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Expedited shipping required for production baseline..."
              className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-900 outline-none transition-all focus:border-blue-400 focus:ring-2 focus:ring-blue-400/5 placeholder:text-slate-300 min-h-[80px] resize-none"
            />
          </div>

          <div className="rounded-lg bg-blue-600 p-4 text-white shadow-xl shadow-blue-200/50 border border-blue-500/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10">
                    <Calculator size={18} />
                </div>
                <div>
                    <p className="text-[10px] font-bold text-white/60 uppercase tracking-widest">Procurement Value</p>
                    <p className="text-xl font-black text-white">₱ {totalCost.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                </div>
              </div>
              <div className="h-10 w-[1px] bg-white/10 mx-2" />
              <div className="text-right">
                <p className="text-[10px] font-bold text-white/60 uppercase tracking-widest">Flow Type</p>
                <div className="flex items-center gap-1.5 mt-0.5 font-bold">
                    <Calculator size={14} className="animate-spin-slow" />
                    <span>In-House Request</span>
                </div>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={!product.inventory_levels?.length}
            className="w-full rounded-lg bg-slate-900 py-4 text-sm font-black text-white shadow-xl shadow-slate-200 transition-all hover:bg-slate-800 hover:-translate-y-0.5 active:translate-y-0"
          >
            Submit Request Order
          </button>
        </form>
      </div>
    </div>
  );
}
