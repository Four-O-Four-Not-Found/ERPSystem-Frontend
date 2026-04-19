import React, { useState } from 'react';
import * as B from "../../../core/styles/BaseComponents.styles";
import HubPageLayout from "../../../app/components/layout/HubPageLayout";
import { DataTable } from "../../../app/components/ui/DataTable";
import { Settings, Warehouse, Save } from "lucide-react";

export default function SystemSettings() {
  const [activeTab, setActiveTab] = useState("settings");

  // Mock data representing system_settings schema
  const [settings, setSettings] = useState([
    { setting_key: "VAT_RATE", setting_value: 0.12, description: "Value Added Tax applied to taxable sales", updated_at: "2026-04-10T08:00:00Z" },
    { setting_key: "RESTOCK_THRESHOLD", setting_value: 20, description: "Default stock minimum limit before alert", updated_at: "2026-04-12T09:30:00Z" },
    { setting_key: "MAX_DISCOUNT", setting_value: 0.50, description: "Maximum discount allowed per order", updated_at: "2026-04-15T10:15:00Z" },
    { setting_key: "SHIPPING_FEE_BASE", setting_value: 50.00, description: "Base rate for delivery tracking", updated_at: "2026-04-19T08:00:00Z" },
  ]);

  // Mock data representing warehouses schema
  const [warehouses, setWarehouses] = useState([
    { warehouse_id: 1, warehouse_name: "Main Hub Alpha", location_address: "Quezon City, Manila", manager_id: "EMP-001", is_active: true },
    { warehouse_id: 2, warehouse_name: "South Central", location_address: "Alabang, Muntinlupa", manager_id: "EMP-005", is_active: true },
    { warehouse_id: 3, warehouse_name: "Visayas Distribution", location_address: "Cebu City", manager_id: "EMP-012", is_active: false },
  ]);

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
            columns={[
              { header: "Setting Key", accessorKey: "setting_key", cell: ({row}: any) => <span className="font-mono text-xs font-black text-slate-900">{row.setting_key}</span> },
              { header: "Value", accessorKey: "setting_value", cell: ({row}: any) => <span className="font-bold text-blue-600">{row.setting_value}</span> },
              { header: "Description", accessorKey: "description" },
              { header: "Last Updated", accessorKey: "updated_at", cell: ({row}: any) => <span className="text-xs text-slate-500">{new Date(row.updated_at).toLocaleString()}</span> }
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
            columns={[
              { header: "ID", accessorKey: "warehouse_id", cell: ({row}: any) => <span className="font-black text-slate-400">#{row.warehouse_id}</span> },
              { header: "Node Name", accessorKey: "warehouse_name", cell: ({row}: any) => <span className="font-black uppercase text-slate-900">{row.warehouse_name}</span> },
              { header: "Location", accessorKey: "location_address" },
              { header: "Manager ID", accessorKey: "manager_id", cell: ({row}: any) => <span className="font-mono text-xs text-blue-500">{row.manager_id}</span> },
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
