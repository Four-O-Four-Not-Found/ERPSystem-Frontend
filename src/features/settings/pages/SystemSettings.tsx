import React, { useState } from 'react';
import * as B from "../../../core/styles/BaseComponents.styles";
import HubPageLayout from "../../../app/components/layout/HubPageLayout";
import { DataTable } from "../../../app/components/ui/DataTable";
import { faGear, faPencil } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useGetSystemSettingsQuery, SystemSetting } from "../api/settingsApi";
import EditSystemSettingDrawer from "../components/EditSystemSettingDrawer";

export default function SystemSettings() {
  const [editingSetting, setEditingSetting] = useState<SystemSetting | null>(null);

  // Real system settings from DB
  const { data: settings = [], isLoading: settingsLoading } = useGetSystemSettingsQuery();

  const tabs = [
    {
      id: "settings",
      label: "Global Parameters",
      icon: faGear,
      content: (
        <div className="h-full flex flex-col p-8 bg-slate-50/20 overflow-auto">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-sm font-black uppercase tracking-widest text-slate-900">System Configuration</h3>
              <p className="text-xs font-medium text-slate-400">Manage business-wide rules and constants.</p>
            </div>
          </div>
          <DataTable 
            data={settings}
            isLoading={settingsLoading}
            columns={[
              { header: "Setting Key", accessorKey: "setting_key", cell: ({row}: any) => <span className="font-mono text-xs font-black text-slate-900">{row.setting_key}</span> },
              { header: "Value", accessorKey: "setting_value", cell: ({row}: any) => (
                <span className="font-bold text-blue-600">
                  {row.string_value && row.string_value.trim() !== "" ? row.string_value : row.setting_value}
                </span>
              )},
              { header: "Description", accessorKey: "description" },
              { header: "Last Updated", accessorKey: "updated_at", cell: ({row}: any) => <span className="text-xs text-slate-500">{row.updated_at ? new Date(row.updated_at).toLocaleString() : '—'}</span> },
              {
                header: "Actions",
                cell: ({ row }: any) => (
                  <button
                    onClick={() => setEditingSetting(row)}
                    className="p-2 text-slate-400 hover:text-primary transition-colors"
                  >
                    <FontAwesomeIcon icon={faPencil} style={{ fontSize: "16px" }} />
                  </button>
                )
              }
            ]}
            className="bg-white rounded-xl shadow-sm border border-slate-100"
          />
        </div>
      )
    }
  ];

  return (
    <>
      <HubPageLayout
          tabs={tabs}
          activeTab="settings"
          onTabChange={() => {}}
      />
      <EditSystemSettingDrawer
        setting={editingSetting}
        isOpen={!!editingSetting}
        onClose={() => setEditingSetting(null)}
      />
    </>
  );
}
