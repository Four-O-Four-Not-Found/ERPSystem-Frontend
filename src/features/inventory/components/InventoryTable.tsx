import { Package, RotateCcw, Pencil, Trash2, Plus } from "lucide-react";
import { ProductView, ProductStatus } from "../../../core/types/inventory";
import { InventoryTableProps } from "./InventoryTable.types";
import { DataTable, Column } from "../../../app/components/ui/DataTable";
import * as B from "../../../core/styles/BaseComponents.styles";

const getStatusColor = (s: ProductStatus) =>
  s === "out" ? "danger" :
  s === "low" ? "warning" :
  "success";

const getStatusLabel = (s: ProductStatus) =>
  s === "out" ? "Out of Stock" :
  s === "low" ? "Low Stock" :
  "In Stock";

export default function InventoryTable({
  products,
  isAdmin,
  isInventoryManager,
  onOpenRestockModal,
  onOpenEditModal,
  onDeleteProduct,
  onOpenAddModal,
  onSelect,
  loading,
}: InventoryTableProps) {
  
  const columns: Column<ProductView>[] = [
    {
      header: "Product Info",
      accessorKey: "product_name",
      sortable: true,
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 border border-slate-100 group-hover:bg-emerald-50 transition-colors">
            <Package size={18} className="text-slate-400 group-hover:text-emerald-600 transition-colors" />
          </div>
          <div>
            <span className="block text-xs font-black text-slate-900 uppercase tracking-tight group-hover:text-emerald-600 transition-colors">
              {row.product_name}
            </span>
            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">{row.sku}</span>
          </div>
        </div>
      )
    },
    {
      header: "Category",
      accessorKey: "category",
      sortable: true,
      cell: ({ row }) => (
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{row.category}</span>
      )
    },
    {
      header: "UOM",
      accessorKey: "unit_of_measure",
      cell: ({ row }) => (
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{row.unit_of_measure}</span>
      )
    },
    {
      header: "Location",
      accessorKey: "location_aisle",
      cell: ({ row }) => (
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{row.location_aisle}</span>
      )
    },
    {
      header: "Stocks",
      accessorKey: "stocks",
      sortable: true,
      cell: ({ row }) => (
        <div className="flex flex-col">
          <span className="text-sm font-black text-slate-900">{row.stocks}</span>
          <span className="text-[9px] font-bold text-slate-300 uppercase tracking-widest">Max: {row.stock_maximum}</span>
        </div>
      )
    },
    {
      header: "Status",
      accessorKey: "status",
      sortable: true,
      cell: ({ row }) => (
        <B.Badge variant={getStatusColor(row.status) as any}>
          {getStatusLabel(row.status)}
        </B.Badge>
      )
    },
    {
      header: "Actions",
      accessorKey: "actions",
      cell: ({ row }) => (
        <div className="flex justify-end items-center gap-2">
          {(isAdmin || isInventoryManager) && (
            <B.IconButton
              onClick={(e) => { e.stopPropagation(); onOpenRestockModal(row); }}
              className="hover:text-blue-600 hover:bg-blue-50"
            >
              <RotateCcw size={14} />
            </B.IconButton>
          )}
          <B.IconButton
            onClick={(e) => { e.stopPropagation(); onOpenEditModal(row); }}
            className="hover:text-amber-600 hover:bg-amber-50"
          >
            <Pencil size={14} />
          </B.IconButton>
          {isAdmin && (
            <B.IconButton
              onClick={(e) => { e.stopPropagation(); onDeleteProduct(row); }}
              className="hover:text-rose-600 hover:bg-rose-50"
            >
              <Trash2 size={14} />
            </B.IconButton>
          )}
        </div>
      )
    }
  ];

  const rightActions = (
    <B.Button 
      variant="primary" 
      size="sm"
      onClick={onOpenAddModal}
      className="bg-emerald-600 hover:bg-emerald-700 shadow-emerald-100"
    >
      <Plus size={16} />
      Provision Product
    </B.Button>
  );

  return (
    <DataTable 
      data={products}
      columns={columns}
      isLoading={loading}
      onRowClick={onSelect}
      rightActions={rightActions}
      searchPlaceholder="Filter inventory catalog..."
      className="border-t-4 border-t-emerald-600"
      rowIdAccessor="product_id"
    />
  );
}
