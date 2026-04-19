import * as React from "react";
import { DataTable, Column } from "../../../app/components/ui/DataTable";
import { Supplier } from "../../../core/types/supplier";
import { Badge } from "../../../app/components/ui/badge";
import { Eye, Plus } from "lucide-react";
import * as B from "../../../core/styles/BaseComponents.styles";

interface SupplierTableProps {
  suppliers: Supplier[];
  selectedId: number | null;
  onSelect: (id: number) => void;
  onViewDetails: (supplier: Supplier) => void;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  onOnboardClick?: () => void;
  isLoading?: boolean;
}

export default function SupplierTable({
  suppliers,
  selectedId,
  onSelect,
  onViewDetails,
  searchQuery,
  onSearchChange,
  onOnboardClick,
  isLoading
}: SupplierTableProps) {
  const columns: Column<Supplier>[] = [
    {
      header: "Vendor Name",
      accessorKey: "supplier_name",
      sortable: true,
      cell: ({ row }: { row: Supplier }) => (
        <div className="flex flex-col">
          <span className="text-xs font-black text-slate-900 uppercase tracking-tight">{row.supplier_name}</span>
          <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">ID: {row.supplier_id}</span>
        </div>
      )
    },
    {
      header: "Status",
      accessorKey: "status",
      sortable: true,
      cell: ({ row }: { row: Supplier }) => (
        <Badge variant={row.status === "active" ? "success" : "default"} className="h-5 px-2 text-[9px] font-black uppercase tracking-widest">
          {row.status}
        </Badge>
      )
    },
    {
      header: "Operations",
      accessorKey: "actions",
      cell: ({ row }: { row: Supplier }) => (
        <button 
          onClick={(e) => {
            e.stopPropagation();
            onViewDetails(row);
          }}
          className="flex items-center gap-1.5 px-3 py-1 rounded-lg border border-slate-200 bg-white text-[9px] font-black uppercase tracking-widest text-slate-600 hover:bg-slate-900 hover:text-white hover:border-slate-900 transition-all shadow-sm"
        >
          <Eye size={12} />
          View Profile
        </button>
      )
    }
  ];

  const rightActions = (
    <B.Button
      variant="primary"
      size="sm"
      onClick={onOnboardClick}
      className="bg-slate-900 border-slate-900 hover:bg-slate-800 h-9 px-4 text-[10px] shadow-sm uppercase font-black tracking-widest"
    >
      <Plus size={14} />
      Onboard Vendor
    </B.Button>
  );

  return (
    <DataTable 
      data={suppliers}
      columns={columns}
      searchQuery={searchQuery}
      onSearchChange={onSearchChange}
      searchPlaceholder="Search vendor directory..."
      onRowClick={(row: Supplier) => onSelect(row.supplier_id)}
      selectedId={selectedId ?? undefined}
      rowIdAccessor="supplier_id"
      isLoading={isLoading}
      rightActions={rightActions}
      className="border-t-4 border-t-slate-900"
    />
  );
}
