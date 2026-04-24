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
				<div className="px-3 py-2 sm:px-4 lg:px-6 shrink-0 bg-transparent">
					<div className="min-w-0 overflow-x-auto no-scrollbar">
						<TabsList>
							{tabs.map((tab) => (
								<TabsTrigger
									key={tab.id}
									value={tab.id}
									className="text-[10px] font-black uppercase tracking-[0.2em] px-3 pb-3"
								>
									{tab.icon && <tab.icon size={11} strokeWidth={1.5} />}
									{tab.label}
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
						(tab) =>
							tab.id === activeTab && (
								<div
									key={tab.id}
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
