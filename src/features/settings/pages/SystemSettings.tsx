import React, { useState } from 'react';
import * as B from "../../../core/styles/BaseComponents.styles";
import HubPageLayout from "../../../app/components/layout/HubPageLayout";
import { DataTable } from "../../../app/components/ui/DataTable";
import { Settings, Warehouse, Save } from "lucide-react";
import { useGetSystemSettingsQuery } from "../api/settingsApi";
import { useGetWarehousesQuery } from "../../inventory/api/inventoryApi";

export default function SystemSettings() {
  const [activeTab, setActiveTab] = useState("settings");

  // Real system settings from DB
  const { data: settings = [], isLoading: settingsLoading } = useGetSystemSettingsQuery();

  // Real warehouses from DB
  const { data: warehouses = [], isLoading: warehousesLoading } = useGetWarehousesQuery();

  const tabs = [
    {
      id: "settings",
      label: "Global Parameters",
      icon: Settings,
      content: (
        <div className="h-full flex flex-col p-8 bg-slate-50/20 overflow-auto">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-sm font-black uppercase tracking-widest text-slate-900">System Configuration</h3>
              <p className="text-xs font-medium text-slate-400">Manage business-wide rules and constants.</p>
            </div>
            <B.Button variant="primary" className="h-9 items-center gap-2 px-6">
              <Save size={16} /> Update Config
            </B.Button>
          </div>
          <DataTable 
            data={settings}
            isLoading={settingsLoading}
            columns={[
              { header: "Setting Key", accessorKey: "setting_key", cell: ({row}: any) => <span className="font-mono text-xs font-black text-slate-900">{row.setting_key}</span> },
              { header: "Value", accessorKey: "setting_value", cell: ({row}: any) => <span className="font-bold text-blue-600">{row.setting_value}</span> },
              { header: "Description", accessorKey: "description" },
              { header: "Last Updated", accessorKey: "updated_at", cell: ({row}: any) => <span className="text-xs text-slate-500">{row.updated_at ? new Date(row.updated_at).toLocaleString() : '—'}</span> }
            ]}
            className="bg-white rounded-xl shadow-sm border border-slate-100"
          />
        </div>
      )
    },
    {
      id: "warehouses",
      label: "Warehouse Nodes",
      icon: Warehouse,
      content: (
        <div className="h-full flex flex-col p-8 bg-slate-50/20 overflow-auto">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-sm font-black uppercase tracking-widest text-slate-900">Fulfillment Nodes</h3>
              <p className="text-xs font-medium text-slate-400">Inventory storage facilities.</p>
            </div>
          </div>
          <DataTable 
            data={warehouses}
            isLoading={warehousesLoading}
            columns={[
              { header: "ID", accessorKey: "warehouse_id", cell: ({row}: any) => <span className="font-black text-slate-400">#{row.warehouse_id}</span> },
              { header: "Node Name", accessorKey: "warehouse_name", cell: ({row}: any) => <span className="font-black uppercase text-slate-900">{row.warehouse_name}</span> },
              { header: "Location", accessorKey: "location_address" },
              { header: "Manager ID", accessorKey: "manager_id", cell: ({row}: any) => <span className="font-mono text-xs text-blue-500">{row.manager_id ?? '—'}</span> },
              { header: "Stock", accessorKey: "current_stock", cell: ({row}: any) => <span className="font-mono font-bold text-slate-900">{row.current_stock ?? 0}</span> },
              { header: "Products", accessorKey: "sku_count", cell: ({row}: any) => <span className="font-mono text-slate-500">{row.sku_count ?? 0}</span> },
              { header: "Status", accessorKey: "is_active", cell: ({row}: any) => (
                  <span className={`px-2 py-1 text-[10px] uppercase font-black tracking-widest rounded-full border ${row.is_active ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-slate-50 text-slate-500 border-slate-200'}`}>
                    {row.is_active ? 'ACTIVE' : 'INACTIVE'}
                  </span>
              )}
            ]}
            className="bg-white rounded-xl shadow-sm border border-slate-100"
          />
        </div>
      )
    }
  ];

  return (
    <HubPageLayout
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={setActiveTab}
    />
  );
}
