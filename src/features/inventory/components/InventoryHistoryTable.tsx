import { History, ArrowUpDown, ChevronLeft, ChevronRight } from "lucide-react";
import { InventoryHistoryEntry } from "../../../core/types/inventory";
import { SkeletonBase } from "../../../app/components/ui/skeleton";

interface InventoryHistoryTableProps {
  data: InventoryHistoryEntry[];
  pageNumber: number;
  totalPages: number;
  totalRecords: number;
  onPageChange: (page: number) => void;
  loading?: boolean;
}

const getTransactionTypeColor = (type: string) => {
  switch (type?.toLowerCase()) {
    case "sale": return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "restock": return "bg-blue-50 text-blue-700 border-blue-200";
    case "void_return": return "bg-red-50 text-red-700 border-red-200";
    case "manual_adjustment": return "bg-amber-50 text-amber-700 border-amber-200";
    default: return "bg-gray-50 text-gray-700 border-gray-200";
  }
};

export default function InventoryHistoryTable({
  data,
  pageNumber,
  totalPages,
  totalRecords,
  onPageChange,
  loading,
}: InventoryHistoryTableProps) {
  return (
    <div className="flex flex-col h-full">
      <div className="min-h-0 flex-1 overflow-auto rounded-t-lg border border-gray-200 bg-white shadow-sm scrollbar-thin scrollbar-thumb-gray-200">
        <table className="w-full border-collapse">
          <thead className="sticky top-0 z-20 bg-gray-50/95 backdrop-blur-sm border-b border-gray-200">
            <tr>
              {["Date", "Product", "Action", "Qty Change", "Reference"].map((l) => (
                <th key={l} className="px-5 py-3 text-left">
                  <div className="flex items-center gap-1 text-xs font-bold text-slate-500 uppercase tracking-wider">
                    {l}
                    <ArrowUpDown size={14} className="opacity-30" />
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {loading ? (
              [1, 2, 3, 4, 5, 6].map((i) => (
                <tr key={i}>
                  {[1, 2, 3, 4, 5].map((j) => (
                    <td key={j} className="px-5 py-4">
                      <SkeletonBase width="80%" height="16px" borderRadius="4px" />
                    </td>
                  ))}
                </tr>
              ))
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-slate-400">
                  No transaction history found.
                </td>
              </tr>
            ) : (
              data.map((entry) => (
                <tr key={entry.transaction_id} className="hover:bg-gray-50 group transition-colors">
                  <td className="px-5 py-4 text-xs font-medium text-slate-500">
                    {new Date(entry.transaction_date).toLocaleString()}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                       <span className="text-sm font-bold text-slate-900 line-clamp-1">
                        {entry.product?.product_name || `Product #${entry.product_id}`}
                       </span>
                       <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider whitespace-nowrap">
                        {entry.product?.sku}
                       </span>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`inline-flex rounded-lg border px-2.5 py-1 text-[10px] font-black uppercase tracking-wider ${getTransactionTypeColor(entry.transaction_type)}`}>
                      {entry.transaction_type.replace('_', ' ')}
                    </span>
                  </td>
                  <td className={`px-5 py-4 text-sm font-black ${entry.quantity_change >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                    {entry.quantity_change >= 0 ? "+" : ""}{entry.quantity_change}
                  </td>
                  <td className="px-5 py-4 text-xs font-medium text-slate-400">
                    {entry.reference_id || "-"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between border-x border-b border-gray-200 bg-gray-50/50 px-5 py-3 rounded-b-lg">
        <div className="text-xs font-medium text-slate-500">
          Showing <span className="font-bold text-slate-900">{data.length}</span> of <span className="font-bold text-slate-900">{totalRecords}</span> records
        </div>
        <div className="flex items-center gap-2">
          <button
            disabled={pageNumber <= 1 || loading}
            onClick={() => onPageChange(pageNumber - 1)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 bg-white text-slate-600 shadow-sm transition-all hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronLeft size={16} />
          </button>
          <div className="flex items-center gap-1.5 px-3 py-1 bg-white border border-gray-200 rounded-lg shadow-sm">
            <span className="text-xs font-bold text-slate-900">{pageNumber}</span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">of</span>
            <span className="text-xs font-bold text-slate-500">{totalPages || 1}</span>
          </div>
          <button
            disabled={pageNumber >= totalPages || loading}
            onClick={() => onPageChange(pageNumber + 1)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 bg-white text-slate-600 shadow-sm transition-all hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
