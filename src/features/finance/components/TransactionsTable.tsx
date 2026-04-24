import { useState, useMemo } from "react";
import { FinanceTransactionPreview } from "../../../core/types/finance";
import { DataTable, Column } from "../../../app/components/ui/DataTable";
import { formatTimestamp } from "../../../app/components/ui/utils";
import * as B from "../../../core/styles/BaseComponents.styles";

interface TransactionsTableProps {
  transactions: FinanceTransactionPreview[];
  onViewStatement?: () => void;
}

export default function TransactionsTable({ transactions, onViewStatement }: TransactionsTableProps) {
  const [typeFilter, setTypeFilter] = useState<string>("all");

  const filteredTransactions = useMemo(() => {
    if (typeFilter === "all") return transactions;
    return transactions.filter(t => t.type.toLowerCase() === typeFilter.toLowerCase());
  }, [transactions, typeFilter]);

  const columns: Column<FinanceTransactionPreview>[] = [
    {
      header: "RECORD ID",
      accessorKey: "transaction_id",
      responsiveHidden: true,
      cell: ({ row }) => (
        <span className="font-mono text-[10px] font-black text-slate-400">#{row.transaction_id}</span>
      )
    },
    {
      header: "ACTION / EVENT",
      accessorKey: "type",
      sortable: true,
      cell: ({ row }) => {
        const isRevenue = row.type.toLowerCase() === "revenue";
        return (
          <B.Badge variant={isRevenue ? 'success' : 'danger'} className="text-[9px]">
            {row.type}
          </B.Badge>
        );
      }
    },
    {
      header: "DESCRIPTION",
      accessorKey: "description",
      cell: ({ row }) => (
        <div className="text-[10px] font-black text-slate-900 uppercase tracking-tight group-hover:text-blue-600 transition-colors">
          {row.description}
        </div>
      )
    },
    {
      header: "TIMEDATE",
      accessorKey: "created_at",
      responsiveHidden: true,
      sortable: true,
      cell: ({ row }) => (
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
          {formatTimestamp(row.created_at)}
        </span>
      )
    },
    {
      header: "NOMINAL AMOUNT",
      accessorKey: "amount",
      sortable: true,
      cell: ({ row }) => {
        const isRevenue = row.type.toLowerCase() === "revenue";
        return (
          <span className={`text-[10px] font-black ${isRevenue ? 'text-slate-900' : 'text-rose-600'}`}>
            {row.amount}
          </span>
        );
      }
    },
    {
      header: "SETTLEMENT STATE",
      accessorKey: "status",
      sortable: true,
      cell: ({ row }) => {
        const isCompleted = row.status.toLowerCase() === "completed";
        return (
            <div className="flex items-center gap-2">
                <div className={`h-1.5 w-1.5 rounded-full ${isCompleted ? 'bg-emerald-500' : 'bg-amber-400'}`} />
                <span className={`text-[9px] font-black uppercase tracking-widest ${isCompleted ? 'text-emerald-700' : 'text-amber-700'}`}>
                    {row.status}
                </span>
            </div>
        );
      }
    }
  ];

  const rightActions = (
    <B.Button variant="outline" size="sm" onClick={onViewStatement}>
      View Statement
    </B.Button>
  );

  const filterActions = (
    <select 
      value={typeFilter}
      onChange={(e) => setTypeFilter(e.target.value)}
      className="h-12 rounded-xl border border-slate-200 bg-white px-4 text-[11px] font-black uppercase tracking-widest text-slate-600 outline-none focus:border-blue-400"
    >
      <option value="all">All Types</option>
      <option value="revenue">Revenue</option>
      <option value="expense">Expense</option>
    </select>
  );

  return (
    <DataTable 
      data={filteredTransactions}
      columns={columns}
      rightActions={rightActions}
      filterActions={filterActions}
      searchPlaceholder="Filter movements..."
      className="border-t-4 border-t-blue-600"
      rowIdAccessor="id"
    />
  );
}
