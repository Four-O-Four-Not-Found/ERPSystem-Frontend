import * as React from "react";
import * as B from "../../../core/styles/BaseComponents.styles";
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from "../../../app/components/ui/tabs";
import { cn } from "../../../app/components/ui/utils";

interface TabConfig {
  id: string;
  label: string;
  content: React.ReactNode;
  icon?: React.ElementType;
}

interface HubPageLayoutProps {
  title: string;
  subtitle: string;
  tabs: TabConfig[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  rightActions?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
}

export default function HubPageLayout({
  title,
  subtitle,
  tabs,
  activeTab,
  onTabChange,
  rightActions,
  className,
  children
}: HubPageLayoutProps) {
  return (
    <B.PageContainer className={cn("overflow-hidden", className)}>
      <Tabs 
        value={activeTab} 
        onValueChange={onTabChange} 
        className="flex-1 flex flex-col min-h-0 bg-white rounded-xl border border-slate-100 overflow-hidden shadow-sm"
      >
        <div className="px-8 py-3 border-b border-slate-100 flex flex-nowrap items-center justify-between shrink-0 gap-6 bg-slate-50/30">
          <div className="flex items-center gap-8 lg:gap-10">
            <div>
              <h2 className="text-[11px] font-black text-slate-800 uppercase tracking-[0.15em] leading-none">{title}</h2>
              <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400 mt-1.5 leading-none">{subtitle}</p>
            </div>
            <TabsList className="bg-slate-100/50 p-0.5 rounded-lg w-fit h-9">
              {tabs.map((tab) => (
                <TabsTrigger 
                  key={tab.id} 
                  value={tab.id} 
                  className="px-4 py-1.5 text-[9px] font-black uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-sm flex items-center gap-2 h-7"
                >
                  {tab.icon && <tab.icon size={11} />}
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
          {rightActions && (
            <div className="flex items-center gap-3">
              {rightActions}
            </div>
          )}
        </div>

        <div className="flex-1 min-h-0 overflow-hidden">
          {tabs.map((tab) => tab.id === activeTab && (
            <div key={tab.id} className="h-full">
              {tab.content}
            </div>
          ))}
        </div>
      </Tabs>
      {children}
    </B.PageContainer>
  );
}
