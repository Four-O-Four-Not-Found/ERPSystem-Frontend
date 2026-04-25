import React from 'react';
import {
	faPlus,
	faDownload,
	faArrowDown,
	faEllipsis,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import * as B from "../../../core/styles/BaseComponents.styles";
import { Transaction as FinanceTransaction } from "../api/financeApi";
import { DataTable } from '@/app/components/ui/DataTable';

export interface IExpenseLedgerProps {
  expenses: FinanceTransaction[];
  loading: boolean;
  isAdmin: boolean;
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
  filterActions?: React.ReactNode;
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
  searchQuery,
  onSearchChange,
  filterActions,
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
            accessorKey: "date",
            cell: ({ row }: any) => (
                <div className="flex flex-col">
                  <p className="text-[10px] font-black text-slate-900 uppercase tracking-tight">
                    {row.date ? new Date(row.date).toLocaleDateString() : "N/A"}
                  </p>
                  <p className="text-[9px] font-medium text-slate-400 uppercase tracking-widest">
                    {row.date ? new Date(row.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "--:--"}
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
                  <span className="text-[9px] font-medium text-slate-400 uppercase tracking-widest">ID: {row.id}</span>
                </div>
            )
          },
          { 
            header: "CATEGORY", 
            accessorKey: "type",
            cell: ({ row }: any) => (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[9px] font-black uppercase tracking-wider">
                  {row.type === "expense" ? "Expense" : "Revenue"}
                </span>
            )
          },
          { 
            header: "NOMINAL AMOUNT", 
            accessorKey: "amount",
            cell: ({ row }: any) => (
                <div className="flex items-center gap-1.5 text-rose-600">
                  <FontAwesomeIcon icon={faArrowDown} style={{ fontSize: "12px" }} className="text-rose-500" />
                  <span className="text-[10px] font-black uppercase">₱{parseFloat(row.amount ?? 0).toLocaleString()}</span>
                </div>
            )
          },
          { 
            header: "SETTLEMENT STATE", 
            accessorKey: "status",
            cell: ({ row }: any) => (
                <div className="flex items-center gap-2">
                  <div className={`h-1.5 w-1.5 rounded-full ${row.status === 'approved' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                  <span className={`text-[9px] font-black uppercase tracking-widest ${
                    row.status === 'approved' ? 'text-emerald-600' : 'text-amber-600'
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
                        onClick={(e) => { e.stopPropagation(); onUpdateStatus?.(row.id, 'approved'); }}
                        className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-600 text-[10px] font-black uppercase tracking-widest hover:bg-emerald-100 transition-all"
                      >
                        Approve
                      </button>
                      <button 
                        onClick={(e) => { e.stopPropagation(); onUpdateStatus?.(row.id, 'rejected'); }}
                        className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-600 text-[10px] font-black uppercase tracking-widest hover:bg-rose-100 transition-all"
                      >
                        Reject
                      </button>
                    </>
                  )}
                  <button className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors">
                    <FontAwesomeIcon icon={faEllipsis} style={{ fontSize: "16px" }} />
                  </button>
                </div>
            )
          }
        ]}
        onRowClick={(row: any) => onSelect?.(row)}
        className="border-none shadow-none rounded-none"
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        // Pagination Props
        currentPage={currentPage}
        pageSize={pageSize}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
        totalPages={Math.max(1, Math.ceil((totalItems || expenses.length || 0) / pageSize))}
        searchPlaceholder="Search ledger (Node IDs, Entities)..."
        filterActions={filterActions}
        rightActions={
            <div className="flex items-center gap-2">
              <B.Button 
                variant="outline" 
                size="sm" 
                className="h-9 gap-2 bg-white text-[10px] font-black uppercase tracking-widest"
                onClick={onExportClick}
              >
                <FontAwesomeIcon icon={faDownload} style={{ fontSize: "14px" }} />
                Export
              </B.Button>
              <B.Button 
                variant="primary" 
                size="sm" 
                className="h-9 gap-2 text-[10px] font-black uppercase tracking-widest"
                onClick={onCreateClick}
              >
                <FontAwesomeIcon icon={faPlus} style={{ fontSize: "14px" }} />
                Add Record
              </B.Button>
            </div>
        }
      />
    </div>
  );
}
