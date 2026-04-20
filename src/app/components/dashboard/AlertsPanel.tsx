import React from 'react';
import { AlertTriangle, MessageSquare, ArrowRight } from "lucide-react";
import * as B from "../../../core/styles/BaseComponents.styles";

interface Alert {
  id: string;
  type: 'stock' | 'message';
  title: string;
  message: string;
  count?: number;
}

interface AlertsPanelProps {
  alerts: Alert[];
  onAlertClick?: (alert: Alert) => void;
}

const AlertsPanel: React.FC<AlertsPanelProps> = ({ alerts, onAlertClick }) => {
  return (
    <div className="bg-card/70 rounded-2xl border border-border overflow-hidden shadow-sm h-full flex flex-col backdrop-blur-md">
      <div className="px-6 py-4 border-b border-border bg-muted/40 flex items-center justify-between">
        <h3 className="text-sm font-black uppercase tracking-widest text-foreground flex items-center gap-2">
          <AlertTriangle size={16} className="text-orange-500" />
          Critical Alerts
        </h3>
        <span className="bg-orange-100 text-orange-700 text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest">
          {alerts.length} Active
        </span>
      </div>

      <div className="flex-1 overflow-auto p-4 space-y-3 custom-scrollbar">
        {alerts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="h-12 w-12 rounded-full bg-emerald-500/10 flex items-center justify-center mb-3">
              <ShieldCheck className="text-emerald-500" size={24} />
            </div>
            <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">All systems green</p>
          </div>
        ) : (
          alerts.map((alert) => (
            <div 
              key={alert.id}
              onClick={() => onAlertClick?.(alert)}
              className={`p-4 rounded-xl border transition-all hover:shadow-md cursor-pointer ${
                alert.type === 'stock' ? 'bg-rose-50/30 border-rose-100' : 'bg-amber-50/30 border-amber-100'
              }`}
            >
              <div className="flex items-start gap-4">
                <div className={`mt-1 h-8 w-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                  alert.type === 'stock' ? 'bg-rose-100 text-rose-600' : 'bg-amber-100 text-amber-600'
                }`}>
                  {alert.type === 'stock' ? <AlertTriangle size={18} /> : <MessageSquare size={18} />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className={`text-xs font-black uppercase tracking-tight truncate ${
                      alert.type === 'stock' ? 'text-rose-900' : 'text-amber-900'
                    }`}>
                      {alert.title}
                    </p>
                    {alert.count && (
                      <span className="text-[10px] font-black text-muted-foreground">#{alert.count} items</span>
                    )}
                  </div>
                  <p className="text-[11px] font-medium text-muted-foreground mt-1 leading-relaxed">
                    {alert.message}
                  </p>
                </div>
                <ArrowRight size={14} className="text-slate-300 self-center" />
              </div>
            </div>
          ))
        )}
      </div>

      <div className="p-4 border-t border-border bg-muted/20">
        <button className="w-full py-2 rounded-lg text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground transition-colors">
          View Resolution History
        </button>
      </div>
    </div>
  );
};

// Placeholder for ShieldCheck if not imported
const ShieldCheck = ({ className, size }: { className?: string, size?: number }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>
  </svg>
);

export default AlertsPanel;
