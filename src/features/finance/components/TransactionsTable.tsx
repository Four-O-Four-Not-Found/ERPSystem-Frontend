import { FinanceTransactionPreview } from "../../../core/types/finance";
import { DataTable, Column } from "../../../app/components/ui/DataTable";
import * as B from "../../../core/styles/BaseComponents.styles";

interface TransactionsTableProps {
  transactions: FinanceTransactionPreview[];
  onViewStatement?: () => void;
}

export default function TransactionsTable({ transactions, onViewStatement }: TransactionsTableProps) {
  const columns: Column<FinanceTransactionPreview>[] = [
    {
      header: "ID",
      accessorKey: "transaction_id",
      cell: ({ row }) => (
        <span className="font-mono text-[11px] font-black text-slate-400">{row.transaction_id}</span>
      )
    },
    {
      header: "Movement",
      accessorKey: "type",
      sortable: true,
      cell: ({ row }) => {
        const isRevenue = row.type.toLowerCase() === "revenue";
        return (
          <B.Badge variant={isRevenue ? 'success' : 'danger'}>
            {row.type}
          </B.Badge>
        );
      }
    },
    {
      header: "Description",
      accessorKey: "description",
      cell: ({ row }) => (
        <div className="text-[11px] font-black text-slate-900 uppercase tracking-tight group-hover:text-blue-600 transition-colors">
          {row.description}
        </div>
      )
    },
    {
      header: "Date",
      accessorKey: "created_at",
      sortable: true,
      cell: ({ row }) => (
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{row.created_at}</span>
      )
    },
    {
      header: "Amount",
      accessorKey: "amount",
      sortable: true,
      cell: ({ row }) => {
        const isRevenue = row.type.toLowerCase() === "revenue";
        return (
          <span className={`text-xs font-black ${isRevenue ? 'text-slate-900' : 'text-rose-600'}`}>
            {row.amount}
          </span>
        );
      }
    },
    {
      header: "Status",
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

  return (
    <DataTable 
      data={transactions}
      columns={columns}
      rightActions={rightActions}
      searchPlaceholder="Filter movements..."
      className="border-t-4 border-t-blue-600"
      rowIdAccessor="id"
    />
  );
}
