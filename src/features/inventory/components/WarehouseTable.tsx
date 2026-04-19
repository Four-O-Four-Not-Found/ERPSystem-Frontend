import { MapPin, User, CheckCircle2, XCircle, ArrowUpDown } from "lucide-react";
import { Warehouse } from "../../../core/types/inventory";
import { SkeletonBase } from "../../../app/components/ui/skeleton";

interface WarehouseTableProps {
  warehouses: Warehouse[];
  loading?: boolean;
}

export default function WarehouseTable({ warehouses, loading }: WarehouseTableProps) {
  return (
    <div className="min-h-0 max-h-[70vh] overflow-auto rounded-lg border border-gray-200 bg-white shadow-sm scrollbar-thin scrollbar-thumb-gray-200">
      <table className="w-full border-collapse">
        <thead className="sticky top-0 z-20 bg-gray-50/95 backdrop-blur-sm border-b border-gray-200">
          <tr>
            {["warehouse_name", "location_address", "manager", "status"].map((l: string) => (
              <th key={l} className="px-5 py-3 text-left">
                <button className="flex items-center gap-1 whitespace-nowrap text-xs font-bold text-slate-500 hover:text-slate-900 uppercase tracking-wider">
                  {l.split('_').join(' ').toUpperCase()}
                  <ArrowUpDown size={14} className="opacity-30" />
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {loading ? (
            [1, 2, 3, 4, 5].map((i: number) => (
              <tr key={i}>
                {[1, 2, 3, 4].map((j: number) => (
                  <td key={j} className="px-5 py-4">
                    <SkeletonBase width="80%" height="16px" borderRadius="4px" />
                  </td>
                ))}
              </tr>
            ))
          ) : (
            warehouses.map((warehouse: Warehouse) => (
              <tr key={warehouse.warehouse_id} className="hover:bg-gray-50 group">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded bg-blue-50">
                      <MapPin size={16} className="text-blue-500" />
                    </div>
                    <span className="block text-sm font-bold text-slate-900 leading-none">
                      {warehouse.warehouse_name}
                    </span>
                  </div>
                </td>
                <td className="px-5 py-4 text-xs font-bold text-slate-500">
                  {warehouse.location_address}
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                    <User size={14} />
                    {warehouse.manager_id || "No Manager Assigned"}
                  </div>
                </td>
                <td className="px-5 py-4">
                  {warehouse.is_active ? (
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-green-200 bg-green-50 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-green-700">
                      <CheckCircle2 size={12} />
                      Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-red-700">
                      <XCircle size={12} />
                      Inactive
                    </span>
                  )}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
