import { faLocationDot, faUser, faCircleCheck, faCircleXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Warehouse } from "../../../core/types/inventory";
import { DataTable, Column } from "../../../app/components/ui/DataTable";

interface WarehouseTableProps {
  warehouses: Warehouse[];
  loading?: boolean;
}

export default function WarehouseTable({ warehouses, loading }: WarehouseTableProps) {
  const columns: Column<Warehouse>[] = [
    {
      header: "Warehouse Name",
      accessorKey: "warehouse_name",
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded bg-blue-50">
            <FontAwesomeIcon icon={faLocationDot} style={{ fontSize: "16px" }} className="text-blue-500" />
          </div>
          <span className="block text-sm font-bold text-slate-900 leading-none">
            {row.warehouse_name}
          </span>
        </div>
      )
    },
    {
      header: "Location Address",
      accessorKey: "location_address",
      cell: ({ row }) => (
        <span className="text-xs font-bold text-slate-500">
          {row.location_address}
        </span>
      )
    },
    {
      header: "Manager",
      accessorKey: "manager_id",
      cell: ({ row }) => (
        <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
          <FontAwesomeIcon icon={faUser} style={{ fontSize: "14px" }} />
          {row.manager_id || "No Manager Assigned"}
        </div>
      )
    },
    {
      header: "Status",
      accessorKey: "is_active",
      cell: ({ row }) => (
        row.is_active ? (
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-green-200 bg-green-50 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-green-700">
            <FontAwesomeIcon icon={faCircleCheck} style={{ fontSize: "12px" }} />
            Active
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-red-700">
            <FontAwesomeIcon icon={faCircleXmark} style={{ fontSize: "12px" }} />
            Inactive
          </span>
        )
      )
    },
    {
      header: "Created At",
      accessorKey: "created_at",
    }
  ];

  return (
    <DataTable
      data={warehouses}
      columns={columns}
      isLoading={loading}
      className="border-none shadow-none"
      dense
    />
  );
}
