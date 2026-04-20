import React from 'react';
import { 
  Plus, 
  Download,
  ArrowDownRight,
  MoreHorizontal
} from "lucide-react";
import * as B from "../../../core/styles/BaseComponents.styles";
import { Transaction as FinanceTransaction } from "../api/financeApi";
import { DataTable } from '@/app/components/ui/DataTable';

export interface IExpenseLedgerProps {
  expenses: FinanceTransaction[];
  loading: boolean;
  isAdmin: boolean;
  onUpdateStatus?: (id: string | number, status: string) => void;
  onSelect?: (expense: FinanceTransaction) => void;
  onCreateClick?: () => void;
  onExportClick?: () => void;
  // Pagination
  currentPage: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  totalItems?: number;
}

export default function ExpenseLedger({ 
  expenses, 
  loading, 
  isAdmin, 
  onUpdateStatus, 
  onSelect,
  onCreateClick,
  onExportClick,
  currentPage,
  pageSize,
  onPageChange,
  onPageSizeChange,
  totalItems
}: IExpenseLedgerProps) {
  return (
    <div className="flex flex-col h-full bg-white">
      <DataTable
        data={expenses}
        isLoading={loading}
        columns={[
          { 
            header: "TIMEDATE", 
            accessorKey: "created_at",
            cell: ({ row }: any) => (
                <div className="flex flex-col">
                  <p className="text-[10px] font-black text-slate-900 uppercase tracking-tight">
                    {row.created_at ? new Date(row.created_at).toLocaleDateString() : "N/A"}
                  </p>
                  <p className="text-[9px] font-medium text-slate-400 uppercase tracking-widest">
                    {row.created_at ? new Date(row.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "--:--"}
                  </p>
                </div>
            )
          },
          { 
            header: "ACTION / EVENT", 
            accessorKey: "description",
            cell: ({ row }: any) => (
                <div className="flex flex-col">
                  <span className="text-[10px] font-black text-slate-900 uppercase tracking-tight">{row.description}</span>
                  <span className="text-[9px] font-medium text-slate-400 uppercase tracking-widest">ID: {row.expense_id}</span>
                </div>
            )
          },
          { 
            header: "CATEGORY", 
            accessorKey: "category",
            cell: ({ row }: any) => (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[9px] font-black uppercase tracking-wider">
                  {row.category || "General"}
                </span>
            )
          },
          { 
            header: "NOMINAL AMOUNT", 
            accessorKey: "amount",
            cell: ({ row }: any) => (
                <div className="flex items-center gap-1.5 text-rose-600">
                  <ArrowDownRight size={12} className="text-rose-500" />
                  <span className="text-[10px] font-black uppercase">₱{parseFloat(row.amount ?? 0).toLocaleString()}</span>
                </div>
            )
          },
          { 
            header: "SETTLEMENT STATE", 
            accessorKey: "status",
            cell: ({ row }: any) => (
                <div className="flex items-center gap-2">
                  <div className={`h-1.5 w-1.5 rounded-full ${row.status === 'completed' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                  <span className={`text-[9px] font-black uppercase tracking-widest ${
                    row.status === 'completed' ? 'text-emerald-600' : 'text-amber-600'
                  }`}>
                    {row.status}
                  </span>
                </div>
            )
          },
          { 
            header: "FISCAL CONTROLS", 
            accessorKey: "actions",
            cell: ({ row }: any) => (
                <div className="flex items-center justify-end gap-2">
                  {isAdmin && row.status === 'pending' && (
                    <>
                      <button 
                        onClick={(e) => { e.stopPropagation(); onUpdateStatus?.(row.expense_id, 'approved'); }}
                        className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-600 text-[10px] font-black uppercase tracking-widest hover:bg-emerald-100 transition-all"
                      >
                        Approve
                      </button>
                      <button 
                        onClick={(e) => { e.stopPropagation(); onUpdateStatus?.(row.expense_id, 'rejected'); }}
                        className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-600 text-[10px] font-black uppercase tracking-widest hover:bg-rose-100 transition-all"
                      >
                        Reject
                      </button>
                    </>
                  )}
                  <button className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors">
                    <MoreHorizontal size={16} />
                  </button>
                </div>
            )
          }
        ]}
        onRowClick={(row: any) => onSelect?.(row)}
        className="border-none shadow-none rounded-none"
        // Pagination Props
        currentPage={currentPage}
        pageSize={pageSize}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
        totalPages={10} // Placeholder until backend returns total count
        searchPlaceholder="Search ledger (Node IDs, Entities)..."
        onSearchChange={() => {}} // Integration pending
        rightActions={
            <div className="flex items-center gap-2">
              <B.Button 
                variant="outline" 
                size="sm" 
                className="h-9 gap-2 bg-white text-[10px] font-black uppercase tracking-widest"
                onClick={onExportClick}
              >
                <Download size={14} />
                Export
              </B.Button>
              <B.Button 
                variant="primary" 
                size="sm" 
                className="h-9 gap-2 text-[10px] font-black uppercase tracking-widest"
                onClick={onCreateClick}
              >
                <Plus size={14} />
                Add Record
              </B.Button>
            </div>
        }
      />
    </div>
  );
}
