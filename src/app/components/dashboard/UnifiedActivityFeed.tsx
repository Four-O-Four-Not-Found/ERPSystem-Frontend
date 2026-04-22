import React from 'react';
import { ShoppingBag, RotateCcw, Package, UserPlus, Clock } from "lucide-react";
import * as B from "../../../core/styles/BaseComponents.styles";

interface Activity {
  id: string;
  type: 'sale' | 'restock' | 'adjustment' | 'staff';
  title: string;
  user: string;
  timestamp: string;
  details: string;
  amount?: string;
}

interface UnifiedActivityFeedProps {
  activities: Activity[];
}

const UnifiedActivityFeed: React.FC<UnifiedActivityFeedProps> = ({ activities }) => {
  const getIcon = (type: Activity['type']) => {
    switch (type) {
      case 'sale': return <ShoppingBag className="text-emerald-500" size={16} />;
      case 'restock': return <Package className="text-blue-500" size={16} />;
      case 'adjustment': return <RotateCcw className="text-amber-500" size={16} />;
      case 'staff': return <UserPlus className="text-purple-500" size={16} />;
      default: return <Clock className="text-slate-500" size={16} />;
    }
  };

  return (
    <div className="bg-card/70 rounded-xl border border-border shadow-sm h-full flex flex-col overflow-hidden border-t-4 border-t-primary backdrop-blur-md">
      <div className="px-4 py-3 border-b border-border bg-muted/40 flex items-center justify-between">
        <h3 className="text-xs font-black uppercase tracking-widest text-foreground flex items-center gap-2">
          <Clock size={16} className="text-muted-foreground" />
          Live Activity Feed
        </h3>
        <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Real-time Stream</span>
      </div>

      <div className="flex-1 overflow-auto p-4 relative custom-scrollbar">
        {/* Timeline connector line */}
        <div className="absolute left-[27px] top-4 bottom-4 w-0.5 bg-border" />

        <div className="space-y-5">
          {activities.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center opacity-50">
              <p className="text-xs font-black uppercase tracking-widest text-slate-400">No recent pulses detected</p>
            </div>
          ) : (
            activities.map((activity) => (
              <div key={activity.id} className="relative flex items-start gap-3 group">
                {/* Icon Bubble */}
                <div className="relative z-10 flex h-7 w-7 items-center justify-center rounded-full bg-card border border-border shadow-sm transition-transform group-hover:scale-110">
                  {getIcon(activity.type)}
                </div>

                <div className="flex-1 min-w-0 pt-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-black text-foreground mb-0.5">
                      {activity.title}
                    </p>
                    <span className="text-[10px] font-bold text-muted-foreground whitespace-nowrap">
                      {activity.timestamp}
                    </span>
                  </div>
                  <p className="text-[11px] font-medium text-muted-foreground truncate mb-1">
                    {activity.details}
                  </p>
                  <div className="flex items-center gap-1.5">
                    <div className="h-1.5 w-1.5 rounded-full bg-border" />
                    <span className="text-[10px] font-black text-muted-foreground uppercase tracking-tighter">
                      Executed By: {activity.user}
                    </span>
                    {activity.amount && (
                    <span className="ml-auto text-[10px] font-black text-foreground bg-muted/20 px-2 py-0.5 rounded-md border border-border">
                        {activity.amount}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="p-3 border-t border-border bg-muted/10">
        <button className="w-full py-2 rounded-lg border border-border bg-card text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:bg-muted/40 hover:text-foreground transition-colors shadow-sm">
          View Full Audit Trail
        </button>
      </div>
    </div>
  );
};

export default UnifiedActivityFeed;
