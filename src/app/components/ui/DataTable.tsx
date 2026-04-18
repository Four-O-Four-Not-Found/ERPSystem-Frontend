import * as React from "react";
import { Search, ArrowUpDown, LucideIcon } from "lucide-react";
import { cn } from "./utils";
import * as B from "../../../core/styles/BaseComponents.styles";

export interface Column<T> {
  header: string;
  accessorKey: keyof T | string;
  cell?: (info: { row: T }) => React.ReactNode;
  sortable?: boolean;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
  searchPlaceholder?: string;
  leftActions?: React.ReactNode;
  rightActions?: React.ReactNode;
  filterActions?: React.ReactNode;
  sortActions?: React.ReactNode;
  onRowClick?: (row: T) => void;
  selectedId?: string | number;
  rowIdAccessor?: keyof T | string;
  className?: string;
  isLoading?: boolean;
}

export function DataTable<T>({
  data,
  columns,
  searchQuery,
  onSearchChange,
  searchPlaceholder = "Search...",
  leftActions,
  rightActions,
  filterActions,
  sortActions,
  onRowClick,
  selectedId,
  rowIdAccessor = "id",
  className,
  isLoading
}: DataTableProps<T>) {
  const [sortConfig, setSortConfig] = React.useState<{ key: string; direction: "asc" | "desc" } | null>(null);

  const handleSort = (key: string) => {
    let direction: "asc" | "desc" = "asc";
    if (sortConfig && sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const sortedData = React.useMemo(() => {
    if (!sortConfig) return data;
    const sorted = [...data].sort((a, b) => {
      const aValue = (a as any)[sortConfig.key];
      const bValue = (b as any)[sortConfig.key];
      if (aValue < bValue) return sortConfig.direction === "asc" ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });
    return sorted;
  }, [data, sortConfig]);

  return (
    <div className={cn("flex flex-col h-full bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden", className)}>
      {/* Table Toolbar - Row 1: Search & Actions */}
      {(onSearchChange || rightActions) && (
        <div className="p-4 border-b border-slate-100 bg-slate-50/30 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-4 flex-1">
            {onSearchChange && (
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                <B.Input 
                  placeholder={searchPlaceholder} 
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  className="pl-9 h-9 text-[11px] font-bold border-slate-200 bg-white"
                />
              </div>
            )}
            {leftActions}
          </div>
          <div className="flex items-center gap-2">
            {rightActions}
          </div>
        </div>
      )}

      {/* Table Toolbar - Row 2: Filter & Sorting */}
      {(filterActions || sortActions) && (
        <div className="px-4 py-3 border-b border-slate-100 bg-white flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-4 flex-1">
            {filterActions}
          </div>
          <div className="flex items-center gap-4">
            {sortActions}
          </div>
        </div>
      )}

      {/* Table Body */}
      <div className="flex-1 overflow-auto scrollbar-thin scrollbar-thumb-slate-200" style={{ maxHeight: '75vh' }}>
        <table className="w-full border-collapse">
          <thead className="sticky top-0 z-20 bg-slate-50/95 backdrop-blur-sm border-b border-slate-200">
            <tr>
              {columns.map((col, idx) => (
                <th key={idx} className="px-6 py-4 text-left">
                  {col.sortable ? (
                    <button 
                      onClick={() => handleSort(col.accessorKey as string)}
                      className="flex items-center gap-1 text-[10px] font-black uppercase tracking-[0.2em] text-slate-600 hover:text-slate-900 transition-colors"
                    >
                      {col.header}
                      <ArrowUpDown size={12} className={cn("transition-opacity", sortConfig?.key === col.accessorKey ? "opacity-100" : "opacity-30")} />
                    </button>
                  ) : (
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-600">
                      {col.header}
                    </span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 hidden lg:table-row-group">
            {isLoading ? (
              [...Array(5)].map((_, i) => (
                <tr key={i} className="animate-pulse">
                  {columns.map((_, j) => (
                    <td key={j} className="px-6 py-4">
                      <div className="h-4 bg-slate-100 rounded w-full" />
                    </td>
                  ))}
                </tr>
              ))
            ) : sortedData.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-6 py-20 text-center">
                  <p className="text-xs font-black uppercase tracking-widest text-slate-400">No records found</p>
                </td>
              </tr>
            ) : (
              sortedData.map((row, idx) => {
                const isSelected = selectedId !== undefined && (row as any)[rowIdAccessor] === selectedId;
                return (
                  <tr 
                    key={idx}
                    onClick={() => onRowClick?.(row)}
                    className={cn(
                      "group transition-all hover:bg-slate-50",
                      onRowClick && "cursor-pointer",
                      isSelected && "bg-blue-50/50"
                    )}
                  >
                    {columns.map((col, colIdx) => (
                      <td key={colIdx} className="px-6 py-4">
                        {col.cell ? (
                          col.cell({ row })
                        ) : (
                          <span className={cn(
                            "text-xs font-bold transition-colors",
                            isSelected ? "text-blue-600" : "text-slate-900"
                          )}>
                            {(row as any)[col.accessorKey]}
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>

        {/* Mobile Card View */}
        <div className="lg:hidden flex flex-col divide-y divide-slate-100">
          {isLoading ? (
            [...Array(5)].map((_, i) => (
              <div key={i} className="p-4 animate-pulse">
                <div className="h-4 bg-slate-100 rounded w-3/4 mb-2" />
                <div className="h-3 bg-slate-100 rounded w-1/2" />
              </div>
            ))
          ) : sortedData.length === 0 ? (
            <div className="p-10 text-center">
               <p className="text-xs font-black uppercase tracking-widest text-slate-400">No records found</p>
            </div>
          ) : (
            sortedData.map((row, idx) => {
              const isSelected = selectedId !== undefined && (row as any)[rowIdAccessor] === selectedId;
              const id = (row as any)[rowIdAccessor] || (row as any).id || (row as any).staffId || (row as any).supplierId;
              const primaryName = (row as any).name || (row as any).productName || (row as any).firstname || (row as any).supplierName;
              const amount = (row as any).totalAmount || (row as any).grandTotal || (row as any).role || (row as any).status;

              return (
                <div 
                  key={idx} 
                  onClick={() => onRowClick?.(row)}
                  className={cn(
                    "p-4 flex items-center justify-between active:bg-slate-50 transition-colors",
                    isSelected && "bg-blue-50/50"
                  )}
                >
                  <div className="flex flex-col gap-1 min-w-0">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">#{id}</span>
                    <span className="text-sm font-black text-slate-900 truncate">{primaryName}</span>
                  </div>
                  {amount && (
                    <div className="text-right">
                      <span className="text-xs font-black text-blue-600 uppercase tracking-tight">{amount}</span>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
