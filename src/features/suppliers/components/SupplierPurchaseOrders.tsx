import { useState, useMemo } from "react";
import { faMagnifyingGlass, faArrowsUpDown } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { formatTimestamp } from "../../../app/components/ui/utils";

import { PurchaseOrder } from "../../../core/types/supplier";

import { SupplierPurchaseOrdersProps } from "./SupplierPurchaseOrders.types";

export default function SupplierPurchaseOrders({ 
  orders, 
  onCreateVoucher, 
  onSelect 
}: SupplierPurchaseOrdersProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState<{ key: keyof PurchaseOrder; direction: "asc" | "desc" } | null>(null);

  const handleSort = (key: keyof PurchaseOrder) => {
    let direction: "asc" | "desc" = "asc";
    if (sortConfig && sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const processedOrders = useMemo(() => {
    let filtered = orders.filter((o) => 
      o.po_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.status.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (sortConfig) {
      filtered.sort((a, b) => {
        const key = sortConfig.key;
        const aValue = (a as any)[key] ?? "";
        const bValue = (b as any)[key] ?? "";
        if (aValue < bValue) return sortConfig.direction === "asc" ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === "asc" ? 1 : -1;
        return 0;
      });
    }
    return filtered;
  }, [orders, searchTerm, sortConfig]);

  return (
    <div className="flex-1 flex flex-col min-h-0 rounded-[1.5rem] border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div className="border-b border-slate-100 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/30">
        <div>
          <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Voucher History</h3>
          <p className="text-xs font-medium text-slate-500">Scheduled procurement and delivery pipeline.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <FontAwesomeIcon icon={faMagnifyingGlass} style={{ fontSize: "16px" }} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text"
              placeholder="Filter vouchers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-900 outline-none focus:border-blue-400 transition-all w-full sm:w-48"
            />
          </div>
          {onCreateVoucher ? (
            <button 
              onClick={onCreateVoucher}
              className="flex items-center gap-2 px-6 py-2 rounded-xl bg-blue-600 text-white text-xs font-black uppercase tracking-widest shadow-lg shadow-blue-100 active:scale-95 transition-all h-9"
            >
              Create
            </button>
          ) : null}
        </div>
      </div>

      <div className="flex-1 overflow-auto scrollbar-thin scrollbar-thumb-slate-200">
        <table className="w-full border-separate border-spacing-0">
          <thead className="sticky top-0 z-20 bg-slate-50/95 backdrop-blur-sm shadow-[0_1px_0_0_rgba(226,232,240,1)]">
            <tr className="text-left">
              {[
                { label: "PO Voucher", key: "po_id" },
                { label: "Items", key: "order_items" },
                { label: "Created", key: "created_at" },
                { label: "Total Valuation", key: "total_amount" },
                { label: "Pipeline", key: "status" }
              ].map((column) => (
                <th key={column.key} className="px-8 py-4">
                  <button 
                    onClick={() => handleSort(column.key as keyof PurchaseOrder)}
                    className="group flex items-center gap-1 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-slate-900 transition-colors"
                  >
                    {column.label}
                     <FontAwesomeIcon icon={faArrowsUpDown} style={{ fontSize: "12px" }} className={`transition-opacity ${sortConfig?.key === column.key ? "opacity-100" : "opacity-30 group-hover:opacity-60"}`} />
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {processedOrders.map((po: PurchaseOrder) => {
              const isReceived = po.status === "received";
              return (
                <tr 
                  key={po.po_id} 
                  onClick={() => onSelect?.(po.po_id || "")}
                  className="group hover:bg-slate-50/50 transition-colors cursor-pointer"
                >
                  <td className="px-8 py-5">
                    <span className="font-mono text-xs font-black text-slate-900 group-hover:text-blue-600 transition-colors">{po.po_id}</span>
                  </td>
                  <td className="px-8 py-5 font-black text-slate-900 text-sm">{po.order_items.length} <span className="text-[10px] text-slate-300">ROWS</span></td>
                  <td className="px-8 py-5 text-sm font-black text-slate-700">{formatTimestamp(po.created_at)}</td>
                  <td className="px-8 py-5 text-sm font-black text-slate-900">₱ {Number(po.total_amount || 0).toLocaleString()}</td>
                  <td className="px-8 py-5">
                    <span className={`inline-flex rounded-full px-3 py-1.5 text-[10px] font-black uppercase tracking-widest ${
                        isReceived ? "bg-emerald-50 text-emerald-600 border border-emerald-100" : "bg-blue-50 text-blue-600 border border-blue-100 animate-pulse"
                    }`}>
                      {po.status}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
