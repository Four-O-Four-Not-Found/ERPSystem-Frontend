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
        <div className="p-8 border-b border-slate-50 flex flex-col md:flex-row md:items-center justify-between shrink-0 gap-6">
          <div className="flex flex-col md:flex-row md:items-center gap-8 lg:gap-12">
            <div>
              <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">{title}</h2>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1">{subtitle}</p>
            </div>
            <TabsList className="bg-slate-50 p-1 rounded-lg w-fit">
              {tabs.map((tab) => (
                <TabsTrigger 
                  key={tab.id} 
                  value={tab.id} 
                  className="px-6 py-2 text-[10px] font-black uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-sm flex items-center gap-2"
                >
                  {tab.icon && <tab.icon size={12} />}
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
