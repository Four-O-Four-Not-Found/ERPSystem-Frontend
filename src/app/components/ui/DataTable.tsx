import * as React from "react";
import { Search, ArrowUpDown, LucideIcon, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "./utils";
import * as B from "../../../core/styles/BaseComponents.styles";

export interface Column<T> {
  header: string;
  accessorKey: keyof T | string;
  cell?: (info: { row: T }) => React.ReactNode;
  sortable?: boolean;
}

export interface DataTableProps<T> {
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
  // Pagination Props
  currentPage?: number;
  totalPages?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  onRowIdCallback?: (row: T) => string | number;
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
  onRowIdCallback,
  className,
  isLoading,
  currentPage,
  totalPages,
  pageSize,
  onPageChange,
  onPageSizeChange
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
      {/* Table Header / Toolbar */}
      {(onSearchChange || leftActions || rightActions || filterActions) && (
        <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex flex-wrap items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-4 flex-1">
            {onSearchChange && (
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <B.Input 
                  placeholder={searchPlaceholder}
                  value={searchQuery}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => onSearchChange(e.target.value)}
                  className="pl-10 h-10 text-xs bg-white"
                />
              </div>
            )}
            {filterActions}
          </div>
          <div className="flex items-center gap-2">
            {rightActions}
          </div>
        </div>
      )}

      {/* Main Table Body */}
      <div className="flex-1 overflow-auto custom-scrollbar relative">
        <table className="w-full border-collapse">
          <thead className="sticky top-0 z-10 bg-slate-50/90 backdrop-blur-sm border-b border-slate-200">
            <tr>
              {columns.map((column, idx) => (
                <th 
                  key={idx}
                  className={cn(
                    "text-left px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400 select-none",
                    column.sortable && "cursor-pointer hover:bg-slate-100/50"
                  )}
                  onClick={() => column.sortable && handleSort(column.accessorKey.toString())}
                >
                  <div className="flex items-center gap-2">
                    {column.header}
                    {column.sortable && <ArrowUpDown size={12} className="text-slate-300" />}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr>
                <td colSpan={columns.length} className="px-6 py-20 text-center">
                  <div className="flex flex-col items-center gap-3 opacity-50">
                    <div className="h-6 w-6 border-2 border-slate-200 border-t-blue-500 rounded-full animate-spin" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Synchronizing Ledger...</span>
                  </div>
                </td>
              </tr>
            ) : sortedData.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-6 py-20 text-center">
                   <div className="flex flex-col items-center gap-3 opacity-30">
                    <Search size={32} className="text-slate-300" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">No matching records detected</span>
                  </div>
                </td>
              </tr>
            ) : (
              sortedData.map((row, rowIdx) => {
                const rowId = onRowIdCallback ? onRowIdCallback(row) : (row as any)[rowIdAccessor as string] || rowIdx;
                const isSelected = selectedId === rowId;

                return (
                  <tr 
                    key={rowId} 
                    onClick={() => onRowClick?.(row)}
                    className={cn(
                      "group transition-colors cursor-pointer",
                      isSelected ? "bg-blue-50/50" : "hover:bg-slate-50/50"
                    )}
                  >
                    {columns.map((column, colIdx) => (
                      <td key={colIdx} className="px-6 py-4">
                        {column.cell ? column.cell({ row }) : (row as any)[column.accessorKey as string]}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {(onPageChange || onPageSizeChange) && (
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/30 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            {onPageSizeChange && (
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Show</span>
                <select 
                  value={pageSize}
                  onChange={(e) => onPageSizeChange(Number(e.target.value))}
                  className="h-8 px-2 rounded-lg border border-slate-200 bg-white text-[10px] font-black outline-none focus:border-blue-400 cursor-pointer"
                >
                  {[10, 20, 50, 100].map(size => (
                    <option key={size} value={size}>{size} Rows</option>
                  ))}
                </select>
              </div>
            )}
            <div className="hidden sm:block text-[10px] font-black uppercase tracking-widest text-slate-400">
              Page {currentPage} of {totalPages || 1}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <B.Button 
              variant="outline" 
              size="sm" 
              onClick={() => onPageChange?.((currentPage || 1) - 1)}
              disabled={currentPage === 1 || isLoading}
              className="h-8 px-3 gap-2 bg-white"
            >
              <ChevronLeft size={14} />
              <span className="hidden sm:inline">Prev</span>
            </B.Button>
            <B.Button 
              variant="outline" 
              size="sm" 
              onClick={() => onPageChange?.((currentPage || 1) + 1)}
              disabled={currentPage === totalPages || isLoading}
              className="h-8 px-3 gap-2 bg-white"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight size={14} />
            </B.Button>
          </div>
        </div>
      )}
    </div>
  );
}
