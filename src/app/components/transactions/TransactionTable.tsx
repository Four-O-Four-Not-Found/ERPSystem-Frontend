import { Calendar, User, Truck, Store, ArrowUpDown, Search, FileText } from "lucide-react";
import * as B from "../../../core/styles/BaseComponents.styles";
import { DataTable, Column } from "../ui/DataTable";

import { TransactionTableProps } from "./TransactionTable.types";

interface ExtendedTransactionTableProps extends TransactionTableProps {
  searchQuery?: string;
  setSearchQuery?: (val: string) => void;
  filterType?: string;
  setFilterType?: (val: string) => void;
  onOpenTaxModal?: () => void;
  onOpenReport?: () => void;
}

const TransactionTable = ({
  transactions,
  selectedId,
  onSelect,
  staffInformation,
  searchQuery,
  setSearchQuery,
  filterType,
  setFilterType,
  onOpenTaxModal,
  onOpenReport,
}: ExtendedTransactionTableProps) => {
  const columns: Column<any>[] = [
    {
      header: "Transaction ID",
      accessorKey: "id",
      sortable: true,
      cell: ({ row }: { row: any }) => (
        <span className={`font-mono text-xs font-black transition-colors ${selectedId === row.id ? 'text-blue-600' : 'text-slate-900'}`}>
          {row.id}
        </span>
      )
    },
    {
      header: "Type",
      accessorKey: "type",
      sortable: true,
      cell: ({ row }: { row: any }) => (
        <div className="flex items-center gap-2">
          <B.Badge variant={row.type === "delivery" ? "info" : "success"}>
            {row.type === "delivery" ? <Truck size={12} /> : <Store size={12} />}
            {row.type}
          </B.Badge>
          {row.is_void && (
            <B.Badge variant="danger">void</B.Badge>
          )}
        </div>
      )
    },
    {
      header: "Date & Time",
      accessorKey: "date_time",
      sortable: true,
      cell: ({ row }: { row: any }) => (
        <div className="flex items-center gap-1 text-xs font-bold text-slate-500">
          {row.date_time ? new Date(row.date_time).toLocaleString() : "N/A"}
        </div>
      )
    },
    {
      header: "Cashier",
      accessorKey: "cashier_id",
      sortable: true,
      cell: ({ row }: { row: any }) => {
        const cashier = staffInformation.find((info) => info.staff_id === row.cashier_id);
        const cashierName = cashier
          ? `${cashier.firstname || cashier.information?.firstname || ""} ${cashier.lastname || cashier.information?.lastname || ""}`.trim()
          : "";
        return (
          <span className="text-xs font-black text-slate-700">
            {cashierName || row.cashier_id}
          </span>
        );
      }
    },
    {
      header: "Amount",
      accessorKey: "total",
      cell: ({ row }: { row: any }) => (
        <div className="text-right">
          <span className={`text-sm font-black transition-colors ${selectedId === row.id ? 'text-blue-600' : 'text-slate-900'}`}>
            ₱ {(row.total ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>
      )
    }
  ];

  const leftActions = (
    <div className="flex items-center gap-3">
      {setFilterType && (
        <select 
          value={filterType}
          onChange={(e) => setFilterType(e.target.value as any)}
          className="h-9 px-3 rounded-xl border border-slate-200 bg-white text-[11px] font-black uppercase tracking-widest text-slate-600 outline-none focus:border-blue-400 cursor-pointer"
        >
          <option value="all">Every Channel</option>
          <option value="instore">In-Store Only</option>
          <option value="delivery">Deliveries</option>
        </select>
      )}
    </div>
  );

  const rightActions = (
    <div className="flex items-center gap-2">
      {onOpenReport && (
        <B.Button 
          variant="outline" 
          size="sm" 
          className="h-9 gap-2 bg-white text-[10px] font-black uppercase tracking-widest" 
          onClick={onOpenReport}
        >
          <FileText size={14} />
          Create Report
        </B.Button>
      )}
      {onOpenTaxModal && (
        <B.Button 
          variant="outline" 
          size="sm" 
          className="h-9 gap-2 bg-white text-[10px] font-black uppercase tracking-widest" 
          onClick={onOpenTaxModal}
        >
          Tax Config
        </B.Button>
      )}
    </div>
  );

  return (
    <DataTable 
      data={transactions}
      columns={columns}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      searchPlaceholder="Filter by Order ID or Cashier..."
      filterActions={leftActions}
      rightActions={rightActions}
      onRowClick={(row: any) => onSelect(row.id)}
      selectedId={selectedId ?? undefined}
      rowIdAccessor="id"
      className="border-t-4 border-t-blue-600"
    />
  );
};

export default TransactionTable;
