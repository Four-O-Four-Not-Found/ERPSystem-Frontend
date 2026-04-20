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
  title?: string;
  subtitle?: string;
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
        <div className="px-4 py-3 sm:px-6 lg:px-8 border-b border-slate-100 flex flex-col items-stretch justify-between shrink-0 gap-3 bg-slate-50/30 lg:flex-row lg:items-center lg:gap-6">
          <div className="min-w-0 overflow-x-auto no-scrollbar">
            <TabsList className="bg-slate-100/50 p-0.5 rounded-lg w-max min-w-full sm:min-w-0 h-auto min-h-9 justify-start">
              {tabs.map((tab) => (
                <TabsTrigger 
                  key={tab.id} 
                  value={tab.id} 
                  className="px-3 py-1.5 sm:px-4 text-[9px] font-black uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-sm flex items-center gap-2 h-7 whitespace-nowrap"
                >
                  {tab.icon && <tab.icon size={11} />}
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
          {rightActions && (
            <div className="flex flex-wrap items-center gap-3">
              {rightActions}
            </div>
          )}
        </div>

        <div className="flex-1 min-h-0 overflow-hidden">
          {tabs.map((tab) => tab.id === activeTab && (
            <div key={tab.id} className="h-full" style={{ containerType: 'inline-size' }}>
              {tab.content}
            </div>
          ))}
        </div>
      </Tabs>
      {children}
    </B.PageContainer>
  );
}
