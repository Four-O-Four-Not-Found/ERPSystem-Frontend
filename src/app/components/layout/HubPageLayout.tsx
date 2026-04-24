import * as React from "react";
import * as B from "../../../core/styles/BaseComponents.styles";
import { Tabs, TabsList, TabsTrigger } from "../../../app/components/ui/tabs";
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
	children,
}: HubPageLayoutProps) {
	return (
		<B.PageContainer className={cn("overflow-hidden", className)}>
			<Tabs
				value={activeTab}
				onValueChange={onTabChange}
				className="flex-1 flex flex-col min-h-0 bg-transparent overflow-hidden"
			>
				<div className="px-2 py-1.5 sm:px-3 lg:px-4 shrink-0 bg-transparent">
					<div className="flex flex-wrap">
						<TabsList>
							{tabs.map((tab, idx) => (
								<TabsTrigger
									key={tab.id || `tab-${idx}`}
									value={tab.id || `tab-${idx}`}
									className="text-[10px] font-bold uppercase tracking-widest px-3 pb-2 transition-all duration-200"
									title={tab.label}
								>
									{tab.icon && <tab.icon size={14} strokeWidth={2} />}
									<span className="sr-only">{tab.label}</span>
								</TabsTrigger>
							))}
						</TabsList>
					</div>
					{rightActions && (
						<div className="mt-2 flex flex-wrap items-center gap-2 lg:mt-3">
							{rightActions}
						</div>
					)}
				</div>

				<div className="flex-1 min-h-0 overflow-hidden">
					{tabs.map(
						(tab, idx) =>
							(tab.id || `tab-${idx}`) === activeTab && (
								<div
									key={tab.id || `tab-${idx}`}
									className="h-full"
									style={{ containerType: "inline-size" }}
								>
									{tab.content}
								</div>
							),
					)}
				</div>
			</Tabs>
			{children}
		</B.PageContainer>
	);
}
