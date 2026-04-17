import { History, ShieldAlert } from "lucide-react";
import { InventoryHistoryEntry, RestockRequest, Product } from "../../../core/types/inventory";
import { Supplier } from "../../../core/types/supplier";
import { Staff } from "../../../core/types/auth";

interface InventorySidebarProps {
  isAdmin: boolean;
  pendingRequests: RestockRequest[];
  recentHistory: InventoryHistoryEntry[];
  products: Product[];
  suppliers: Supplier[];
  staffs: Staff[];
  onSetRequestDecisionTarget: (request: RestockRequest) => void;
  onSetSelectedHistoryEntry: (entry: InventoryHistoryEntry) => void;
}

export default function InventorySidebar({
  isAdmin,
  pendingRequests,
  recentHistory,
  products,
  suppliers,
  staffs,
  onSetRequestDecisionTarget,
  onSetSelectedHistoryEntry,
}: InventorySidebarProps) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white">
      {isAdmin ? (
        <>
          <div className="flex items-center gap-2 border-b border-gray-200 p-5">
            <ShieldAlert size={18} className="text-slate-600" />
            <h3 className="font-medium text-gray-900">Restock Requests</h3>
          </div>
          <div className="max-h-[70vh] space-y-3 overflow-y-auto p-5">
            {pendingRequests.length === 0 ? (
              <div className="rounded-lg border border-dashed border-gray-200 p-6 text-center text-sm text-gray-500">
                No pending restock requests.
              </div>
            ) : (
              pendingRequests.map((request) => {
                const product = products.find((i) => i.product_id === request.product_id);
                const supplier = suppliers.find((i) => i.supplier_id === request.supplier_id);
                const requester = staffs.find((i) => i.staff_id === request.requested_by);
                return (
                  <div
                    key={request.request_id}
                    className="cursor-pointer rounded-lg border border-gray-200 p-4 hover:bg-gray-50"
                    onClick={() => onSetRequestDecisionTarget(request)}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {product?.product_name ?? `product_id ${request.product_id}`}
                        </div>
                        <div className="text-xs text-gray-500">
                          {request.po_id} • {request.request_id}
                        </div>
                      </div>
                      <span className="rounded-full bg-amber-50 px-2 py-1 text-[11px] font-medium text-amber-700">
                        {request.status}
                      </span>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-gray-600">
                      <span>Quantity: {request.quantity}</span>
                      <span>Amount: {(request.amount / 100).toFixed(2)}</span>
                      <span>Supplier: {supplier?.supplier_name ?? request.supplier_id}</span>
                      <span>Deliver: {new Date(request.date_to_deliver).toLocaleString()}</span>
                      <span>Requested by: {requester?.staff_id ?? request.requested_by}</span>
                      <span>Requested at: {new Date(request.requested_at).toLocaleString()}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </>
      ) : (
        <>
          <div className="flex items-center gap-2 border-b border-gray-200 p-5">
            <History size={18} className="text-slate-600" />
            <h3 className="font-medium text-gray-900">Inventory History</h3>
          </div>
          <div className="max-h-[70vh] space-y-3 overflow-y-auto p-5">
            {recentHistory.map((entry) => (
              <div
                key={entry.id}
                onClick={() => onSetSelectedHistoryEntry(entry)}
                className="cursor-pointer rounded-lg border border-gray-200 p-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-medium text-gray-900">{entry.product_name}</div>
                    <div className="text-xs text-gray-500">
                      product_id {entry.product_id} • {entry.sku}
                    </div>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-700">
                    {entry.action}
                  </span>
                </div>
                <div className="mt-3 text-sm text-gray-600">{entry.note}</div>
                <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-gray-500">
                  <span>Before: {entry.stock_before}</span>
                  <span>After: {entry.stock_after}</span>
                  <span className={entry.quantity_change >= 0 ? "text-emerald-600" : "text-red-600"}>
                    Change: {entry.quantity_change >= 0 ? "+" : ""}
                    {entry.quantity_change}
                  </span>
                  <span>{new Date(entry.timestamp).toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
