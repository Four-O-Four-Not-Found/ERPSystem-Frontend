import { InventoryHistoryEntry } from "../../../core/types/inventory";
import { DataTable, Column } from "../../../app/components/ui/DataTable";
import { formatTimestamp } from "../../../app/components/ui/utils";
import { InventoryHistoryTableProps } from "./InventoryHistoryTable.types";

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
  page_number,
  total_pages,
  total_records,
  onPageChange,
  loading,
}: InventoryHistoryTableProps) {
  const columns: Column<InventoryHistoryEntry>[] = [
    {
      header: "Date",
      accessorKey: "transaction_date",
      cell: ({ row }) => (
        <span className="text-xs font-medium text-slate-500 uppercase tracking-widest">
          {formatTimestamp(row.transaction_date)}
        </span>
      )
    },
    {
      header: "Product",
      accessorKey: "product.product_name",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
           <span className="text-sm font-bold text-slate-900 line-clamp-1">
            {row.product?.product_name || `Product #${row.product_id}`}
           </span>
           <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider whitespace-nowrap">
            ID: #{row.product_id}
           </span>
        </div>
      )
    },
    {
      header: "Action",
      accessorKey: "transaction_type",
      cell: ({ row }) => (
        <span className={`inline-flex rounded-lg border px-2.5 py-1 text-[10px] font-black uppercase tracking-wider ${getTransactionTypeColor(row.transaction_type)}`}>
          {row.transaction_type.replace('_', ' ')}
        </span>
      )
    },
    {
      header: "Qty Change",
      accessorKey: "quantity_change",
      cell: ({ row }) => (
        <span className={`text-sm font-black ${row.quantity_change >= 0 ? "text-emerald-600" : "text-red-600"}`}>
          {row.quantity_change >= 0 ? "+" : ""}{row.quantity_change}
        </span>
      )
    },
    {
      header: "Reference",
      accessorKey: "reference_id",
      cell: ({ row }) => (
        <span className="text-xs font-medium text-slate-400">
          {row.reference_id || "-"}
        </span>
      )
    }
  ];

  return (
    <DataTable
      data={data}
      columns={columns}
      isLoading={loading}
      currentPage={page_number}
      totalPages={total_pages}
      onPageChange={onPageChange}
      className="border-none shadow-none"
      dense
    />
  );
}
