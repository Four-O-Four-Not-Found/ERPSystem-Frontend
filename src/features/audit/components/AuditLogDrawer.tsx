import * as React from "react";
import * as B from "../../../core/styles/BaseComponents.styles";
import RightDrawer from "../../../app/components/ui/RightDrawer";
import { Download, Terminal, Database, Clock, User, FileJson, FileType } from "lucide-react";

interface AuditLog {
  LogId: string;
  TableName: string;
  RecordId: string;
  Action: string;
  OldData: any;
  NewData: any;
  PerformedBy: string;
  CreatedAt: string;
  Metadata?: any;
}

interface AuditLogDrawerProps {
  log: AuditLog | null;
  onClose: () => void;
}

export default function AuditLogDrawer({ log, onClose }: AuditLogDrawerProps) {
  if (!log) return null;

  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(log, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `audit_log_${log.LogId}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const handleExportCSV = () => {
      const headers = ["LogId", "TableName", "RecordId", "Action", "PerformedBy", "CreatedAt"];
      const values = [log.LogId, log.TableName, log.RecordId, log.Action, log.PerformedBy, log.CreatedAt];
      const csvContent = "data:text/csv;charset=utf-8," + headers.join(",") + "\n" + values.join(",");
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `audit_log_${log.LogId}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
  };

  return (
    <RightDrawer
      isOpen={!!log}
      onClose={onClose}
      title="Audit Node Inspection"
      description="Immutable system transaction record"
    >
      <div className="space-y-8">
        {/* Header Summary */}
        <div className="flex flex-col items-center text-center p-8 bg-slate-900 rounded-3xl text-white shadow-xl shadow-slate-200">
           <div className="h-16 w-16 rounded-2xl bg-white/10 flex items-center justify-center text-blue-400 mb-6 border border-white/10">
              <Terminal size={28} />
           </div>
           <h3 className="text-xl font-black uppercase tracking-tight">{log.Action}</h3>
           <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mt-2">{log.TableName} • {log.RecordId}</p>
        </div>

        {/* Action Controls */}
        <div className="flex gap-3">
            <B.Button variant="outline" size="sm" onClick={handleExportJSON} className="flex-1 py-3 text-[9px] font-black uppercase tracking-widest gap-2">
                <FileJson size={14} /> JSON
            </B.Button>
            <B.Button variant="outline" size="sm" onClick={handleExportCSV} className="flex-1 py-3 text-[9px] font-black uppercase tracking-widest gap-2">
                <FileType size={14} /> CSV
            </B.Button>
        </div>

        {/* Metadata Grid */}
        <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl">
                <div className="flex items-center gap-2 mb-2">
                    <User size={12} className="text-slate-400" />
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Performed By</span>
                </div>
                <span className="text-[10px] font-bold text-slate-900 uppercase">{log.PerformedBy}</span>
            </div>
            <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl">
                <div className="flex items-center gap-2 mb-2">
                    <Clock size={12} className="text-slate-400" />
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Timestamp</span>
                </div>
                <span className="text-[10px] font-bold text-slate-900">{new Date(log.CreatedAt).toLocaleString()}</span>
            </div>
        </div>

        {/* Data Diffs */}
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Record Delta (read-only)</h4>
            </div>
            
            <div className="space-y-4">
                <div className="relative">
                    <span className="absolute -top-2 left-4 px-2 bg-white text-[8px] font-black text-rose-500 uppercase tracking-widest">Old State</span>
                    <pre className="p-5 bg-slate-50 border border-slate-100 rounded-2xl text-[10px] text-slate-600 overflow-auto max-h-[200px] custom-scrollbar">
                        {log.OldData ? JSON.stringify(log.OldData, null, 2) : "/* NO PREVIOUS DATA */"}
                    </pre>
                </div>

                <div className="relative">
                    <span className="absolute -top-2 left-4 px-2 bg-white text-[8px] font-black text-emerald-500 uppercase tracking-widest">New State</span>
                    <pre className="p-5 bg-slate-50 border border-slate-100 rounded-2xl text-[10px] text-slate-900 font-bold overflow-auto max-h-[200px] custom-scrollbar">
                        {log.NewData ? JSON.stringify(log.NewData, null, 2) : "/* NO CHANGE DATA */"}
                    </pre>
                </div>
            </div>
        </div>

        {log.Metadata && (
            <div className="space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Contextual Metadata</h4>
                <pre className="p-5 bg-blue-50/50 border border-blue-100 rounded-2xl text-[10px] text-blue-900 italic overflow-auto">
                    {JSON.stringify(log.Metadata, null, 2)}
                </pre>
            </div>
        )}
      </div>
    </RightDrawer>
  );
}
